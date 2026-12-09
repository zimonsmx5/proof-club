# Proof Club — blueprint

Hackathon app for challenge **F3 · Investing because TikTok said so**
("How might we help a group of young people make investment decisions together based on evidence, not hype?").
Hard deadline: **12:40 today**. Last commit must be named "Final version". Working beats complete.
App name is a placeholder.

## Problem
Young people and student investment clubs pick investments from social media tips and group chats.
Decisions follow hype and fear of missing out (FOMO), not a plan or evidence.

## Solution in one line
A pass-the-phone app that walks a group through one investment decision in 6 steps — proposal, evidence,
risk, biases, independent vote, verdict — so the decision rests on evidence instead of hype.

---

## Tech rules
- Vite + React (JavaScript), Tailwind CSS, Recharts (risk chart only).
- Static site only: no backend, no database, no login, no API keys, no LLM calls.
- State in React; save finished decisions to localStorage ("Decision history").
- Mobile-first: 390px wide, big tap targets, one task per screen, progress bar "Step X of 6" at the top.
- Deploy to Vercel from the public GitHub repo; use the production URL. Never commit keys or .env files.
- Footer on every screen: "Educational tool, not financial advice."
- Existing file to use: `src/lib/evidenceScore.js` (evidence rating).

## Design rules
Concept: **"the evidence file"**: a research dossier / case file that a serious investment club fills in.
Not a startup landing page, not a crypto app. Apply to every screen, now and in all later steps.

**Colors (only these)**
- Paper background `#F4F1EA`, card background `#FBF9F4`, ink text `#1A1A1A`, muted text `#6B665C`, lines `#D9D3C7`.
- ONE accent for actions: deep ink blue `#1F3A5F`.
- Meaning colors, ONLY for scores and warnings: evidence green `#2F6B3F`, caution amber `#B7791F`, hype red `#B3261E`.
- No gradients, purple, neon, glassmorphism, glow or dark mode.
- Contrast note: amber is only 3.2:1 on paper, so it is used for bars, borders and large bold text (stamp, big
  score numbers) only, never for body text. Muted text is not used on the ink background (use the line color there).

**Typography (Google Fonts)**
- Headings: "Fraunces" (serif), confident sizes, tight line height. Body: "IBM Plex Sans".
- Every number, score, %, € amount and date: "IBM Plex Mono" with tabular numbers.
- Sentence case everywhere; no ALL CAPS paragraphs (short mono labels like "STEP 2 / 6" are fine).

**Layout and components**
- Mobile-first 390px, generous spacing, one main task per screen.
- Cards are flat: 1px border in the line color, radius 6px max, no drop shadows.
- Primary button: full width, fixed at the bottom of the screen within thumb reach.
- Step header: small mono label "STEP 2 / 6" + serif title + one plain sentence explaining the step.
- Evidence score: large mono number (e.g. "62") with a thin horizontal bar underneath, colored by grade, plus the grade in words.
- Hype flags: small outlined chips in hype red, not filled blobs.
- "For" and "Against" evidence: two clearly separated tabs, labelled in words, not only by color.
- Final verdict: a rubber stamp on the case file: bordered, rotated −2deg, mono uppercase, colored by result.
- Pass-the-phone screens: full-screen ink background, big serif name ("Hand the phone to Ben"), one button.

**Avoid (AI-slop tells)**
- Emoji as icons or in headings. Use no icons, or lucide-react line icons (1.5px stroke) only where they add meaning.
- Hero sections, marketing slogans, "Unlock / Empower / Revolutionize" copy.
- Gradient text, rounded-2xl everywhere, big shadows, centered everything, rainbow badges, placeholder lorem text.

**Copy tone:** direct, calm, like a good finance lecturer. "Your pitch has no source we can check."
not "Oops! Looks like something's missing 😅". Short, plain and specific.

**Accessibility:** text contrast ≥ 4.5:1, tap targets ≥ 44px, never rely on color alone (always add a word or label).

---

## Data model
```js
session = {
  group: { name, members: ["Ana", "Ben", "Cia"] },        // 2–6 members
  proposal: { proposer, asset, assetType, amount, hypothesis, wrongIf, reason, sourceUrl, sourceType },
  evidence: [ { id, author, side: "for" | "against", text, url, sourceType,
                recent, hasNumbers, secondSource, authorGains, score /* from scoreEvidence */ } ],
  scenarios: { pessimistic: { returnPct, prob }, realistic: { returnPct, prob }, optimistic: { returnPct, prob },
               cantEstimate: false },
  biasAnswers: { [member]: { q1..q5 } },
  votes: [ { member, choice: "invest" | "dont" | "research", confidence /* 0–100 */ } ],
  verdict: { result, reasons: [] },
  createdAt
}
```

## Screens

### 0. Start
- "New decision" · "Try demo" (fills a full 3-member session with a fictional asset and sample evidence, one weak social-media pitch and one strong counter-argument) · "Decision history".
- Group setup: group name, member names.

### 1. Investment proposal
- Fields: proposer (pick member), asset, asset type (stock / fund / crypto / other), amount (€),
  hypothesis "It will go up because ___", "I'm wrong if ___", reason for investing, source link or source type.
- Live evidence score of the proposal's own source (scoreEvidence) shown as a coloured bar.
- Hype words in the text are highlighted as red chips (detectHype).

### 2. Evidence room
- List of evidence cards in two columns/tabs: **For** and **Against**.
- "Add evidence" (pass the phone): author, side, text, link or source type, 3 quick taps
  (last 3 months? second source? does the author gain? yes/no/unknown) → scored with scoreEvidence.
  "Has checkable numbers" is detected automatically from the text (no tap).
