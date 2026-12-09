// Pure logic for stats, bias detection and the verdict rules (CLAUDE.md, screens 4 and 6).
import { detectHype, detectSource, SOURCE_TYPES } from './evidenceScore.js'

// Signed number with a real minus sign, e.g. −1.
export const signed = (n) => (n < 0 ? `−${-n}` : `${n}`)
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const avg = (xs) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0)

export function evidenceStats(evidence) {
  const forCards = evidence.filter((e) => e.side === 'for')
  const againstCards = evidence.filter((e) => e.side === 'against')
  return {
    nFor: forCards.length,
    nAgainst: againstCards.length,
    avgFor: avg(forCards.map((e) => e.score.score)),
    avgAgainst: avg(againstCards.map((e) => e.score.score)),
  }
}

export function riskStats(session) {
  const { scenarios, proposal } = session
  const amount = Number(proposal.amount) || 0
  const keys = ['pessimistic', 'realistic', 'optimistic']
  const probSum = keys.reduce((s, k) => s + Number(scenarios[k].prob), 0)
  const expectedPct = keys.reduce((s, k) => s + (scenarios[k].prob / 100) * scenarios[k].returnPct, 0)
  const worstPct = scenarios.pessimistic.returnPct
  return {
    amount,
    probSum,
    expectedPct: Math.round(expectedPct * 10) / 10,
    expectedEur: Math.round((amount * expectedPct) / 100),
    worstEur: Math.round((amount * worstPct) / 100), // negative = loss
    worstLoss: Math.max(0, Math.round((-amount * worstPct) / 100)),
    cantEstimate: scenarios.cantEstimate,
    confirmed: !!scenarios.confirmed,
  }
}

export function voteStats(session) {
  const { votes } = session
  const counts = { invest: 0, dont: 0, research: 0 }
  votes.forEach((v) => counts[v.choice]++)
  const n = votes.length
  const avgConfidence = avg(votes.map((v) => Number(v.confidence)))
  const unanimous = n > 1 && Object.values(counts).some((c) => c === n)
  const maxCount = Math.max(counts.invest, counts.dont, counts.research)
  const atTop = Object.keys(counts).filter((k) => counts[k] === maxCount)
  return {
    n,
    counts,
    avgConfidence,
    unanimous,
    // "Most votes" only when one option is strictly ahead; a tie at the top is a split vote.
    researchMost: counts.research > 0 && atTop.length === 1 && atTop[0] === 'research',
    split: n > 0 && maxCount <= n / 2, // no option has a majority
    researchTiedTop: counts.research > 0 && atTop.length > 1 && atTop.includes('research'),
    summary: `${counts.invest} invest, ${counts.dont} don't, ${counts.research} research more`,
    groupthink: unanimous && avgConfidence >= 80,
  }
}

// Questionnaire counts use only the members who answered, so "X of Y" and "majority" mean the same thing.
const answeredMembers = (session, q) =>
  session.group.members.filter((m) => typeof session.biasAnswers[m]?.[q] === 'boolean')

// Members who answered "no" to a question (used for the reversed questions 3 and 5).
function answeredNo(session, q) {
  const answered = answeredMembers(session, q)
  const no = answered.filter((m) => session.biasAnswers[m][q] === false).length
  return { no, answered: answered.length, majority: answered.length > 0 && no > answered.length / 2 }
}

function majorityYes(session, q) {
  const answered = answeredMembers(session, q)
  const yes = answered.filter((m) => session.biasAnswers[m][q] === true).length
  return { yes, total: answered.length, majority: answered.length > 0 && yes > answered.length / 2 }
}

export function proposalHype(proposal) {
  return detectHype(`${proposal.hypothesis} ${proposal.reason} ${proposal.wrongIf}`)
}

function isSocialSource(proposal) {
  if (proposal.sourceUrl) return detectSource(proposal.sourceUrl).tier <= 1
  return ['tiktok', 'groupchat'].includes(proposal.sourceType)
}

