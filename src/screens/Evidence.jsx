import { useState } from 'react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card, Choice, Field, HypeChips, Label, Notice, Score, Select, TextArea, TextInput } from '../components/ui'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { QuickTaps, SOURCE_OPTIONS } from '../components/QuickTaps'
import { detectNumbers, gradeFor, scoreEvidence } from '../lib/evidenceScore'
import { evidenceStats } from '../lib/verdict'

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

const SIDE = { for: 'For', against: 'Against' }

function EvidenceCard({ card, members, onVerify }) {
  const [open, setOpen] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const others = members.filter((m) => m !== card.author)
  const [verifier, setVerifier] = useState(others[0] || '')
  const canVerify = card.secondSource === 'yes' && !card.checkedBy && others.length > 0

  return (
    <Card className="space-y-3">
      <div className="flex items-baseline justify-between gap-2 border-b border-line pb-2 text-sm">
        <span className="font-medium">{card.author}{card.id === 'proposal' && <span className="text-muted"> · original pitch</span>}</span>
        <span className="font-mono text-xs text-muted">{SIDE[card.side].toUpperCase()}</span>
      </div>
      <p>{card.text}</p>
      {card.url && <p className="truncate font-mono text-xs text-muted">{card.url}</p>}
      <Score {...card.score} size="sm" />
      <HypeChips flags={card.score.hypeFlags} />
      {card.checkedBy && (
        <p className={`text-sm font-medium ${card.checkResult === 'rejected' ? 'text-hype' : 'text-good'}`}>
          Checked by {card.checkedBy}: second source {card.checkResult}.
        </p>
      )}
      <button className="flex min-h-11 items-center gap-1 text-sm font-medium text-accent" onClick={() => setOpen(!open)}
        aria-expanded={open}>
        {open ? <ChevronUp size={16} strokeWidth={1.5} /> : <ChevronDown size={16} strokeWidth={1.5} />}
        How this score was built
      </button>
      {open && (
        <ul className="space-y-2 text-sm">
          {card.score.breakdown.map((b) => (
            <li key={b.criterion} className="flex justify-between gap-3 border-b border-line pb-2">
              <span>
                <span className="font-medium">{b.criterion}</span>
                <span className="block text-muted">{b.why}</span>
              </span>
              <span className={`shrink-0 font-mono ${b.points < 0 ? 'text-hype' : ''}`}>
                {b.points}{b.max ? `/${b.max}` : ''}
              </span>
            </li>
          ))}
          <li className="text-muted">
            Total <span className="font-mono">{card.score.rawPoints}</span> of{' '}
            <span className="font-mono">{card.score.maxPoints}</span> possible points, scaled to{' '}
            <span className="font-mono font-medium text-ink">{card.score.score}/100</span>.
          </li>
        </ul>
      )}
      {canVerify && !verifying && (
        <Button variant="secondary" onClick={() => setVerifying(true)}>Verify the second source</Button>
      )}
      {verifying && (
        <div className="space-y-3 border-t border-line pt-3">
          <p className="text-sm">
            Someone other than {card.author} checks this. Did you find the independent second source?
          </p>
          <Field label="Checked by">
            <Select value={verifier} onChange={(e) => setVerifier(e.target.value)}
              options={others.map((m) => ({ value: m, label: m }))} />
          </Field>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => { onVerify(card.id, verifier, 'confirmed'); setVerifying(false) }}>
              Confirmed
            </Button>
            <Button variant="danger" onClick={() => { onVerify(card.id, verifier, 'rejected'); setVerifying(false) }}>
              Not found
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}

function AddEvidence({ members, onSave, onCancel }) {
  const [c, setC] = useState({
    author: members[0], side: 'against', text: '', url: '', sourceType: 'news',
    recent: 'unknown', secondSource: 'unknown', authorGains: 'unknown',
  })
  const set = (k) => (e) => setC({ ...c, [k]: e.target.value })
  const score = scoreCard(c)
  const ok = c.text.trim().length > 5

  return (
    <div className="space-y-6">
      <StepHeader step={2} title="Add evidence" onBack={onCancel}
        lead="One fact or argument per card. Numbers you can check score higher than opinions." />
      <Card className="space-y-5">
        <Field label="Added by">
          <Select value={c.author} onChange={set('author')} options={members.map((m) => ({ value: m, label: m }))} />
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-medium">This evidence is</p>
          <Choice label="Side" value={c.side} onChange={(side) => setC({ ...c, side })}
            options={[{ value: 'for', label: 'For buying' }, { value: 'against', label: 'Against buying' }]} />
        </div>
        <Field label="The evidence"
          hint={detectNumbers(c.text) ? 'Contains numbers you can check.' : 'No checkable numbers yet (revenue, %, €).'}>
          <TextArea value={c.text} onChange={set('text')} placeholder="Debt rose to €40m, twice last year's revenue" />
        </Field>
      </Card>
      <Card className="space-y-5">
        <Field label="Source link">
          <TextInput type="url" value={c.url} onChange={set('url')} placeholder="https://" />
        </Field>
        {!c.url && (
          <Field label="No link? Pick the source type">
            <Select value={c.sourceType} onChange={set('sourceType')} options={SOURCE_OPTIONS} />
          </Field>
        )}
        <QuickTaps value={c} onChange={setC} />
      </Card>
      <Card className="space-y-3">
        <Label>Score of this card</Label>
        <Score {...score} size="sm" />
        <HypeChips flags={score.hypeFlags} />
      </Card>
      <BottomBar>
        <Button disabled={!ok}
          onClick={() => onSave({ ...c, id: crypto.randomUUID(), hasNumbers: detectNumbers(c.text), score })}>
          Add to the file
        </Button>
      </BottomBar>
    </div>
  )
}

export function Evidence({ session, update, onNext, onBack }) {
  const [adding, setAdding] = useState(false)
  const [tab, setTab] = useState('for')
  const { evidence, group } = session
  const stats = evidenceStats(evidence)

  if (adding) {
    return (
      <AddEvidence
        members={group.members}
        onCancel={() => setAdding(false)}
        onSave={(card) => {
          update({ evidence: [...evidence, card] })
          setTab(card.side)
          setAdding(false)
          window.scrollTo(0, 0)
        }}
      />
    )
  }

  const onVerify = (id, verifier, result) => {
    update({
      evidence: evidence.map((c) => {
        if (c.id !== id) return c
        const next = { ...c, checkedBy: verifier, checkResult: result }
        if (result === 'rejected') next.secondSource = 'no'
        next.score = scoreCard(next)
        return next
      }),
    })
  }

  const shown = evidence.filter((c) => c.side === tab)

  return (
    <div className="space-y-6">
      <StepHeader step={2} title="Evidence room" onBack={onBack}
        lead="Pass the phone. Each person adds evidence, including reasons this could fail." />

      <div className="grid grid-cols-2 divide-x divide-line rounded-md border border-line bg-card">
        {['for', 'against'].map((side) => (
          <div key={side} className="p-3">
            <p className="text-sm font-medium">{SIDE[side]}</p>
            <p className="font-mono text-3xl font-semibold">{side === 'for' ? stats.avgFor : stats.avgAgainst}</p>
            <p className="text-xs text-muted">
              average score · {(() => { const n = side === 'for' ? stats.nFor : stats.nAgainst; return <><span className="font-mono">{n}</span> {n === 1 ? 'card' : 'cards'}</> })()}
            </p>
          </div>
        ))}
      </div>

      <div>
        <Choice label="Show evidence" value={tab} onChange={setTab} options={[
          { value: 'for', label: `For (${stats.nFor})` },
          { value: 'against', label: `Against (${stats.nAgainst})` },
        ]} />
        <div className="mt-4 space-y-4">
          {shown.length === 0 && (
            <p className="border border-dashed border-line p-4 text-sm text-muted">
              No evidence {tab === 'for' ? 'for' : 'against'} buying yet.
            </p>
          )}
          {shown.map((c) => (
            <EvidenceCard key={c.id} card={c} members={group.members} onVerify={onVerify} />
          ))}
        </div>
      </div>

      <Button variant="secondary" onClick={() => setAdding(true)}>Add evidence</Button>

      {stats.nAgainst === 0 && (
        <Notice tone="caution" title="Add at least one card against buying.">
          Only collecting reasons you are right is confirmation bias. The file stays open until someone argues the
          other side.
        </Notice>
      )}
      <BottomBar>
        <Button disabled={stats.nAgainst === 0} onClick={onNext}>Continue to risk</Button>
      </BottomBar>
    </div>
  )
}