- Each card shows its score bar, grade and expandable breakdown.
- **Group check:** another member can tap "Verify" on a card and confirm or reject the "second source" answer;
  a rejected answer removes those points and the card shows "Checked by <name>".
- **Rule:** the group cannot continue until there is at least ONE "Against" card (confirmation bias).
- Summary at the bottom: average score For, average score Against, number of cards per side.

### 3. Risk simulator
- Three scenarios with sliders: return % (−100 to +200) and probability %. Probabilities must sum to 100
  (show the remaining % live; block "Next" until it is 100).
- Calculated live:
  - expected return % = Σ (prob × return)
  - expected result € = amount × expected return
  - worst case € = amount × pessimistic return (shown in red: "You could lose €X")
- Bar chart of the 3 scenarios in €.
- Checkbox "We can't estimate these probabilities" → marks the decision as **uncertainty** (not risk) and
  shows a short explanation: under risk you can put numbers on outcomes; under uncertainty you can't, so
  invest less or research more.

### 4. Bias analysis
Two parts on one screen.
**a) Quick questionnaire** (each member, pass the phone, 5 yes/no questions, ~30 seconds):
  1. Did you first hear about this on social media or in a group chat? (herding)
  2. Would you feel bad if it went up and you hadn't bought? (FOMO)
  3. Did you look for reasons it could fail before today? (confirmation bias, reversed)
  4. Are you more than 80% sure it will go up? (overconfidence)
  5. Would you invest if nobody else in the group did? (herding, reversed)
**b) Detected from the group's own data** (this is the stronger part — show it as "What your data shows"):
  - **Overconfidence:** proposal confidence / Q4 high while average "For" evidence score < 50.
  - **Confirmation bias:** "For" cards ≥ 2× "Against" cards, or Against cards average score < 25.
  - **Herding / hype:** proposal source is social media or group chat, or majority answered yes to Q1.
  - **FOMO:** hype words detected (time pressure, 100x) or majority yes to Q2.
- Each bias shown as a card: name, 1-sentence plain explanation, "Detected / Not detected", and the reason
  ("Your average evidence score is 32, but 3 of 4 members are over 80% sure").

### 5. Independent voting
- Pass the phone: "Hand the phone to <name>" screen → member votes Invest / Don't invest / Research more
  + confidence slider → "Hide my vote" → next member. No running totals visible until everyone has voted.
- Reveal screen afterwards (all votes at once).

### 6. Final verdict
Shows in this order: vote result (bar), evidence quality (avg For vs Against), risk (expected return,
worst case €, risk vs uncertainty), detected biases (chips), then the **verdict** with its reasons.

Verdict rules (first match wins; list all reasons that apply):
1. **Research more** — if average "For" evidence score < 50, OR "We can't estimate" was ticked,
   OR "Research more" got the most votes.
2. **Don't invest** — if expected return ≤ 0, OR fewer than half voted Invest.
3. **Invest a smaller amount** — if 2+ biases detected, OR worst-case loss > 30% of the amount.
   Suggest half the amount.
4. **Go ahead** — otherwise.
Extra warning on the verdict screen:
- **Groupthink warning** if the vote was unanimous AND average confidence ≥ 80%.

Buttons: "Save decision" (to history with a review date 3 months ahead) · "Why this works" · "New decision".

### 7. Decision history
- List of saved decisions with verdict and review date. Tap to open; "Mark outcome: hypothesis held / failed"
  → shows "Good process vs good outcome" 2×2 (a good decision can have a bad outcome — that's luck, not skill).

### 8. Why this works (theory screen)
One card per theory: name, one plain sentence, **where it acts in the app**, and this session's numbers.
- Decisions under risk vs uncertainty → Risk simulator (step 3)
- Overconfidence, herding, confirmation bias, FOMO → Bias analysis (step 4) and verdict
- Group decisions and groupthink → Independent voting (step 5) + groupthink warning
- Hypotheses and evidence → hypothesis + "wrong if" (step 1), evidence scores (step 2), history review (7)
- CRAAP test (Currency, Relevance, Authority, Accuracy, Purpose) → evidence score breakdown (step 2)

---

## Build order (stop adding features at 11:45)
1. Scaffold + navigation + progress bar + Start screen. Deploy immediately.
2. Steps 1 → 2 → 5 → 6 working end to end with simple verdict (core loop). Deploy.
3. Step 3 risk simulator. Deploy.
4. Step 4 bias analysis (data-detected part first, questionnaire second). Deploy.
5. "Try demo" session.
6. Why this works screen.
7. Decision history (only if time).
7b. OPTIONAL, only after everything above is deployed and working (start no later than 11:00, drop if not
    working by 11:30): "Get AI second opinion" button on evidence cards via a Vercel serverless function
    `api/evaluate.js` (model claude-haiku-5-5, key only in Vercel env var ANTHROPIC_API_KEY, never in the repo or
    client code; .env in .gitignore). Output JSON {verdict: "strong"|"weak"|"hype", reasons: [≤3], biasSpotted}.
    Label: "AI second opinion — the group decides". Max 15 calls per browser. On failure show
    "AI unavailable — checklist score still applies" and keep the app working.
8. Polish, README, BUILDLOG, test on a phone in incognito.

## Working rules
- Commit after every working step with a clear message; deploy after every numbered build step.
- Keep `BUILDLOG.md` updated as you go, with these sections:
  1. First prompt (verbatim)
  2. Three biggest changes
  3. What the AI got wrong and how we fixed it
  4. The course model inside the app and where the user sees it (name the screens)
  Add an entry after every major change and every time something you produced was wrong.
- Keep `README.md` current: what the app is, the problem, how to use it (6 steps), the course model, live link.
- Prefer one complete working flow over many half-finished features.
