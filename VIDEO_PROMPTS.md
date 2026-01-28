# AI Video Prompts for Intro Scenes 2, 3, 4

Use these with Runway Gen-3, Sora, Pika, or similar. Adjust length/style to match your tool.

---

## Scene 2: The Error  
**Mood:** Danger, warning, something went wrong. Fake citations, legal AI hallucination.

**Prompt (short):**
```
Dark office, legal documents on desk. Red warning light pulses. Alert triangle hologram flickers. 
Cinematic, moody, 4K. No people.
```

**Prompt (detailed):**
```
Wide shot of a dark corporate law office at night. Stacks of legal documents on a mahogany desk. 
A subtle red warning light pulses in the background. Translucent alert/warning icon or hologram 
flickers over the scene. Ominous, cinematic, moody lighting. No people visible. 
Professional, sleek, 4K. 5–8 seconds, loopable.
```

**Alternatives:**
- `Abstract: red and black danger waves, warning symbols dissolving. Dark, minimal, loopable.`
- `Close-up: legal paper, rubber stamp "REJECTED" coming down. Dark lighting, dramatic.`

---

## Scene 3: The Consequence  
**Mood:** Fallout, professional ruin, then a hint of hope. "What if they had LUMA?"

**Prompt (short):**
```
Empty conference room, blinds half-closed. Dust in light beams. 
Somber, introspective. Fade to soft cyan glow. 4K, cinematic.
```

**Prompt (detailed):**
```
Empty high-rise conference room, early morning. Blinds half-closed, dust particles in sunlight. 
Desk chairs slightly out of place. Somber, quiet, aftermath mood. 
Slow push-in. Then a soft cyan or teal light gently fades in from one side—suggesting hope or a solution. 
No people. Cinematic, 4K. 5–8 seconds, loopable.
```

**Alternatives:**
- `Dark courtroom empty, bench and chairs. Single cyan spotlight slowly brightens. Somber then hopeful.`
- `Overhead: scattered legal files on floor, camera slowly rises. Soft blue light creeps in at edges.`

---

## Scene 4: Enter LUMA  
**Mood:** Solution, trust, verification. Premium, clean, futuristic. "Verify every citation."

**Prompt (short):**
```
Minimalist tech lab, soft cyan and white lights. Floating holographic checkmarks or verification icons. 
Clean, premium, futuristic. 4K, loopable.
```

**Prompt (detailed):**
```
Minimalist future tech space: clean white and dark gray surfaces, soft cyan accent lighting. 
Subtle holographic elements—checkmarks, "verified" badges, or abstract verification symbols—drift slowly. 
No people. Premium, Apple-like aesthetic. Calm, trustworthy, innovative. 
4K, 5–8 seconds, loopable.
```

**Alternatives:**
- `Abstract: dark void, cyan and white geometric shapes aligning and locking into place. Trust, precision.`
- `Clean server room or data center, soft blue LED strips, gentle camera drift. Modern, secure, premium.`

---

## File names & placement

| Scene | Suggested filename   | Folder        |
|-------|----------------------|---------------|
| 2     | `danger.mp4` (replace) or `error.mp4` | `public/videos/` |
| 3     | `consequence.mp4`    | `public/videos/` |
| 4     | `luma-reveal.mp4`    | `public/videos/` |

After generating, drop files into `public/videos/` and update `IntroSequence.tsx` to use `consequence.mp4` and `luma-reveal.mp4` for scenes 3 and 4.

---

## Tips

- **Loopable:** Ask for seamless loops so the video can repeat without a hard cut.
- **Duration:** 5–8 seconds usually works well; keep file size reasonable.
- **No people:** Avoid faces/people to reduce uncanny results and simplify licensing.
- **Consistent style:** Use similar terms across prompts (e.g. "cinematic, 4K, moody") for a cohesive look.
