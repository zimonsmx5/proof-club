# Proof Club

**Paste the tip. See the hype. Decide on evidence.** A pass-the-phone web app that walks a group of young investors (e.g. a student
investment club) through one investment decision in 6 steps, so the decision rests on evidence instead of
TikTok tips and group-chat FOMO.

Hackathon challenge **F3 · Investing because TikTok said so** — "How might we help a group of young people
make investment decisions together based on evidence, not hype?"

**Live link:** _TODO: paste the Vercel production URL here_

## The problem
Young people pick investments from social-media tips and group chats. Decisions follow hype and fear of
missing out (FOMO), not a plan or evidence.

## How to use it (6 steps)
0. **Gut check** — before any evidence, each member secretly records Invest / Don't invest and how sure they are.
   Nothing is shown until the verdict, which compares it with the final vote ("Gut vs evidence").
1. **The tip** — paste the caption, message or link. The **Hype X-ray** marks hype red and checkable facts green;
   asset, claim, source, date and figures are filled in automatically. Tap what would prove you wrong.
2. **Evidence room** — everyone pastes evidence and taps For or Against (pass the phone). Each card gets an
   automatic CRAAP-based score and its own X-ray. You can't continue without at least one Against card.
3. **Risk simulator** — pessimistic / realistic / optimistic scenarios → expected return and worst case.
4. **Bias analysis** — quick questionnaire + biases detected from the group's own data.
5. **Independent vote** — each member votes in secret; all votes are revealed at once.
6. **Verdict** — Research more / Don't invest / Invest a smaller amount / Go ahead, with reasons.

Afterwards, **Decision history** keeps saved decisions on the phone with a review date 3 months ahead. Mark whether
the hypothesis held or failed and the app places the decision in a "good process vs good outcome" 2×2.

**Try the demo case** on the Start screen loads a fictional decision (a TikTok pitch for "Voltra Battery", evidence
for and against, three pre-filled members). You join as a 4th member: you do the gut check and cast the final secret
vote yourself, so the whole flow can be seen in about a minute.

## The course model inside the app
The **Why this works** screen (from the verdict or the Start screen) explains each theory, where it acts in the
app, and shows this decision's own numbers.
- Hypotheses and evidence → step 1 (hypothesis + "I'm wrong if") and step 2 (evidence scores)
- CRAAP test (Currency, Relevance, Authority, Accuracy, Purpose) → evidence score breakdown (step 2)
- Decisions under risk vs uncertainty → risk simulator (step 3)
- Overconfidence, herding, confirmation bias, FOMO → bias analysis (step 4) and verdict
- Group decisions and groupthink → independent voting (step 5) + groupthink warning (step 6)

## Run locally
```bash
npm install
npm run dev
```
Static site (Vite + React + Tailwind CSS v4 + Recharts, lucide-react icons, Google Fonts). No backend, no login, no API keys.
Finished decisions are saved in the browser's localStorage.

_Educational tool, not financial advice._