// Returns [{ key, name, explanation, detected, reason }]
export function detectBiases(session) {
  const ev = evidenceStats(session.evidence)
  const q1 = majorityYes(session, 'q1')
  const q2 = majorityYes(session, 'q2')
  const q4 = majorityYes(session, 'q4')
  const q3 = answeredNo(session, 'q3')
  const q5 = answeredNo(session, 'q5')
  const hype = [
    ...proposalHype(session.proposal),
    ...session.evidence.filter((e) => e.side === 'for').flatMap((e) => e.score.hypeFlags),
  ]

  // Overconfidence uses confidence from BEFORE the evidence (gut check), not the step 5 vote, which comes later.
  const gut = session.gutVotes || []
  const gutConf = gut.length ? avg(gut.map((g) => Number(g.confidence))) : null
  const proposerGut = gut.find((g) => g.member === session.proposal.proposer)
  const confident = (gutConf !== null && gutConf >= 70) || q4.majority
  const overconfidence = confident && ev.avgFor < 50

  // Confirmation bias: mainly "had not looked for reasons it could fail" (Q3, reversed) and the For/Against balance.
  const lopsided = ev.nFor > 0 && ev.nFor >= 2 * ev.nAgainst
  const tokenAgainst = ev.nAgainst > 0 && ev.avgAgainst < 25
  const confirmation = q3.majority || lopsided || tokenAgainst
  const social = isSocialSource(session.proposal)
  const herding = social || q1.majority || q5.majority
  const fomoHype = hype.some((h) => /Time pressure|huge returns/.test(h))
  const fomo = fomoHype || q2.majority

  const srcLabel = session.proposal.sourceUrl
    ? detectSource(session.proposal.sourceUrl).label
    : SOURCE_TYPES[session.proposal.sourceType]?.label || 'unknown'

  return [
    {
      key: 'overconfidence',
      name: 'Overconfidence',
      explanation: 'Being more sure than your evidence allows: high confidence before checking, weak evidence after.',
      detected: overconfidence,
      reason: (() => {
        const conf = gutConf !== null
          ? `Before any evidence the group was on average ${gutConf}% sure` +
            (proposerGut ? ` (${session.proposal.proposer}, who proposed it: ${proposerGut.confidence}%)` : '')
          : 'No gut check was recorded'
        const q4txt = q4.yes ? `; ${q4.yes} of ${q4.total} said they are over 80% sure` : ''
        if (overconfidence) return `${conf}${q4txt}, but the average "For" evidence score is only ${ev.avgFor}/100.`
        if (!confident) return `${conf}${q4txt}: below the 70% line, so confidence matched the evidence.`
        return `${conf}${q4txt}, and the average "For" evidence score is ${ev.avgFor}/100, so the confidence was backed by evidence.`
      })(),
    },
    {
      key: 'confirmation',
      name: 'Confirmation bias',
      explanation: 'Looking for reasons you are right and ignoring reasons you could be wrong.',
      detected: confirmation,
      reason: (() => {
        const looked = q3.answered ? `${q3.no} of ${q3.answered} had not looked for reasons it could fail before today` : null
        const balance = `${plural(ev.nFor, '"For" card')} vs ${plural(ev.nAgainst, '"Against" card')}`
        if (confirmation) {
          const why = []
          if (q3.majority) why.push(looked)
          if (lopsided) why.push(`${balance}: at least twice as many reasons for as against`)
          if (tokenAgainst) why.push(`the Against cards average only ${ev.avgAgainst}/100, so the counter-arguments were weak`)
          return `${why.join('; ')}.`.replace(/^./, (c) => c.toUpperCase())
        }
        const lookedOk = !q3.answered ? null
          : q3.no === 0 ? 'Everyone who answered had looked for reasons it could fail' : `Only ${looked}`
        return [lookedOk, `${balance}: the other side was looked at`]
          .filter(Boolean).join('; ') + '.'
      })(),
    },
    {
      key: 'herding',
      name: 'Herding / hype',
      explanation: 'Doing something because others are doing it.',
      detected: herding,
      reason: `Proposal source: ${srcLabel}` +
        (q1.yes ? `; ${q1.yes} of ${q1.total} first heard about it on social media or in a group chat` : '') +
        (q5.no ? `; ${q5.no} of ${q5.answered} would not invest if nobody else did` : '') + '.',
    },
    {
      key: 'fomo',
      name: 'FOMO',
      explanation: 'Fear of missing out pushes you to act fast instead of checking.',
      detected: fomo,
      reason: (fomoHype ? `Hype language found: ${[...new Set(hype)].join(', ')}` : 'No time-pressure or "100x" language found') +
        (q2.yes ? `; ${q2.yes} of ${q2.total} would feel bad missing out` : '') + '.',
    },
  ]
}

