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
1. **Lecturer feedback → less writing, automatic checker, Hype X-ray.** Feedback: too much writing for users, the
   yes/no checklist was too simple, and the app needed something unique. Step 1 is now one box, "Paste the tip your
   group got (caption, message or link)"; asset ($TICKER or capitalised name), claim, source (from the link or words
   like "TikTok", "annual report", "Reuters"), date, financial figures and conflicts of interest are read
   automatically (`src/lib/autodetect.js` on top of `evidenceScore.js`) and shown as editable chips. "I'm wrong if"
   is a tap (price drops 20% / next earnings report misses / no progress in 3 months / something else); proposer,
   amount and type sit under a collapsed "Add details (optional)". The three yes/no checklist taps are gone: the app
   only asks what it cannot detect, as one tap (where it is from, if no source is found; is it recent, if no date is
   found). Adding evidence in Step 2 is the same: paste text or a link, one tap For/Against. The unique part is the
   **Hype X-ray**: the pasted text with hype phrases highlighted in red ("to the moon" · HUGE RETURNS, "before
   Friday" · TIME PRESSURE, "use my code" · AUTHOR GAINS) and checkable facts in green ("revenue fell 22%" · FIGURE,
   "Q3 2026" · DATE, "quarterly report" · OFFICIAL SOURCE), in Step 1 and on every evidence card.
2. **Redesign as "the evidence file".** The first UI was generic AI-app styling (indigo/violet gradients, emoji
   headings, rounded-2xl cards, shadows, a marketing hero). Replaced with a research-dossier look: paper background,
   flat 1px-bordered cards, Fraunces serif headings, IBM Plex Sans body, IBM Plex Mono for every number, one ink-blue
   accent, meaning colors only for scores/warnings, a fixed bottom primary button, "STEP X / 6" headers, full-screen
   ink pass-the-phone screens and a rotated rubber-stamp verdict. Rules written into CLAUDE.md → "Design rules".
