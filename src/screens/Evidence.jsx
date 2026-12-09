import { useState } from 'react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card, Choice, Field, Label, Notice, Score, Select, TextArea } from '../components/ui'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { XRay } from '../components/XRay'
import { AskOnce } from '../components/AskOnce'
import { autodetect } from '../lib/autodetect'
import { detectNumbers } from '../lib/evidenceScore'
import { scoreCard } from '../lib/cards'
import { evidenceStats } from '../lib/verdict'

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
      <XRay text={card.text} />
      <Score {...card.score} size="sm" />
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
  const [author, setAuthor] = useState(members[0])
  const [side, setSide] = useState(null)
  const [text, setText] = useState('')
  const [asked, setAsked] = useState({})
  const detected = autodetect(text)
  const card = {
    author, side: side || 'against', text, url: detected.url,
    sourceType: detected.sourceType || asked.sourceType || 'groupchat',
    recent: detected.recent || asked.recent || 'unknown',
    secondSource: detected.secondSource, authorGains: detected.authorGains,
  }
  const score = scoreCard(card)
  const ok = text.trim().length > 5 && side

  return (
    <div className="anim-enter space-y-6">
      <StepHeader step={2} title="Add evidence" onBack={onCancel}
        lead="Paste a fact, a quote or a link. The app checks the source, the date and the figures." />
      <Choice label="Side" value={side} onChange={setSide}
        options={[{ value: 'for', label: 'For buying' }, { value: 'against', label: 'Against buying' }]} />
      <TextArea rows={5} value={text} onChange={(e) => setText(e.target.value)} aria-label="The evidence"
        placeholder="Paste text or a link, e.g. Annual report 2026: debt rose to €40m" />
      {text.trim() && (
        <>
          <XRay text={text} />
          <AskOnce detected={detected} value={{ ...card, ...asked }} onChange={(x) => setAsked({ ...asked, ...x })} />
          <Card className="space-y-3">
            <Label>Score of this card</Label>
            <Score {...score} size="sm" />
          </Card>
        </>
      )}
      <Field label="Added by">
        <Select value={author} onChange={(e) => setAuthor(e.target.value)} options={members.map((m) => ({ value: m, label: m }))} />
      </Field>
      <BottomBar>
        <Button disabled={!ok} onClick={() => onSave({ ...card, id: crypto.randomUUID(), hasNumbers: detectNumbers(text), score })}>
          {side ? 'Add to the file' : 'Choose For or Against first'}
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
    <div className="anim-enter space-y-6">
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
