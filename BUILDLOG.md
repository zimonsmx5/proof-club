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
1. **The pitch is evidence too.** The proposal's own source is turned into the first "For" card in the Evidence room,
   so a TikTok tip is scored with the same CRAAP checklist as everything else and pulls down the "For" average.
2. **Verdict and bias detection are pure functions** (`src/lib/verdict.js`), separate from the screens, so the rules
   from the blueprint can be tested without clicking through the app.

## 3. What the AI got wrong and how we fixed it
- **Duplicate scoring logic.** The first version of the "Verify → Reject" flow re-implemented the score/grade
  thresholds by hand for the proposal card. Fixed by giving every card an optional `wrongIf` field so one function
  (`scoreCard` → `scoreEvidence`) scores both the pitch and normal evidence.
- **Import without file extension** in `verdict.js` broke running the logic in plain Node (Vite didn't mind).
  Fixed by importing `./evidenceScore.js`.
- **Evidence cards could only reach 80/100.** `scoreEvidence` gives 20 points for "I'm wrong if" and "risk", but
  normal evidence cards have neither field, so even perfect evidence was graded below "Strong" territory and dragged
  the "For"/"Against" averages down. Fixed: `scoreCard` drops the criteria a card can't earn (evidence: hypothesis +
  risk; the pitch: risk) and rescales `score / max possible × 100`. The breakdown shows only the applicable criteria
  and "Total X of Y possible points → scaled to Z/100". The grade thresholds were moved into an exported
  `gradeFor()` in `evidenceScore.js` so the scaled score uses the same bands.
- **The verdict used hidden default scenarios** (−30%/25%, +5%/50%, +40%/25%) that the group never saw or agreed to.
  Fixed: scenarios now start at 0% / 0%, the group must set them in the risk simulator (probabilities must sum to 100
  or "We can't estimate" must be ticked), and the verdict only applies the risk rules once `scenarios.confirmed` is
  set; otherwise it says "Research more — the group has not completed the risk simulator".

## 4. The course model inside the app and where the user sees it
- **Hypotheses and evidence** → Step 1 "Investment proposal" (hypothesis + "I'm wrong if"), Step 2 "Evidence room" (scores)
- **CRAAP test** → Step 2 "Evidence room", expandable score breakdown on each card
- **Risk vs uncertainty** → Step 3 "Risk simulator" ("We can't estimate these probabilities" checkbox + explanation) and the Risk section of Step 6 "Final verdict"
- **Behavioural biases (overconfidence, herding, confirmation bias, FOMO)** → Step 4 "Bias analysis" (planned) + verdict
- **Group decisions / groupthink** → Step 5 "Independent voting" + groupthink warning on Step 6 "Final verdict"

## Log

### Build step 1 — scaffold (done)
- Vite 8 + React 19 + Tailwind CSS v4 (`@tailwindcss/vite`) + Recharts installed. `npm run build` passes.
- Mobile-first layout (max 430px), header, "Step X of 6" progress bar, footer "Educational tool, not financial advice." on every screen.
- Start screen (New decision / Try demo / Decision history) and group setup (group name, 2–6 unique member names).
- `evidenceScore.js` moved from repo root to `src/lib/`.
- `.env`, `.env.*` and `.vercel` added to `.gitignore`.

### Build step 2 — core loop: steps 1 → 2 → 5 → 6 (done)
- **Step 1 Proposal:** all fields, 3 quick taps for the source, live score bar + red hype chips (sticky at bottom).
- **Step 2 Evidence room:** For/Against tabs, "Add evidence" form (author, side, text, link or source type, 3 quick taps;
  "has numbers" auto-detected), score bar + grade + expandable CRAAP breakdown, "Verify second source" by another member
  (reject removes the 10 points and shows "Checked by <name>"), For/Against averages, Next blocked until ≥1 Against card.
- **Step 5 Independent vote:** "Hand the phone to <name>" → secret ballot + confidence slider → "Hide my vote";
  all votes revealed at once, option to vote again.
- **Step 6 Verdict:** vote bars, evidence quality, risk, bias chips, verdict with all reasons that apply (rules 1–4,
  first match wins), groupthink warning, "Save decision" to localStorage with review date +3 months.
- Steps 3 and 4 are placeholder screens; the verdict uses default scenarios (−30%/25%, +5%/50%, +40%/25%) until the
  risk simulator exists. Biases are already detected from data (questionnaire answers empty for now).
- ~~Known limitation: evidence cards max out at 80/100~~ → fixed in build step 3.

### Build step 3 — risk simulator (done)
- **Step 3 Risk simulator:** pessimistic / realistic / optimistic cards, each with a return slider (−100% to +200%) and
  a probability slider. Live "X% of probability left to assign"; Next blocked until probabilities = 100% (or
  "We can't estimate" is ticked).
- Live: expected return % = Σ(prob × return), expected result € = amount × expected return, worst case
  "You could lose €X" in red. Recharts bar chart of the € result per scenario (red = loss, green = gain).
- "We can't estimate these probabilities" → marks the decision as **uncertainty** and shows the risk-vs-uncertainty
  explanation; the verdict then says "Research more".
- Fixes in this step: evidence scores rescaled to 100, verdict uses only the group's own scenarios (see section 3).
- Recharts makes the bundle ~630 kB (build warns about chunk size; harmless for now).
