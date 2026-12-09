import { StepHeader } from '../components/Layout'
import { MonoNums } from '../components/ui'
import { detectBiases, evidenceStats, gutSentence, gutStats, riskStats, signed, voteStats } from '../lib/verdict'

// Average points per CRAAP criterion across all evidence cards in the file.
function craapAverages(evidence) {
  const groups = ['Currency', 'Authority', 'Accuracy', 'Purpose']
  return groups.map((g) => {
    const per = evidence.map((c) =>
      c.score.breakdown.filter((b) => b.criterion.startsWith(g))
        .reduce((t, b) => ({ points: t.points + b.points, max: t.max + b.max }), { points: 0, max: 0 }))
    const max = per[0]?.max || 0
    const avg = per.length ? Math.round(per.reduce((t, p) => t + p.points, 0) / per.length) : 0
    return { name: g, avg, max }
  })
}

function sessionNumbers(session) {
  const ev = evidenceStats(session.evidence)
  const risk = riskStats(session)
  const votes = voteStats(session)
  const biases = detectBiases(session).filter((b) => b.detected)
  const craap = craapAverages(session.evidence)
  const p = session.proposal
  const g = gutStats(session)
  const gutLines = g.complete
    ? [`Gut vs evidence: ${g.gutInvest} of ${g.n} wanted to invest before any evidence (average ${g.gutConfidence}% sure); after it, ${g.finalInvest} of ${g.n} (${g.finalConfidence}%). ${gutSentence(g)}`]
    : []
  return {
    risk: !risk.confirmed ? ['The risk simulator was not completed.']
      : risk.cantEstimate ? ['You ticked "We can\'t estimate these probabilities".', 'So the verdict treats this as uncertainty and says research more.']
      : [`Expected return ${signed(risk.expectedPct)}%, about ${risk.expectedEur < 0 ? '−' : ''}€${Math.abs(risk.expectedEur)}.`, `Worst case: lose €${risk.worstLoss} of €${risk.amount}.`],
    biases: [...(biases.length
      ? [`${biases.length} of 4 detected: ${biases.map((b) => b.name).join(', ')}.`,
        biases.length >= 2 ? 'Two or more biases means the verdict can be at most "invest a smaller amount".' : 'One bias alone does not change the verdict.']
      : ['None of the 4 biases detected.']), ...gutLines],
    group: votes.n
      ? [`Votes: ${votes.counts.invest} invest, ${votes.counts.dont} don't invest, ${votes.counts.research} research more.`,
        `Average confidence ${votes.avgConfidence}%. ${votes.groupthink ? 'Unanimous and very sure: groupthink warning shown.' : votes.unanimous ? 'Unanimous, but confidence under 80%: no warning.' : 'Not unanimous: no groupthink warning.'}`]
      : ['No votes yet.'],
    hypothesis: [
      `"I'm wrong if" ${p.wrongIf.trim() ? `filled in: "${p.wrongIf.trim()}".` : 'left empty, so the pitch could not be tested.'}`,
      `Evidence for: average ${ev.avgFor}/100 from ${ev.nFor} card${ev.nFor === 1 ? '' : 's'}. Against: ${ev.avgAgainst}/100 from ${ev.nAgainst}.`,
    ],
    craap: session.evidence.length
      ? craap.map((c) => `${c.name}: average ${c.avg} of ${c.max} points.`)
      : ['No evidence cards yet.'],
  }
}

const THEORIES = [
  {
    key: 'hypothesis',
    name: 'Hypotheses and evidence',
    idea: 'An investment idea is a hypothesis: it says why it should work and what would prove it wrong, and is then tested against evidence from both sides.',
    where: 'Step 1 asks for "It will go up because" and "I\'m wrong if". Step 2 scores every piece of evidence. A saved decision gets a review date 3 months later.',
  },
  {
    key: 'craap',
    name: 'CRAAP test',
    idea: 'Five questions to judge a source before trusting it: Currency, Relevance, Authority, Accuracy and Purpose.',
    where: 'Step 2, under "How this score was built" on every card. Relevance is judged by the group when a card is filed as for or against.',
  },
  {
    key: 'risk',
    name: 'Risk versus uncertainty',
    idea: 'Under risk you can list the outcomes and put probabilities on them. Under uncertainty you cannot, so a neat calculation gives false comfort.',
    where: 'Step 3, the risk simulator and the "We can\'t estimate" box. The verdict\'s risk section.',
  },
  {
    key: 'biases',
    name: 'Overconfidence, herding, confirmation bias, FOMO',
    idea: 'Predictable thinking errors that push people toward hype: feeling too sure, copying others, only looking for support, and fear of missing out.',
    where: 'Step 4, detected from your own data and the questionnaire. Step 2 blocks you until someone argues against. The verdict counts them. The gut check before step 1 records the herd instinct and first confidence; "Gut vs evidence" on the verdict shows how much the evidence moved it.',
  },
  {
    key: 'group',
    name: 'Group decisions and groupthink',
    idea: 'Groups decide better when members judge alone first. Discussing first makes people follow the loudest or most confident voice.',
    where: 'Step 5, the secret pass-the-phone vote. Step 6, the groupthink warning when everyone agrees and is very sure.',
  },
]

export function Why({ session, onBack }) {
  const numbers = session?.proposal?.asset ? sessionNumbers(session) : null
  return (
    <div className="anim-enter space-y-6">
      <StepHeader title="Why this works" onBack={onBack}
        lead="Five ideas from behavioural finance and research methods, where each one acts in the app, and what it showed in this file." />
      {THEORIES.map((t, i) => (
        <article key={t.key} className="rounded-md border border-line bg-card p-4">
          <p className="font-mono text-xs text-muted">THEORY {i + 1}</p>
          <h2 className="mt-1 text-xl font-semibold">{t.name}</h2>
          <p className="mt-2">{t.idea}</p>
          <p className="mt-4 text-sm font-medium">Where it acts in the app</p>
          <p className="text-sm text-muted">{t.where}</p>
          <div className="mt-4 border-t border-line pt-3">
            <p className="text-sm font-medium">In this file{numbers ? `: ${session.proposal.asset}` : ''}</p>
            {numbers ? (
              <ul className="mt-1 space-y-1 text-sm">
                {numbers[t.key].map((line) => <li key={line}><MonoNums>{line}</MonoNums></li>)}
              </ul>
            ) : (
              <p className="text-sm text-muted">Start a decision or try the demo to see your own numbers here.</p>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
