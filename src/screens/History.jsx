import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card, MonoNums, Stamp } from '../components/ui'
import { loadHistory, saveHistory } from '../lib/session'
import { processQuality, QUADRANTS } from '../lib/history'
import { gutSentence, gutStats } from '../lib/verdict'

const day = (iso) => iso?.slice(0, 10)
const isDue = (d) => !d.outcome && new Date(d.reviewDate) <= new Date()

function Matrix({ processGood, outcome }) {
  const active = outcome ? `${processGood ? 'good' : 'bad'}-${outcome}` : null
  const cell = (key) => {
    const q = QUADRANTS[key]
    const on = key === active
    return (
      <div key={key} className={`min-h-28 p-3 ${on ? 'bg-accent text-white' : 'bg-card'}`}>
        <p className="font-serif text-base font-semibold">{q.title}</p>
        {on && <p className="mt-1 font-mono text-[11px] tracking-wide">THIS DECISION</p>}
      </div>
    )
  }
  return (
    <div>
      <div className="grid grid-cols-[1.75rem_1fr_1fr] text-sm">
        <span />
        <span className="px-3 pb-1 text-muted">Hypothesis held</span>
        <span className="px-3 pb-1 text-muted">Hypothesis failed</span>
      </div>
      <div className="grid grid-cols-[1.75rem_1fr_1fr] items-stretch">
        <span className="flex items-center justify-center text-sm text-muted [writing-mode:vertical-rl] rotate-180">Good process</span>
        <div className="col-span-2 grid grid-cols-2 gap-px border border-line bg-line">{cell('good-held')}{cell('good-failed')}</div>
        <span className="flex items-center justify-center text-sm text-muted [writing-mode:vertical-rl] rotate-180">Weak process</span>
        <div className="col-span-2 grid grid-cols-2 gap-px border border-t-0 border-line bg-line">{cell('bad-held')}{cell('bad-failed')}</div>
      </div>
      {active && <p className="mt-3"><MonoNums>{QUADRANTS[active].text}</MonoNums></p>}
      <p className="mt-3 text-sm text-muted">
        A good decision can still have a bad outcome. Judge the process, because the outcome also contains luck.
      </p>
    </div>
  )
}

function Detail({ entry, onChange, onDelete, onBack }) {
  const q = processQuality(entry)
  const p = entry.proposal
  const mark = (outcome) => onChange({ ...entry, outcome, outcomeAt: new Date().toISOString() })

  return (
    <div className="anim-enter space-y-6">
      <StepHeader title={p.asset} onBack={onBack}
        lead={`${entry.group.name}, €${p.amount} proposed by ${p.proposer}. Saved ${day(entry.savedAt || entry.createdAt)}.`} />

      <Card className="space-y-3">
        <Stamp result={entry.verdict.result} />
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {entry.verdict.reasons.map((r) => <li key={r}><MonoNums>{r}</MonoNums></li>)}
        </ul>
      </Card>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">The hypothesis</h2>
        <p>It will go up because {p.hypothesis}</p>
        <p className="text-sm text-muted">
          {p.wrongIf?.trim() ? <>Wrong if: {p.wrongIf}</> : 'No "I\'m wrong if" was written down, so this is hard to test.'}
        </p>
        {gutStats(entry).complete && (() => {
          const g = gutStats(entry)
          return (
            <p className="text-sm">
              Gut vs evidence: <span className="font-mono">{g.gutInvest} of {g.n}</span> wanted to invest at first,{' '}
              <span className="font-mono">{g.finalInvest} of {g.n}</span> in the final vote. {gutSentence(g)}
            </p>
          )
        })()}
        <p className="text-sm">Review date <span className="font-mono">{day(entry.reviewDate)}</span>
          {isDue(entry) && <span className="font-medium text-hype"> · review is due</span>}</p>
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="text-xl font-semibold">What happened?</h2>
        <p className="text-sm text-muted">After the review date, check the hypothesis against what really happened.</p>
        <div role="radiogroup" aria-label="Outcome" className="grid grid-cols-2 gap-2">
          {[['held', 'Hypothesis held'], ['failed', 'Hypothesis failed']].map(([k, label]) => (
            <button key={k} role="radio" aria-checked={entry.outcome === k} onClick={() => mark(k)}
              className={`min-h-12 rounded-md border px-3 font-medium ${entry.outcome === k ? 'border-accent bg-accent text-white' : 'border-line bg-card'}`}>
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Good process vs good outcome</h2>
        </div>
        <Card className="space-y-2">
          <p className="text-sm font-medium">
            Process: {q.good ? 'good' : 'weak'} <span className="font-mono font-normal text-muted">({q.passed} of 5 checks)</span>
          </p>
          <ul className="space-y-1.5 text-sm">
            {q.checks.map((c) => (
              <li key={c.label} className="flex items-start gap-2">
                {c.ok ? <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-good" aria-hidden="true" />
                  : <X size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-hype" aria-hidden="true" />}
                <span>
                  <span className="sr-only">{c.ok ? 'Passed: ' : 'Failed: '}</span>
                  {c.label}{c.detail && <span className="font-mono text-muted"> · {c.detail}</span>}
                  {!c.ok && <span className="text-hype"> (no)</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted">Good process means at least 4 of 5 checks passed. It is about how the file was built, not about the result.</p>
        </Card>
        <Matrix processGood={q.good} outcome={entry.outcome} />
        {!entry.outcome && <p className="text-sm">Mark the outcome above to place this decision in the grid.</p>}
      </section>

      <Button variant="danger" onClick={onDelete}>Delete from history</Button>
    </div>
  )
}

export function History({ onBack, onNew }) {
  const [list, setList] = useState(loadHistory)
  const [openId, setOpenId] = useState(null)
  const open = list.find((d) => d.id === openId)

  const persist = (next) => { setList(next); saveHistory(next) }

  if (open) {
    return (
      <Detail
        entry={open}
        onBack={() => setOpenId(null)}
        onChange={(e) => persist(list.map((d) => (d.id === e.id ? e : d)))}
        onDelete={() => {
          if (!window.confirm(`Delete the decision on ${open.proposal.asset}?`)) return
          persist(list.filter((d) => d.id !== open.id))
          setOpenId(null)
        }}
      />
    )
  }

  return (
    <div className="anim-enter space-y-6">
      <StepHeader title="Decision history" onBack={onBack}
        lead="Saved decisions, stored on this phone only. Come back on the review date and mark what happened." />
      {list.length === 0 ? (
        <p className="border border-dashed border-line p-4 text-muted">
          No saved decisions yet. Finish a decision and tap "Save decision" on the verdict.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line bg-card">
          {list.map((d) => (
            <li key={d.id}>
              <button onClick={() => { setOpenId(d.id); window.scrollTo(0, 0) }} className="block min-h-11 w-full p-4 text-left">
                <div className="flex items-start justify-between gap-3">
                  <span>
                    <span className="block font-serif text-lg font-semibold">{d.proposal.asset}</span>
                    <span className="text-sm text-muted">{d.group.name} · <span className="font-mono">€{d.proposal.amount}</span></span>
                  </span>
                  <Stamp result={d.verdict.result} size="sm" />
                </div>
                <p className="mt-2 text-sm">
                  Review <span className="font-mono">{day(d.reviewDate)}</span>
                  {d.outcome ? <span className="text-muted"> · hypothesis {d.outcome}</span>
                    : isDue(d) ? <span className="font-medium text-hype"> · review is due</span>
                    : <span className="text-muted"> · not reviewed yet</span>}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
      <BottomBar>
        <Button onClick={onNew}>New decision</Button>
      </BottomBar>
    </div>
  )
}