3. **Evidence checker upgraded to be more accurate and harder to game** (`src/lib/evidenceScore.js`, same function
   names and return format). Only real financial figures count as numbers (price moves like "up 300%" or "10x" don't);
   a date in the text older than 6 months overrides the "recent" tap; "link in bio / use my code / my course / paid
   group / signals group / affiliate / sponsored / I own / all in" set "author gains" to yes; "I'm wrong if" only
   scores with a measurable condition (number, %, date or event like "earnings report"); a second source on the same
   domain scores 0; new penalties for vague language (could, might, huge potential, the next big…, trust me, easy
   money) and more hype patterns (moon, lambo, diamond hands, ape in, pump; Lithuanian "visi perka", "paskutinė
   proga", "garantuota", "x10", "kol nevėlu"); ticked answers with nothing checkable in the text count for half.
   **Before/after** on 9 example pitches in `src/lib/evidenceScore.cases.js` (expected grade in brackets):

   | Example pitch | Before | After |
   |---|---|---|
   | Clear hype: TikTok 100x (Pure hype) | 11 Pure hype ✓ | 11 Pure hype ✓ |
   | Lithuanian hype in group chat (Pure hype) | 20 Pure hype ✓ | 0 Pure hype ✓ |
   | Crypto slang on Reddit (Pure hype) | 25 Weak ✗ | 5 Pure hype ✓ |
   | Subtle hype: news, vague words, vague "wrong if" (Pure hype) | 55 Some ✗ | 15 Pure hype ✓ |
   | Real figures, influencer sells a course (Weak) | 60 Some ✗ | 45 Weak ✓ |
   | Weak but honest: a friend, testable, names a risk (Weak) | 30 Weak ✓ | 25 Weak ✓ |
   | Strong: annual report, independent 2nd source (Strong) | 100 Strong ✓ | 100 Strong ✓ |
   | Gaming: every box ticked, no content (Weak) | 85 Strong ✗ | 42 Weak ✓ |
   | Gaming: same-site 2nd source, price moves as numbers (Some) | 83 Strong ✗ | 54 Some ✓ |
   | **Matches expected grade** | **4 / 9** | **9 / 9** |

   `npm test` runs these 9 grade tests plus 7 rule tests (Node's built-in test runner): 16/16 pass.

## 3. What the AI got wrong and how we fixed it
- **Date detection counted a year twice.** In the first version of the upgraded checker, "March 2024" was also
  matched as the bare year "2024" and treated as December 2024. The new test caught it; fixed by removing specific
  dates (month + year, Q1 2025, 2025-03) from the text before looking for bare years.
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

- **The first UI looked AI-generated** (gradients, purple, emoji as icons, hero slogan "Evidence, not hype.",
  cute copy). Fixed with the design rules in CLAUDE.md and a full restyle of every screen.
- **Caution amber fails text contrast** (3.2:1 on paper, needs 4.5:1). Fixed by using amber only for bars, borders,
  and large bold text (stamp, big score numbers); warning text stays ink with an amber rule beside it. Muted grey
  also fails on the ink pass-the-phone background, so those screens use the line color for secondary text.

- **Bias card contradicted itself.** The first bias screen showed "3 of 3 had not looked for reasons it could fail"
  next to "Confirmation bias: NOT DETECTED", because the reversed questions (Q3, Q5) were only shown as text, not
  used. Fixed: a majority "No" on Q3 now also detects confirmation bias, and a majority "No" on Q5 also detects
  herding (CLAUDE.md labels them "confirmation bias, reversed" and "herding, reversed").

- **Same decision could be saved twice.** The "saved" flag lived in the verdict screen's local state, so going to
  "Why this works" and back re-enabled "Save decision". Fixed: the saved id is stored on the session; once saved,
  the button becomes "Saved. Open decision history".
- **Small verdict stamp broke the rules.** In the history list the stamp wrapped onto two lines and its 12px amber
  text failed contrast. Fixed: no wrapping, and small stamps use ink text with the result color only in the border.

- **The first animation commit attempt silently did nothing.** A shell quoting error in a check command made the
  whole command fail before it ran, so the keyframes and the score/stamp changes were never written, while the screen
  classes that use them were. The browser test caught it (no `anim-stamp` class on the verdict); re-applied.
- **The verdict stamp animated where nobody could see it.** It played when the verdict screen opened, but on a
  390px phone the stamp is below the fold, so the animation was over before anyone scrolled to it. Fixed: the big
  stamp stays hidden until it scrolls into view (IntersectionObserver, 60% visible), then lands.

- **Overconfidence used the wrong confidence.** It was detected from the step 5 vote confidence, but the bias
  analysis is step 4, before anyone has voted, so the bias screen could never show it and the verdict judged it
  from the wrong moment. Fixed: it now uses the gut-check confidence from before step 1, names the proposer's own
  gut confidence, and is detected when the average is at least 70% (or most members said they are over 80% sure)
  while the average "For" score is below 50. The explanation now reads "Being more sure than your evidence allows:
  high confidence before checking, weak evidence after", and each outcome has its own sentence.
- **Confirmation bias reasons contradicted the label.** The reason always listed the card counts and the Against
  average, so a card could say DETECTED while citing a strong Against score (100/100). Fixed: detection rests on
  "X of Y had not looked for reasons it could fail" (questionnaire Q3) and the For/Against balance (a weak Against
  side, below 25, still counts). The sentence now lists only the triggers when DETECTED, and explains why it is fine
  when NOT DETECTED ("Everyone who answered had looked…; the other side was looked at").
  Related fix: questionnaire counts and majorities now use the members who answered, not the whole group, so
  "2 of 3" and the majority rule agree when someone skips the questionnaire.
- **Split votes were reported as a win.** A 1–1–1 vote produced '"Research more" got the most votes (1 of 3)'.
  Fixed: "most votes" now needs a strict lead; a tie at the top with no majority reads "Votes were split
  (1 invest, 1 don't, 1 research more): no majority."

## 4. The course model inside the app and where the user sees it
- **Hypotheses and evidence** → Step 1 "The tip" (claim read from the pasted tip + "I'm wrong if" taps, Hype X-ray marks hype vs checkable facts), Step 2 "Evidence room" (scores + X-ray on each card)
- **Good process vs good outcome (judging decisions, not results)** → "Decision history" screen: 5 process checks + 2×2 after marking "hypothesis held / failed"
- **All five theories with this session's numbers** → "Why this works" screen (from the verdict and the Start screen)
- **CRAAP test** → Step 1 "The tip" (score of the pasted tip) and Step 2 "Evidence room", "How this score was built" breakdown on each card
- **Risk vs uncertainty** → Step 3 "Risk simulator" ("We can't estimate these probabilities" checkbox + explanation) and the Risk section of Step 6 "Final verdict"
- **Behavioural biases (overconfidence, herding, confirmation bias, FOMO)** → Step 4 "Bias analysis" ("What your data shows" cards + 5-question questionnaire) and the "Biases detected" chips on Step 6 "Final verdict"
- **Group decisions / groupthink** → Step 5 "Independent voting" + groupthink warning on Step 6 "Final verdict"
- **Herding and overconfidence vs evidence (gut vs evidence)** → "Gut check" screen before Step 1 (secret first
  instinct) and the "Gut vs evidence" section at the top of Step 6 "Final verdict"; also on "Why this works" and in
  "Decision history"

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

### Design pass — "the evidence file" (done)
- Design rules added to CLAUDE.md and applied to every existing screen: Start, group setup, Proposal, Evidence room
  (+ Add evidence), Risk simulator, Bias placeholder, Vote (intro, hand-off, ballot, reveal), Verdict.
- Theme tokens in `src/index.css` (Tailwind v4 `@theme`), Google Fonts in `index.html`, lucide-react for 3 line icons
  (back, expand/collapse, remove member) at 1.5px stroke. No emoji left in the UI.
- Fixed bottom action bar (rendered through a portal from each screen) holds the primary button and the
  "Educational tool, not financial advice." footer, so the footer is visible on every screen.
- Evidence score: large mono number + thin bar + grade in words. For/Against tabs are labelled in words.
- Verdict stamp: double border, −2deg, mono uppercase, green / amber / red by result, with a dated "CASE CLOSED" line.
- Checked every screen at 390px with headless Chrome (Playwright script outside the repo), the full flow from start
  to verdict ran with no console errors. Small fixes from that check: "−€40" chart ticks, "1 card" plural.

### Build step 4 — bias analysis (done)
- **Step 4 Bias analysis**, one screen in two parts. First "What your data shows": one card per bias (overconfidence,
  confirmation bias, herding / hype, FOMO) with a one-sentence explanation, DETECTED / NOT DETECTED in words plus a
  red or green rule, and the reason in the group's own numbers. Second, the questionnaire: full-screen ink
  "Hand the phone to <name>", 5 yes/no questions, "Hide my answers", next member. Progress list shows who has answered.
- Detection rules as in CLAUDE.md, plus the reversed Q3 (confirmation) and Q5 (herding). The questionnaire can be
  skipped; the data-detected part works without it.
- The pass-the-phone screen is now a shared `Handoff` component used by both the questionnaire and the vote.
- Checked at 390px in headless Chrome through the full flow with 3 members, no console errors.

### Build step 5 — "Try demo" (done)
- "Try the demo case" on the Start screen loads a complete fictional session (`src/lib/demo.js`): Demo investment
  club (Ana, Ben, Cia), Ben's TikTok pitch for "Voltra Battery (fictional)" with hype language and no "I'm wrong if"
  (scores 6, "Pure hype"), one news card for (75), one company-report card against with numbers, a second source
  and Ana's verification (100), agreed scenarios (−70% / −10% / +80%), all questionnaire answers and all 3 votes.
- The demo starts at step 1 and every step is already filled, so tapping the bottom button 5 times reaches the
  verdict: "Research more", 4 biases detected, worst case €210. The header says "demo file · fictional".
- Card scoring moved from the screen files into `src/lib/cards.js` so the demo (and later history) can reuse it.
- Small fix: negative percentages in the verdict now use a real minus sign ("−1%").

### Build step 6 — "Why this works" (done)
- New screen with one card per theory: Hypotheses and evidence, CRAAP test, Risk versus uncertainty,
  Overconfidence / herding / confirmation bias / FOMO, Group decisions and groupthink. Each card has the idea in one
  plain sentence, "Where it acts in the app" (names the step), and "In this file" with this session's own numbers
  (e.g. demo: "'I'm wrong if' left empty", CRAAP averages per criterion, "Expected return −1%", "4 of 4 detected",
  "Votes: 2 invest, 0 don't invest, 1 research more").
- Opened from the verdict ("Why this works", Back returns to the verdict) and from the Start screen. Without a
  session it shows the theory and "Start a decision or try the demo to see your own numbers here."
- Design-rule fix: numbers inside sentences (bias reasons, verdict reasons, "In this file" lines) are now set in
  IBM Plex Mono via a small `MonoNums` helper. The first version of its pattern also caught the comma or full stop
  after a number ("€210,"); fixed so a number always ends in a digit.
- Checked at 390px: demo flow start → verdict → Why → Back, and the full manual flow, both with no console errors.

### Build step 7 — decision history (done)
- **Decision history** (from Start, and from the verdict after saving): list of saved decisions with asset, group,
  amount, a small verdict stamp, review date (3 months after saving) and status ("not reviewed yet", "review is
  due" in red text, or "hypothesis held / failed").
- Tap a decision: verdict stamp + reasons, the hypothesis and its "I'm wrong if", review date, and
  "What happened?" → "Hypothesis held" / "Hypothesis failed" (saved to localStorage).
- **Good process vs good outcome:** process is judged by 5 checks on how the file was built ("I'm wrong if"
  written, For evidence ≥ 50, risk estimated or uncertainty admitted, fewer than 2 biases, no groupthink warning);
  4 of 5 = good process. Marking the outcome highlights one cell of the 2×2 (Deserved success / Bad luck /
  Dumb luck / Deserved failure) with a plain sentence: a good decision can have a bad outcome; that is luck, not skill.
- "Delete from history" with a confirm dialog. The verdict stamp is now a shared `Stamp` component.
- Checked at 390px in headless Chrome: empty history, save from demo, Why → Back keeps it saved (no duplicate),
  mark outcome, reload (persists), delete. No console errors.
- README: live link left as a TODO until the Vercel production URL is known.

### Evidence checker upgrade (done)
- Rules 1–7 implemented in `src/lib/evidenceScore.js`; new reasons appear as rows in the existing "How this score
  was built" breakdown (e.g. "Newest date in the text is March 2024, more than 6 months ago", "Second source is on
  the same site (ft.com), so it is not independent", "Unsupported claims", "Vague language"). No screens changed.
- Rule 5 uses an optional `secondSourceUrl`, or a second link written in the evidence text; the app has no separate
  field for it yet.
- Tests: `src/lib/evidenceScore.test.js` + `src/lib/evidenceScore.cases.js`, run with `npm test` (16/16 pass).
- Effect on the demo: Ana's "supply deal worth €30m" card fell from 75 to 28 (a deal value is not a financial figure
  in the strict list, and with no link or date the ticked answers count for half). Demo verdict unchanged: Research more.
- (Earlier design note: verdict and bias detection live in pure functions in `src/lib/verdict.js`, which is why the
  rules could be tested without clicking through the app.)

### Gut vs evidence (done)
- **Gut check** screen after group setup, before Step 1 (header "GUT CHECK", not a numbered step): each member gets
  the full-screen "Hand the phone to <name>", secretly picks Invest / Don't invest + confidence, "Hide my answer".
  After the last member the app goes straight to Step 1; nothing is revealed.
- **Final verdict:** new "Gut vs evidence" section at the top: one plain sentence ("The evidence changed 2 of 3
  minds."), "Wanted to invest" gut → final and "Average confidence" gut → final, each as mono numbers plus a Gut bar
  and a Final bar, and how many members changed their mind (invest ↔ not invest).
- **Try demo:** gut check 3 of 3 invest at 85% average; final vote now Ana research more (65%), Ben invest (75%),
  Cia don't invest (80%) → "The evidence changed 2 of 3 minds", 85% → 73%. Side effect: the demo's average vote
  confidence fell below 80%, so overconfidence is no longer detected in the demo (3 biases instead of 4); the verdict
  is still Research more.
- **Why this works:** the biases card (overconfidence, herding…) names the gut check in "Where it acts" and shows the
  gut → final numbers under "In this file". **Decision history:** gut votes are saved with the decision, and the
  detail view shows the gut → final line.
- Logic in `gutStats()` / `gutSentence()` in `src/lib/verdict.js`. Checked at 390px in headless Chrome (manual flow
  through the gut check, demo verdict, Why, history); no console errors. `npm test` still 16/16.

### Motion (done)
- CSS keyframes and Tailwind only (`src/index.css`, "Motion" section) plus one small `useCountUp` hook for the score
  number; no animation library. All animations 150–400ms, ease-out, no bounce or spin.
- Screen change: fade + 8px slide up, 200ms (`anim-enter` on every screen root and on sub-views such as Add evidence,
  each ballot and the vote reveal). It animates `top`, not `transform`, so the fixed full-screen hand-off overlay is
  never displaced mid-animation.
- Evidence score: the number counts up from 0 and the bar fills to it in 400ms when a card appears; while typing it
  moves from the previous value to the new one.
- Hype chips: fade in 200ms, staggered 50ms apart, as they are detected while typing.
- Vote reveal: votes appear one by one, 100ms apart. Hand-off screens fade in.
- Gut vs evidence: Gut and Final bars grow left to right (400ms, the final bar 100ms after the gut bar).
- Verdict stamp: scale 1.15 → 1 while rotating to −2deg, 250ms, triggered when it scrolls into view.
- Buttons: scale 0.98 on press (150ms).
- `prefers-reduced-motion: reduce` turns every animation and transition off; the count-up shows the final number at
  once and the stamp is shown without waiting for scroll.
- Feels fast: the longest thing between a tap and a usable screen is the 200ms screen fade; buttons react at once.
  Checked in headless Chrome at 390px: all 4 earlier flows still pass with no console errors; stamp frames captured
  mid-animation (120ms) and settled (500ms); with reduced motion the stamp has opacity 1 and screens have no animation.

### Fixes from testing (done)
- **Verdict order:** stamp + reasons (and the groupthink warning) right under the title, then Gut vs evidence, then
  vote, evidence quality, risk, biases. The big stamp no longer wraps onto two lines at 375px.
- **Start screen:** "Try the demo case" is the second full-width button in the fixed bottom bar, under
  "New decision"; both are visible without scrolling at 375×812.
- **Demo with "You":** the demo now has a 4th member, "You". It opens on the gut check (Ana, Ben, Cia already
  answered) so You go through the real "Hand the phone to You" screen, then step 1. At step 5 the three other votes
  are pre-filled; You cast the last secret vote and all 4 are revealed together. You's questionnaire is optional
  (answer it or tap "Skip the questionnaire"). The gut check and vote intros mark who has already answered.
- **Overconfidence, confirmation bias, split votes:** see section 3.
- **Evidence scoring:** deal / contract / order values now count as checkable figures when they come with a currency
  amount ("€30m supply deal"); a deal with no amount, or a price move after a deal, still does not. New calibration
  case "News article with a concrete figure (€30m supply deal), one source" → 60, Some evidence. Demo cards:
  pitch 6 Pure hype, Ana's news card 63 Some evidence (taps changed to "recent: don't know, second source: no",
  since one unconfirmed article should not be Strong), Cia's annual report 100 Strong. `npm test`: 17/17 pass
  (10 graded pitches + 7 rule tests).
- Checked in headless Chrome at 375×812: Start buttons in view, full demo as You (gut → 6 steps → vote → reveal of 4 →
  verdict), manual 3-member flow, gut check flow, history; no console errors.

### Lecturer feedback: paste the tip, automatic checker, Hype X-ray (done)
- Step 1 "The tip": paste box → Hype X-ray → editable chips (asset, source, claim) → at most two one-tap questions
  (source, recency) only when not detected → "I'm wrong if" taps → score → "Add details (optional)" collapsed.
- Step 2 "Add evidence": For/Against tap, paste box, X-ray, one-tap question only if needed, score, "Added by".
  Each evidence card shows the X-ray instead of plain text.
- Auto-detection (`src/lib/autodetect.js`): source type from the link tier or words; recency from the newest date
  (within 6 months = recent); second source = two different sites linked or "confirmed by / also reported by";
  author gains = conflict words ("link in bio", "use my code"…) → yes, official/news source → no, else unknown.
- Hype X-ray (`xray()` in `evidenceScore.js`, `src/components/XRay.jsx`): reuses the hype, vague-language and
  conflict patterns; facts = financial figure phrases, deal values with an amount, dates, official sources and
  links to professional or official sites. Each mark has a word label (never color alone); marks extend to the whole
  word ("guaranteed", not "guarantee" + "d" — fixed after the first browser check).
- Start screen headline: "Paste the tip. See the hype. Decide on evidence."; step 01 is now "The tip". Both bottom
  buttons still visible at 375×812.
- Demo: the pitch and both evidence cards are pasted text read by the same detection (pitch 0 Pure hype with
  "Link in bio" detected as author gains; Ana's €30m deal news 63 Some evidence; Cia's annual report + Reuters link
  88 Strong). Verdict still Research more.
- (Earlier change kept: the pitch is the first "For" evidence card, so a TikTok tip pulls down the For average.)
- Checked in headless Chrome at 375×812: manual paste flow, demo as You, gut check, history; no console errors.
  `npm test` 17/17.