// Verdict rules — first match wins; all reasons that apply are listed.
export function computeVerdict(session) {
  const ev = evidenceStats(session.evidence)
  const risk = riskStats(session)
  const votes = voteStats(session)
  const biases = detectBiases(session).filter((b) => b.detected)

  const research = []
  if (!risk.confirmed) research.push('The group has not completed the risk simulator (step 3) yet.')
  if (ev.avgFor < 50) research.push(`Average "For" evidence score is ${ev.avgFor}/100 (below 50).`)
  if (risk.cantEstimate) research.push(`The group couldn't estimate the probabilities: this is uncertainty, not risk.`)
  if (votes.researchMost) research.push(`"Research more" got the most votes (${votes.counts.research} of ${votes.n}).`)
  else if (votes.split && votes.researchTiedTop) research.push(`Votes were split (${votes.summary}): no majority.`)

  const dont = []
  if (risk.confirmed && !risk.cantEstimate && risk.expectedPct <= 0) dont.push(`Expected return is ${signed(risk.expectedPct)}% (zero or negative).`)
  if (votes.counts.invest < votes.n / 2) dont.push(`Only ${votes.counts.invest} of ${votes.n} voted Invest (fewer than half).`)

  const smaller = []
  if (biases.length >= 2) smaller.push(`${biases.length} biases detected: ${biases.map((b) => b.name).join(', ')}.`)
  if (risk.confirmed && risk.worstLoss > 0.3 * risk.amount) smaller.push(`Worst case you could lose €${risk.worstLoss}, more than 30% of €${risk.amount}.`)

  let result, title
  if (research.length) [result, title] = ['research', 'Research more']
  else if (dont.length) [result, title] = ['dont', "Don't invest"]
  else if (smaller.length) [result, title] = ['smaller', `Invest a smaller amount (€${Math.round(risk.amount / 2)})`]
  else [result, title] = ['go', 'Go ahead']

  return {
    result,
    title,
    reasons: [...research, ...dont, ...smaller],
    groupthink: votes.groupthink,
    biases: biases.map((b) => b.name),
  }
}

// "Gut vs evidence": first instinct (gut check before step 1) compared with the final secret vote.
export function gutStats(session) {
  const gut = session.gutVotes || []
  const votes = session.votes || []
  const members = session.group.members
  const complete = gut.length === members.length && votes.length === members.length
  const finalOf = (m) => votes.find((v) => v.member === m)
  const changed = gut.filter((g) => {
    const f = finalOf(g.member)
    return f && (g.choice === 'invest') !== (f.choice === 'invest')
  }).length
  return {
    complete,
    n: members.length,
    gutInvest: gut.filter((g) => g.choice === 'invest').length,
    finalInvest: votes.filter((v) => v.choice === 'invest').length,
    changed,
    gutConfidence: avg(gut.map((g) => Number(g.confidence))),
    finalConfidence: avg(votes.map((v) => Number(v.confidence))),
  }
}

export function gutSentence(g) {
  if (g.changed === 0) return `The evidence changed none of ${g.n} minds. Either the gut was right, or the evidence was not looked at closely.`
  return `The evidence changed ${g.changed} of ${g.n} minds.`
}
