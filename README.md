# LUMA - Interactive AI Safety Experience

A cinematic, game-like frontend showcasing LUMA's AI hallucination detection technology.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

## 🎮 Features

- **Cinematic Intro**: Game-like mission briefing
- **Interactive Research Lab**: Story-driven architecture explanation
- **Split-Screen Comparison**: Live OpenAI vs LUMA comparison
- **High-Stakes Missions**: 5 domain-specific scenarios
- **Live Playground**: Test LUMA in real-time

## 📁 Project Structure

```
luma-frontend/
├─ app/              # Next.js 14 app router
├─ components/       # React components
├─ lib/              # Utilities
└─ public/           # Static assets
```

## 🔧 Configuration

1. **Create `.env.local`** in the project root (no env file is committed). Either:
   - Copy from **`ENV_TEMPLATE.txt`** and rename/save as `.env.local`, or
   - Create `.env.local` with:
     ```
     OPENAI_API_KEY=your-openai-api-key-here
     ```
   - Add `OPENAI_MODEL=gpt-4o-mini` (or `gpt-4o`) if you want to override the default. The model must support `logprobs` / `top_logprobs`.
   - For responses that need citations, set **`TAVILY_API_KEY`** (get a key at [app.tavily.com](https://app.tavily.com)). When `needCitations` is true in the LUMA API, Tavily Search is called and results are injected into the prompt; citations are returned in the response.
2. Run `npm install` and `npm run dev`.

## 🧬 LUMA pipeline (this repo)

The app implements the pipeline from **ARCHITECTURE.md**:

- **OpenAI** is called with `logprobs: true`, `top_logprobs: 5`.
- **Detector** (WEPR-first, EPR fallback): token-level entropy from logprobs → sequence + token risk scores in [0,1]. No weights shipped yet → EPR fallback.
- **Policy engine**: default policy maps score bands (low/medium/high/critical) to ALLOW/FLAG/BLOCK and shapes the response (e.g. safe-fallback message on BLOCK).

**Where it runs:** `POST /api/luma` with `{ query, policyId?, responsePreferences?, needCitations? }`. When `needCitations` is true and `TAVILY_API_KEY` is set, Tavily Search runs first and citations are returned. Comparison and Playground pages call this; Playground has a “Need citations” toggle. See `lib/detector`, `lib/policy-engine`, `lib/tavily`, and `app/api/luma/route.ts`.

## 🎨 Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Framer Motion (Animations)
- Three.js (3D Graphics)
- Tailwind CSS (Styling)
- GSAP (Timeline Animations)

## 📝 License

Proprietary - LUMA Initiative 2026
