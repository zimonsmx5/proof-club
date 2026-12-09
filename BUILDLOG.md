# BUILDLOG — Proof Club

## 1. First prompt (verbatim)

> Read CLAUDE.md. It is the full blueprint. The file evidenceScore.js is in the repo root: after scaffolding, move it to src/lib/.
> Follow the "Build order" section exactly:
> 1. Scaffold Vite + React + Tailwind + Recharts in this folder, mobile-first, with navigation, the "Step X of 6" progress bar and the Start screen. Make sure "npm run build" works. Commit.
> 2. Then build steps 1 → 2 → 5 → 6 working end to end with the verdict rules (the core loop). Commit.
> Create README.md and BUILDLOG.md now (paste this prompt as "First prompt"), and update BUILDLOG.md after every build step.
> Simplest working version first. Stop after build step 2 and tell me what to test.
> Commit after each step but do NOT push. I push myself with GitHub Desktop.

## 2. Three biggest changes
_(filled in as the build goes)_

## 3. What the AI got wrong and how we fixed it
_(entries added whenever something produced was wrong)_

## 4. The course model inside the app and where the user sees it
- **Hypotheses and evidence** → Step 1 "Investment proposal" (hypothesis + "I'm wrong if"), Step 2 "Evidence room" (scores)
- **CRAAP test** → Step 2 "Evidence room", expandable score breakdown on each card
- **Risk vs uncertainty** → Step 3 "Risk simulator" (planned)
- **Behavioural biases (overconfidence, herding, confirmation bias, FOMO)** → Step 4 "Bias analysis" (planned) + verdict
- **Group decisions / groupthink** → Step 5 "Independent voting" + groupthink warning on Step 6 "Final verdict"

## Log

### Build step 1 — scaffold (done)
- Vite 8 + React 19 + Tailwind CSS v4 (`@tailwindcss/vite`) + Recharts installed. `npm run build` passes.
- Mobile-first layout (max 430px), header, "Step X of 6" progress bar, footer "Educational tool, not financial advice." on every screen.
- Start screen (New decision / Try demo / Decision history) and group setup (group name, 2–6 unique member names).
- `evidenceScore.js` moved from repo root to `src/lib/`.
- `.env`, `.env.*` and `.vercel` added to `.gitignore`.
