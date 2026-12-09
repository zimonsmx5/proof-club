// "Try demo": a complete fictional 3-member session, so the whole flow can be seen in about a minute.
// Voltra Battery is a made-up company. All numbers are invented for the demo.
import { newSession } from './session.js'
import { detectNumbers } from './evidenceScore.js'
import { proposalCard, scoreCard } from './cards.js'

const card = (c) => ({ ...c, hasNumbers: detectNumbers(c.text), score: scoreCard(c) })

export function demoSession() {
  const s = newSession('Demo investment club', ['Ana', 'Ben', 'Cia'])
  s.demo = true

  s.proposal = {
    proposer: 'Ben',
    asset: 'Voltra Battery (fictional)',
    assetType: 'stock',
    amount: 300,
    hypothesis: 'Voltra is the next 100x battery stock, everyone on my feed is buying it',
    wrongIf: '',
    reason: 'The video says the price will double, so get in before Friday',
    sourceUrl: 'https://www.tiktok.com/@demo.finfluencer/video/1',
    sourceType: 'tiktok',
    recent: 'yes',
    secondSource: 'no',
    authorGains: 'unknown',
  }

  s.evidence = [
    card(proposalCard(s.proposal)),
    card({
      id: 'demo-for-1', author: 'Ana', side: 'for',
      text: 'News article: Voltra signed a supply deal with a carmaker worth €30m over 3 years.',
      url: '', sourceType: 'news', recent: 'yes', secondSource: 'unknown', authorGains: 'no',
    }),
    card({
      id: 'demo-against-1', author: 'Cia', side: 'against',
      text: 'Annual report: revenue fell 18% to €42m last year and the company lost €15m. Debt is €120m, almost 3x revenue.',
      url: '', sourceType: 'company', recent: 'yes', secondSource: 'yes', authorGains: 'no',
      checkedBy: 'Ana', checkResult: 'confirmed',
    }),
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

  s.votes = [
    { member: 'Ana', choice: 'invest', confidence: 70 },
    { member: 'Ben', choice: 'invest', confidence: 95 },
    { member: 'Cia', choice: 'research', confidence: 75 },
  ]
  return s
}
