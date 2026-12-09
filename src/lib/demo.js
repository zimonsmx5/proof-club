// "Try demo": a fictional session with 3 pre-filled members (Ana, Ben, Cia) plus "You", who does the gut check
// and the final secret vote yourself, so the whole flow can be seen in about a minute.
// Voltra Battery is a made-up company. All numbers are invented for the demo.
import { newSession } from './session.js'
import { detectNumbers } from './evidenceScore.js'
import { proposalCard, scoreCard } from './cards.js'
import { autodetect, parseTip } from './autodetect.js'

const card = (c) => ({ ...c, hasNumbers: detectNumbers(c.text), score: scoreCard(c) })

export function demoSession() {
  const s = newSession('Demo investment club', ['Ana', 'Ben', 'Cia', 'You'])
  s.demo = true

  // The tip is pasted text; everything else is read from it, like in the real Step 1.
  const tip = '🚀 Voltra Battery ($VOLT) is the next 100x battery stock, everyone on my feed is buying it. ' +
    'Price will double, get in before Friday! Link in bio https://www.tiktok.com/@demo.finfluencer/video/1'
  const t = autodetect(tip)
  s.proposal = {
    ...s.proposal,
    tip,
    proposer: 'Ben',
    asset: 'Voltra Battery (fictional)',
    assetType: 'stock',
    amount: 300,
    hypothesis: parseTip(tip).claim,
    wrongIf: '',
    reason: '',
    sourceUrl: t.url,
    sourceType: t.sourceType,
    recent: t.recent || 'unknown',
    secondSource: t.secondSource,
    authorGains: t.authorGains,
  }

  // Evidence cards are pasted text too; source, date, figures and conflicts are detected.
  const pasted = (id, author, side, text, extra = {}) => {
    const d = autodetect(text)
    return card({ id, author, side, text, url: d.url, sourceType: d.sourceType || 'groupchat',
      recent: d.recent || 'unknown', secondSource: d.secondSource, authorGains: d.authorGains, ...extra })
  }
  s.evidence = [
    card(proposalCard(s.proposal)),
    pasted('demo-for-1', 'Ana', 'for',
      'News article: Voltra signed a supply deal with a carmaker worth €30m over 3 years.'),
    pasted('demo-against-1', 'Cia', 'against',
      'Voltra annual report, Nov 2026: revenue fell 18% to €42m, net loss €15m, debt €120m (almost 3x revenue). ' +
      'Also reported by https://www.reuters.com/markets/voltra',
      { checkedBy: 'Ana', checkResult: 'confirmed' }),
  ]

  s.scenarios = {
    pessimistic: { returnPct: -70, prob: 30 },
    realistic: { returnPct: -10, prob: 40 },
    optimistic: { returnPct: 80, prob: 30 },
    cantEstimate: false,
    confirmed: true,
  }

  s.biasAnswers = {
    Ana: { q1: true, q2: true, q3: false, q4: false, q5: false },
    Ben: { q1: true, q2: true, q3: false, q4: true, q5: false },
    Cia: { q1: false, q2: false, q3: true, q4: false, q5: true },
  }

  // Gut check before any evidence: everyone wants in at about 85%. "You" is asked on the gut check screen.
  s.gutVotes = [
    { member: 'Ana', choice: 'invest', confidence: 85 },
    { member: 'Ben', choice: 'invest', confidence: 90 },
    { member: 'Cia', choice: 'invest', confidence: 80 },
  ]

  // Final secret vote after the evidence: only Ben still invests. "You" votes on the real secret-vote screen.
  s.votes = [
    { member: 'Ana', choice: 'research', confidence: 65 },
    { member: 'Ben', choice: 'invest', confidence: 75 },
    { member: 'Cia', choice: 'dont', confidence: 80 },
  ]
  return s
}
