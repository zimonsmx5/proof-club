import { gradeFor, scoreEvidence } from './evidenceScore.js'

// Scores a card and rescales it to 0–100 using only the criteria this kind of card can earn.
// Normal evidence has no "I'm wrong if" or "risk" field (max 80); the pitch has no "risk" field (max 90).
export function scoreCard(c) {
  const isPitch = c.id === 'proposal'
  const raw = scoreEvidence({
    url: c.url,
    sourceType: c.sourceType,
    argument: c.text,
    wrongIf: isPitch ? c.wrongIf : '',
    recent: c.recent === 'yes',
    secondSource: c.secondSource === 'yes',
    authorGains: c.authorGains || 'unknown',
  })
  const notApplicable = (b) =>
    b.criterion.startsWith('Risk:') || (!isPitch && b.criterion.startsWith('Hypothesis:'))
  const breakdown = raw.breakdown.filter((b) => !notApplicable(b))
  const rawPoints = breakdown.reduce((s, b) => s + b.points, 0)
  const maxPoints = breakdown.reduce((s, b) => s + b.max, 0)
  const score = Math.max(0, Math.min(100, Math.round((rawPoints / maxPoints) * 100)))
  return { ...raw, score, ...gradeFor(score), breakdown, rawPoints: Math.max(0, rawPoints), maxPoints }
}

// The pitch itself becomes the first "For" evidence card.
export function proposalCard(p) {
  return {
    id: 'proposal', author: p.proposer, side: 'for',
    text: p.tip?.trim() || [p.hypothesis, p.reason].filter(Boolean).join(' — '),
    wrongIf: p.wrongIf, url: p.sourceUrl, sourceType: p.sourceType,
    recent: p.recent || 'unknown', secondSource: p.secondSource || 'unknown', authorGains: p.authorGains || 'unknown',
  }
}

export function scoreProposal(p) {
  return scoreCard(proposalCard(p))
}
