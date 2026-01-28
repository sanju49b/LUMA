# LUMA.AI — Paper-Based Architecture

## The Solution We’re Thinking

We are building **one** main pipeline:

1. **Token-level hallucination checker — WEPR first**  
   We use **WEPR** (Weighted EPR) as the **primary** detector for the edge it gives: the paper shows WEPR consistently outperforms EPR (e.g. ROC-AUC ~82–86% vs ~75–81% on TriviaQA), and WEPR yields **calibrated** sequence- and token-level “hallucination risk” scores in [0,1]. EPR is the fallback when WEPR weights are unavailable. Both run on **top-K log-probs per token** from a single LLM call—no extra API calls, no hidden states. Outputs:
   - **Sequence score:** calibrated probability of hallucination (higher = more risk).
   - **Token scores:** per-token risk so we can highlight uncertain spans.

2. **Policy engine**  
   When the checker says “there is risk,” we don’t hard-code one behavior. We:
   - **Apply company policy:** thresholds (e.g. `sequence_score > 0.6`), severity bands (low/medium/high/critical), and **actions** (ALLOW / FLAG / BLOCK / REWRITE / REDACT).
   - **Apply user preferences:** how the user wants the response (tone, format, whether to show token-level risks or sequence score).

3. **OpenAI API (this version)**  
   All LLM calls go through **OpenAI Chat Completions** with `logprobs: true` and `top_logprobs: 5`. We use those log-probs to compute **WEPR first** (with learned β, γ); EPR is used only as fallback. No LOS-Net, ThinkPRM, or multi-agent layers—we rely on the paper’s entropy-based, one-shot, black-box detector.

