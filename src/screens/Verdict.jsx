import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Euro, MonoNums, Notice, Stamp } from '../components/ui'
import { computeVerdict, evidenceStats, gutSentence, gutStats, riskStats, signed, voteStats } from '../lib/verdict'
import { loadHistory, saveHistory } from '../lib/session'

// Before → after bar pair; values are shown in words and mono numbers, not by color alone.
function BeforeAfter({ label, before, after, max, format }) {
  // Bars grow from left to right; the final bar starts 100ms after the gut bar.
  const bar = (v, cls, delay) => (
    <div className="h-2 flex-1 bg-line">
      <div className={`anim-grow h-full ${cls}`} style={{ width: `${max ? (v / max) * 100 : 0}%`, animationDelay: `${delay}ms` }} />
    </div>
  )
  return (
    <div className="space-y-1.5">
      <p className="flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono">{format(before)} → {format(after)}</span>
      </p>
      <div className="flex items-center gap-3 text-sm"><span className="w-12 shrink-0 text-muted">Gut</span>{bar(before, 'bg-muted', 200)}</div>
      <div className="flex items-center gap-3 text-sm"><span className="w-12 shrink-0 text-muted">Final</span>{bar(after, 'bg-accent', 300)}</div>
    </div>
  )
}

function GutVsEvidence({ session }) {
  const g = gutStats(session)
  if (!g.complete) return null
  return (
    <section className="space-y-4 rounded-md border border-line bg-card p-4">
      <h2 className="text-xl font-semibold">Gut vs evidence</h2>
      <p className="font-serif text-lg">{gutSentence(g)}</p>
      <BeforeAfter label="Wanted to invest" before={g.gutInvest} after={g.finalInvest} max={g.n}
        format={(v) => `${v} of ${g.n}`} />
      <BeforeAfter label="Average confidence" before={g.gutConfidence} after={g.finalConfidence} max={100}
        format={(v) => `${v}%`} />
      <p className="text-sm text-muted">
        Changed their mind: <span className="font-mono text-ink">{g.changed} of {g.n}</span>. Gut is the secret first
        instinct from before step 1; final is the secret vote in step 5.
      </p>
    </section>
  )
}

function Section({ n, title, children }) {
  return (
    <section className="border-t border-line pt-4">
      <h2 className="mb-3 text-xl font-semibold"><span className="mr-2 font-mono text-sm font-normal text-muted">{n}</span>{title}</h2>
      {children}
    </section>
  )
}

export function Verdict({ session, update, onWhy, onNew, onBack, onHistory }) {
  const saved = !!session.savedId
  const verdict = computeVerdict(session)
  const ev = evidenceStats(session.evidence)
  const risk = riskStats(session)
  const votes = voteStats(session)
  const today = new Date().toISOString().slice(0, 10)

  const save = () => {
    const review = new Date()
    review.setMonth(review.getMonth() + 3)
    const id = crypto.randomUUID()
    const entry = { ...session, verdict: { result: verdict.result, title: verdict.title, reasons: verdict.reasons },
      id, savedAt: new Date().toISOString(), reviewDate: review.toISOString(), outcome: null }
    saveHistory([entry, ...loadHistory()])
    update({ savedId: id }) // remembered on the session, so the same decision is never saved twice
  }

  const rows = [
    { key: 'invest', label: 'Invest' },
    { key: 'dont', label: "Don't invest" },
    { key: 'research', label: 'Research more' },
  ]

  return (
    <div className="anim-enter space-y-6">
      <StepHeader step={6} title={`Verdict: ${session.proposal.asset}`} onBack={onBack}
        lead={`${session.group.name}, €${risk.amount} proposed by ${session.proposal.proposer}.`} />

      <section className="rounded-md border border-line bg-card p-5">
        <p className="font-mono text-xs text-muted">CASE CLOSED · {today}</p>
        <Stamp result={verdict.result} />
        {verdict.result === 'smaller' && (
          <p className="mb-3 text-center">Suggested amount: <Euro value={Math.round(risk.amount / 2)} /> instead of <Euro value={risk.amount} />.</p>
        )}
        <p className="mb-2 font-medium">Reasons</p>
        {verdict.reasons.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {verdict.reasons.map((r) => <li key={r}><MonoNums>{r}</MonoNums></li>)}
          </ul>
        ) : <p className="text-sm">Good evidence, positive expected return, a majority for investing and a worst case the group can carry.</p>}
      </section>

      {verdict.groupthink && (
        <Notice tone="caution" title="Groupthink warning">
          Everyone voted the same way with an average confidence of <span className="font-mono">{votes.avgConfidence}%</span>.
          When a group agrees this easily, ask who argued the other side.
        </Notice>
      )}

      <GutVsEvidence session={session} />

      <Section n="1" title="Vote">
        <div className="space-y-2">
          {rows.map((r) => (
            <div key={r.key} className="flex items-center gap-3 text-sm">
              <span className="w-28 shrink-0">{r.label}</span>
              <div className="h-2 flex-1 bg-line">
                <div className="h-full bg-accent" style={{ width: `${votes.n ? (votes.counts[r.key] / votes.n) * 100 : 0}%` }} />
              </div>
              <span className="w-6 text-right font-mono">{votes.counts[r.key]}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">Average confidence <span className="font-mono">{votes.avgConfidence}%</span></p>
      </Section>

      <Section n="2" title="Evidence quality">
        <dl className="grid grid-cols-2 gap-3">
          <div><dt className="text-sm text-muted">For, average</dt><dd className="font-mono text-2xl">{ev.avgFor}<span className="text-sm text-muted">/100 · {ev.nFor} {ev.nFor === 1 ? 'card' : 'cards'}</span></dd></div>
          <div><dt className="text-sm text-muted">Against, average</dt><dd className="font-mono text-2xl">{ev.avgAgainst}<span className="text-sm text-muted">/100 · {ev.nAgainst} {ev.nAgainst === 1 ? 'card' : 'cards'}</span></dd></div>
        </dl>
      </Section>

      <Section n="3" title="Risk">
        {!risk.confirmed ? (
          <p className="text-muted">Risk simulator not completed.</p>
        ) : risk.cantEstimate ? (
          <p><b>Uncertainty.</b> The group could not put numbers on the outcomes.</p>
        ) : (
          <div className="space-y-1">
            <p>Expected return <span className="font-mono">{signed(risk.expectedPct)}%</span>, about <Euro value={risk.expectedEur} signed />.</p>
            <p className="font-medium text-hype">Worst case: you could lose <Euro value={risk.worstLoss} />.</p>
          </div>
        )}
      </Section>

      <Section n="4" title="Biases detected">
        {verdict.biases.length ? (
          <div className="flex flex-wrap gap-1.5">
            {verdict.biases.map((b) => (
              <span key={b} className="rounded-sm border border-hype px-2 py-1 text-sm text-hype">{b}</span>
            ))}
          </div>
        ) : <p className="text-muted">None detected.</p>}
      </Section>

      <div className="space-y-3">
        <Button variant="secondary" onClick={onWhy}>Why this works</Button>
        <Button variant="secondary" onClick={onNew}>New decision</Button>
      </div>

      <BottomBar>
        {saved
          ? <Button onClick={onHistory}>Saved. Open decision history</Button>
          : <Button onClick={save}>Save decision</Button>}
      </BottomBar>
    </div>
  )
}
