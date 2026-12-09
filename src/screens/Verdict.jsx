import { useState } from 'react'
import { Button, Card } from '../components/ui'
import { computeVerdict, evidenceStats, riskStats, voteStats } from '../lib/verdict'
import { HISTORY_KEY, loadHistory } from '../lib/session'

const STYLE = {
  research: 'from-amber-500 to-orange-500',
  dont: 'from-red-600 to-rose-600',
  smaller: 'from-sky-600 to-indigo-600',
  go: 'from-green-600 to-emerald-600',
}

export function Verdict({ session, onWhy, onNew }) {
  const [saved, setSaved] = useState(false)
  const verdict = computeVerdict(session)
  const ev = evidenceStats(session.evidence)
  const risk = riskStats(session)
  const votes = voteStats(session)

  const save = () => {
    const review = new Date()
    review.setMonth(review.getMonth() + 3)
    const entry = { ...session, verdict: { result: verdict.result, title: verdict.title, reasons: verdict.reasons },
      id: crypto.randomUUID(), reviewDate: review.toISOString(), outcome: null }
    localStorage.setItem(HISTORY_KEY, JSON.stringify([entry, ...loadHistory()]))
    setSaved(true)
  }

  const bars = [
    { key: 'invest', label: 'Invest', color: 'bg-green-500' },
    { key: 'dont', label: "Don't", color: 'bg-red-500' },
    { key: 'research', label: 'Research', color: 'bg-amber-500' },
  ]

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">⚖️ Final verdict — {session.proposal.asset}</h2>

      <Card className="space-y-2">
        <p className="text-sm font-semibold text-slate-500">1 · VOTE RESULT</p>
        {bars.map((b) => (
          <div key={b.key} className="flex items-center gap-2 text-sm">
            <span className="w-20">{b.label}</span>
            <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div className={`h-full ${b.color}`} style={{ width: `${votes.n ? (votes.counts[b.key] / votes.n) * 100 : 0}%` }} />
            </div>
            <span className="w-6 text-right font-mono">{votes.counts[b.key]}</span>
          </div>
        ))}
        <p className="text-xs text-slate-500">Average confidence {votes.avgConfidence}%</p>
      </Card>

      <Card className="space-y-1">
        <p className="text-sm font-semibold text-slate-500">2 · EVIDENCE QUALITY</p>
        <p>For: <b>{ev.avgFor}/100</b> ({ev.nFor} cards) · Against: <b>{ev.avgAgainst}/100</b> ({ev.nAgainst} cards)</p>
      </Card>

      <Card className="space-y-1">
        <p className="text-sm font-semibold text-slate-500">3 · RISK</p>
        {!risk.confirmed ? (
          <p className="text-slate-600">Risk simulator not completed.</p>
        ) : risk.cantEstimate ? (
          <p><b>Uncertainty</b>: the group couldn't put numbers on the outcomes.</p>
        ) : (
          <>
            <p>Expected return: <b>{risk.expectedPct}%</b> (≈ €{risk.expectedEur})</p>
            <p className="font-semibold text-red-600">Worst case: you could lose €{risk.worstLoss}</p>
          </>
        )}
      </Card>

      <Card className="space-y-2">
        <p className="text-sm font-semibold text-slate-500">4 · BIASES DETECTED</p>
        {verdict.biases.length ? (
          <div className="flex flex-wrap gap-1">
            {verdict.biases.map((b) => (
              <span key={b} className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">{b}</span>
            ))}
          </div>
        ) : <p className="text-slate-600">None detected.</p>}
      </Card>

      <Card className={`space-y-2 bg-gradient-to-br text-white ${STYLE[verdict.result]}`}>
        <p className="text-sm font-semibold opacity-80">VERDICT</p>
        <p className="text-2xl font-extrabold">{verdict.title}</p>
        {verdict.reasons.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {verdict.reasons.map((r) => <li key={r}>{r}</li>)}
          </ul>
        ) : <p className="text-sm">Good evidence, positive expected return, majority vote and manageable risk.</p>}
      </Card>

      {verdict.groupthink && (
        <p className="rounded-xl bg-amber-100 p-3 text-sm text-amber-900">
          ⚠️ <b>Groupthink warning:</b> everyone voted the same way and average confidence is {votes.avgConfidence}%.
          When a group agrees this easily, ask: who has argued the other side?
        </p>
      )}

      <Button onClick={save} disabled={saved}>{saved ? '✔ Saved — review in 3 months' : '💾 Save decision'}</Button>
      <Button variant="secondary" onClick={onWhy}>🧠 Why this works</Button>
      <Button variant="ghost" onClick={onNew}>➕ New decision</Button>
    </div>
  )
}