4. **Replicating the paper**  
   The math and behavior follow *Learned Hallucination Detection in Black-Box LLMs using Token-level Entropy Production Rate*. The [artefactory/artefactual](https://github.com/artefactory/artefactual) repo is the reference implementation; we **prioritise WEPR** (precomputed weights or Python service), with EPR as fallback when weights are missing.

5. **Policies = rules + preferences**  
   - **Rules:** “When is this a hallucination / high uncertainty?” and “What do we do?” (thresholds + actions).  
   - **Preferences:** “How does the user want the answer and the uncertainty presented?” (tone, format, show/hide scores).

So the “solution” is: **OpenAI → WEPR-first (token-level scores) → Policy (rules + preferences) → action and response**. WEPR gives the edge; EPR is fallback. Everything else (old 5-layer LOS-Net/ThinkPRM design, multi-agent, conformal, etc.) is out of scope for this architecture.

---

## Design Basis

This architecture is designed around:

1. **Paper:** *Learned Hallucination Detection in Black-Box LLMs using Token-level Entropy Production Rate* (Moslonka et al., ECIR 2026) — [arXiv:2509.04492](https://arxiv.org/abs/2509.04492)
2. **Reference implementation:** [artefactory/artefactual](https://github.com/artefactory/artefactual) — EPR/WEPR Python package
3. **Taxonomy / related work:** [EdinburghNLP/awesome-hallucination-detection](https://github.com/edinburghnlp/awesome-hallucination-detection)

**Product goals (this version):**

- **Token-level hallucination checker** using **WEPR first** (EPR fallback), from the paper’s entropy-based scores.
- **Policy engine:** when hallucinations are detected, evaluate company policy and user preferences, then take defined actions.
- **Policies** = (a) rules for watching/acting on hallucinations, (b) how the user wants the response (tone, format, safety).
- **LLM access:** OpenAI API only; use `logprobs` + `top_logprobs` from Chat Completions.

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           USER REQUEST                                        │
│  (query, optional: policy_id, response_preferences)                           │
└───────────────────────────────────────┬─────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    OPENAI CHAT COMPLETIONS (this version)                    │
│  • model: gpt-4o / etc.                                                      │
│  • logprobs: true                                                            │
│  • top_logprobs: 5 (max supported by OpenAI Chat; paper uses K≤15–20)        │
│  • Output: content + content[].logprobs[] with top_logprobs per token        │
└───────────────────────────────────────┬─────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│              TOKEN-LEVEL HALLUCINATION DETECTOR (WEPR first)                 │
│  • Input: token log-probs (top-K per position)                               │
│  • Primary: WEPR — learned β,γ on entropic contributions → calibrated       │
│    sequence + token-level “hallucination risk” in [0,1]                      │
│  • Fallback: EPR (mean entropy) when WEPR weights unavailable                │
│  • Output: sequence_score, token_scores[]                                     │
└───────────────────────────────────────┬─────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           POLICY ENGINE                                       │
│  • Input: sequence_score, token_scores[], policy_id, response_preferences    │
│  • Policy = rules (thresholds, actions) + “how user wants response”          │
│  • Evaluate: thresholds, severity, which tokens/regions exceed limits        │
│  • Output: action (ALLOW / FLAG / BLOCK / REWRITE / etc.) + rationale         │
└───────────────────────────────────────┬─────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         RESPONSE TO USER                                      │
│  • Validated text (or blocked/rewritten per policy)                           │
│  • Token-level highlights / risk scores (if policy allows)                    │
│  • Policy decision + optional explanation                                     │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Token-Level Detector (WEPR first, EPR fallback)

### 2.1 Why WEPR first (from the paper)

- **Better discriminative power:** Table 1 shows WEPR consistently matches or beats EPR (and HalluDetect/SelfCheckGPT) across TriviaQA, WebQuestions, and ArGiMi-Ardian; e.g. TriviaQA ROC-AUC ~82–86% (WEPR) vs ~75–81% (EPR).
- **Calibrated scores:** WEPR output **σ(WEPR)** ∈ [0,1] is interpretable as “probability of non-hallucination”; token-level **σ(S_β)** gives localized risk. Policy thresholds can be set on a proper [0,1] scale.
- **Captures spikes:** WEPR uses mean + **max** entropic contributions over the sequence, so a single high-uncertainty token can raise the sequence score—important for “one bad token” hallucinations.
- **Black-box, one-shot, efficient:** Same as EPR—top-K log-probs only; ~80±20 µs per score; API-friendly.

**EPR** remains the **fallback** when WEPR weights are missing (e.g. new model without calibrated weights, or TS-only MVP before we add a weights source).

### 2.2 Math (abridged from paper)

- **Per-token entropy (top-K):**  
  **H̃_K(q, t_<j) = − Σ_{k=1..K} p_{r(k),j} log₂(p_{r(k),j})**
- **EPR of the sequence (fallback):**  
  **EPR_K(q,T) = (1/|T|) Σ_j H̃_K(q,t_<j)**
- **WEPR (primary):** Learned β, γ on entropic contributions. Per-token **S_β(q,t_<j) = β₀ + Σ_k β_k s_{k,j}** with s_{k,j} = −p_{r(k),j} log₂(p_{r(k),j}). Sequence: **WEPR = (1/|T|) Σ_j S_β(q,t_<j) + Σ_k γ_k max_j s_{k,j}**. Output **σ(WEPR)** ∈ [0,1] = “confidence non-hallucinated”; token risk = **σ(S_β(q,t_<j))**.

### 2.3 OpenAI ↔ detector interface

- **From OpenAI:**  
  For each token position we have `content[].logprobs[]` with `logprob` (and possibly `top_logprobs`).  
  Convert logprob → **p = exp(logprob)** and sort by p to get ranks 1..K.
- **To detector:**  
  One array per sequence: `top_probs_per_token = [ [p_1, p_2, …], … ]`  
  Or a structure compatible with artefactual’s `parse_model_outputs` (see artefactual README for “OpenAI Responses-like” shape).
- **K:** OpenAI Chat returns up to `top_logprobs` (e.g. 5). Paper shows useful signal for K≈8–10; we use K=5 for this version and optionally add a small Python/backend service later for K=15+ if we use another API or proxy.

### 2.4 Implementation options (WEPR first)

| Option | Description |
|--------|-------------|
| **A) Python service (artefactual) — preferred for WEPR** | Run artefactual in a FastAPI/Flask service. Next.js calls OpenAI, transforms response to artefactual’s format, sends to Python for **WEPR** (and EPR fallback). Use artefactual’s precomputed `weights_*.json`; best alignment with the paper and calibrated scores. |
| **B) TypeScript in-app with imported weights** | Implement WEPR math in TS. **Source weights** from artefactual’s `src/artefactual/data/` (e.g. clone or fetch JSON), load at runtime. EPR as fallback when weights missing. Single stack, no Python. |
| **C) Hybrid** | WEPR via Python/artefactual for accuracy; EPR in TS only for fast-path or when the detector service is down. |

For “this version” with OpenAI only, **Option A** gives the strongest WEPR edge out of the box; **Option B** is viable if we commit to porting the WEPR formula and shipping or fetching weight files.

---

## 3. Policy Engine

### 3.1 Role

- Consumes: **sequence_score**, **token_scores[]**, **policy_id**, **response_preferences**.
- Applies company rules and user preferences to decide what to do when hallucinations (or uncertainty) are detected.

### 3.2 Policy = Rules + Response Preferences

**Rules (hallucination watching):**

- **Thresholds:** e.g. `sequence_score > 0.6` ⇒ “treat as high risk”; `max(token_scores) > 0.8` ⇒ “at least one high-risk span”.
- **Severity bands:** low / medium / high / critical, mapped from score bands.
- **Actions:** ALLOW, FLAG, BLOCK, REWRITE, REDACT_REGION, etc., depending on severity and context.

**Response preferences (how the user wants the response):**

- **Tone:** formal, casual, minimal.
- **Format:** full answer, bullet summary, “confidence only”.
- **Uncertainty display:** show token-level highlights yes/no, show sequence score yes/no, show explanations yes/no.
- **Safe fallback:** e.g. “If BLOCK, return this message or redirect to human.”

### 3.3 Data shapes (conceptual)

```ts
// Policy (company rules + user prefs)
interface Policy {
  id: string;
  name: string;
  rules: {
    sequenceThresholds: { low: number; medium: number; high: number };
    tokenThreshold?: number;
    actionMap: Record<"low"|"medium"|"high"|"critical", "ALLOW"|"FLAG"|"BLOCK"|"REWRITE"|"REDACT">;
  };
  responsePreferences: {
    tone?: "formal"|"casual"|"minimal";
    showTokenRisks?: boolean;
    showSequenceScore?: boolean;
    safeFallbackMessage?: string;
  };
}

// Detector output
interface DetectorResult {
  sequenceScore: number;   // 0–1, higher = more uncertainty/hallucination risk
  tokenScores: number[];   // per-token risk
  eprRaw?: number;         // optional EPR value before calibration
}

// Policy engine output
interface PolicyResult {
  action: "ALLOW"|"FLAG"|"BLOCK"|"REWRITE"|"REDACT";
  severity: "low"|"medium"|"high"|"critical";
  rationale?: string;
  appliedPolicyId: string;
  responsePayload: {
    content: string;       // original, redacted, or rewritten
    tokenHighlights?: Array<{ idx: number; score: number }>;
    sequenceScore?: number;
  };
}
```

### 3.4 Flow

1. Compute **sequence_score** and **token_scores** from the detector.
2. Load **Policy** by `policy_id` (or default).
3. Map scores to **severity** using `sequenceThresholds` and optional `tokenThreshold`.
4. Select **action** from `actionMap[severity]`.
5. Build **responsePayload** using **responsePreferences** (what to show, what to redact/rewrite).

---

## 4. OpenAI Integration (This Version)

### 4.1 Request

- **Endpoint:** Chat Completions.
- **Parameters:**  
  - `logprobs: true`  
  - `top_logprobs: 5` (or maximum allowed by the model).
- **Response:** Use `choices[0].message.content` and the logprobs structure for each token (content parts with `logprobs`).

### 4.2 Logprob format (OpenAI Chat Completions)

- Per content part we get an array of token logprob objects.
- Each has `logprob` and usually `top_logprobs: Array<{ token, logprob }>`.
- We need **probabilities** for EPR: **p = Math.exp(logprob)**.  
  Normalize over the top-K if we treat them as a partial distribution (paper uses top-K only).

### 4.3 Model choice

- Any Chat Completions model that supports `logprobs` + `top_logprobs` (e.g. gpt-4o, gpt-4o-mini where available).
- Paper experiments use K≤15–20; we use K=5 for this version and document that as a limitation.

---

## 5. End-to-End Data Flow

1. **Client** → **POST /api/luma** with `{ query, policyId?, responsePreferences? }`.
2. **LUMA API**:
   - Calls **OpenAI** with `logprobs: true`, `top_logprobs: 5`.
   - Parses response into **token logprobs / top_probs**.
   - Runs **WEPR first** (EPR fallback if weights missing) → **sequence_score**, **token_scores**.
   - Runs **Policy Engine** with policy + preferences → **action**, **responsePayload**.
   - Returns to client: **content**, **action**, **scores**, **rationale** (and optionally token highlights).

3. **Client** renders response and, if policy allows, uncertainty overlay (e.g. token-level risk).

---

## 6. Where This Fits in the Literature

- **awesome-hallucination-detection:** Our detector is a **token-level, black-box, single-shot** method, in the same family as the paper’s EPR/WEPR and HALT (log-probs as time series).
- **artefactual:** We replicate the paper’s **entropy production rate** and **weighted EPR** logic; artefactual gives a ready-made, calibrated implementation and data format.
- **Limitation (from paper):** High-certainty hallucinations (model very confident but wrong) are hard to catch with entropy alone; we do not claim to solve that in this design.

---

## 7. Implementation Checklist (This Version, WEPR First)

- [ ] **OpenAI route:** Add `logprobs: true`, `top_logprobs: 5` and return logprobs in the API response (or pass through to LUMA).
- [ ] **WEPR (primary):** Call artefactual Python service **or** implement WEPR in TS and ship/fetch weight JSON from artefactual’s data. Ensure sequence + token scores are in [0,1].
- [ ] **EPR (fallback):** Implement H̃_K and EPR_K in TS (or use artefactual); use when WEPR weights are missing or detector unavailable.
- [ ] **Policy store:** In-memory or DB of `Policy`; default policy for unauthenticated or missing `policy_id`.
- [ ] **Policy engine:** Threshold + severity + action map + response preference application.
- [ ] **LUMA route:** Wire OpenAI → **WEPR-first** detector (EPR fallback) → policy engine → unified JSON response.
- [ ] **Frontend:** Optional token-level risk visualization and sequence score display when `responsePreferences` allow.

### Suggested file layout

- **`lib/detector/`** (or `lib/wepr.ts` + `lib/epr.ts`) — **WEPR** as primary (weights-loaded), **EPR** as fallback; input shape = OpenAI Chat logprobs.
- **`lib/policy-engine.ts`** — Policy load + severity mapping + action selection + response shaping.
- **`lib/policies/`** or **`data/policies/`** — Default policy JSON and schema.
- **`data/weights/`** (optional) — WEPR weight JSON from artefactual, if using TS implementation.
- **`app/api/openai/route.ts`** — Request OpenAI with `logprobs: true`, `top_logprobs: 5`; return content + logprobs.
- **`app/api/luma/route.ts`** — Orchestrate: call OpenAI → **WEPR-first** detector → policy engine → return validated response + scores + action.

---

## 8. One-Paragraph Summary

**Solution:** A **token-level hallucination checker** runs **WEPR first** (Weighted EPR from the ECIR 2026 paper) on **top-K log-probs** from a single **OpenAI** Chat Completions call—giving an edge over plain EPR via calibrated scores and better discriminative power. EPR is the fallback when WEPR weights are unavailable. When scores exceed policy thresholds, a **policy engine** applies company **rules** (thresholds → severity → ALLOW/FLAG/BLOCK/REWRITE/REDACT) and **user preferences** (tone, format, whether to show token/sequence scores). Policies define both “when is this a hallucination / high uncertainty?” and “how does the user want the response?”. This version uses **OpenAI only** and replicates the paper’s black-box, one-shot, entropy-based design; the [artefactual](https://github.com/artefactory/artefactual) repo is the reference implementation for WEPR weights and scoring, and the approach fits the **token-level, black-box** category in [awesome-hallucination-detection](https://github.com/edinburghnlp/awesome-hallucination-detection).

---

## 9. References

- Paper: *Learned Hallucination Detection in Black-Box LLMs using Token-level Entropy Production Rate*, Moslonka, Randrianarivo, Garnier, Malherbe — ECIR 2026 — [arXiv:2509.04492](https://arxiv.org/abs/2509.04492)
- Code: [github.com/artefactory/artefactual](https://github.com/artefactory/artefactual)
- Survey: [github.com/edinburghnlp/awesome-hallucination-detection](https://github.com/edinburghnlp/awesome-hallucination-detection)
- OpenAI: [Using logprobs](https://platform.openai.com/docs/guides/using-logprobs) (Cookbook / docs)
