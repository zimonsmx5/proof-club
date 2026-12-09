import { useState } from 'react'
import { Button, Card, Choice, Field, HypeChips, ScoreBar, Select, TextArea, TextInput } from '../components/ui'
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

function EvidenceCard({ card, members, onVerify }) {
  const [open, setOpen] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const others = members.filter((m) => m !== card.author)
  const [verifier, setVerifier] = useState(others[0] || '')
  const canVerify = card.secondSource === 'yes' && !card.checkedBy

  return (
    <Card className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-slate-500">
          {card.author}
          {card.id === 'proposal' && ' · original pitch'}
        </p>
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${card.side === 'for' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {card.side === 'for' ? 'FOR' : 'AGAINST'}
        </span>
      </div>
      <p className="text-slate-900">{card.text}</p>
      {card.url && <p className="truncate text-xs text-indigo-700">{card.url}</p>}
      <ScoreBar {...card.score} />
      <HypeChips flags={card.score.hypeFlags} />
      {card.checkedBy && (
        <p className={`text-xs font-semibold ${card.checkResult === 'rejected' ? 'text-red-700' : 'text-green-700'}`}>
          ✔ Checked by {card.checkedBy} — second source {card.checkResult}
        </p>
      )}
      <button className="min-h-10 text-sm font-semibold text-indigo-700" onClick={() => setOpen(!open)}>
        {open ? '▲ Hide breakdown' : '▼ Why this score? (CRAAP breakdown)'}
      </button>
      {open && (
        <ul className="space-y-1 text-sm">
          {card.score.breakdown.map((b) => (
            <li key={b.criterion} className="flex justify-between gap-2 border-b border-slate-100 pb-1">
              <span>
                <b>{b.criterion}</b>
                <br />
                <span className="text-slate-500">{b.why}</span>
              </span>
              <span className={`shrink-0 font-mono ${b.points < 0 ? 'text-red-600' : ''}`}>
                {b.points}{b.max ? `/${b.max}` : ''}
              </span>
            </li>
          ))}
          <li className="pt-1 text-xs text-slate-500">
            Total {card.score.rawPoints} of {card.score.maxPoints} possible points → scaled to{' '}
            <b>{card.score.score}/100</b>
          </li>
        </ul>
      )}
      {canVerify && others.length > 0 && !verifying && (
        <Button variant="secondary" onClick={() => setVerifying(true)}>🔎 Verify second source</Button>
      )}
      {verifying && (
        <div className="space-y-2 rounded-xl bg-slate-50 p-3">
          <p className="text-sm">
            Hand the phone to someone else. Did you find the second, independent source {card.author} mentioned?
          </p>
          <Select value={verifier} onChange={(e) => setVerifier(e.target.value)}
            options={others.map((m) => ({ value: m, label: m }))} />
          <div className="flex gap-2">
            <Button onClick={() => { onVerify(card.id, verifier, 'confirmed'); setVerifying(false) }}>Confirm</Button>
            <Button variant="danger" onClick={() => { onVerify(card.id, verifier, 'rejected'); setVerifying(false) }}>Reject</Button>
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
    <div className="space-y-4">
      <h2 className="text-xl font-bold">➕ Add evidence</h2>
      <Card className="space-y-4">
        <Field label="Who is adding it?">
          <Select value={c.author} onChange={set('author')} options={members.map((m) => ({ value: m, label: m }))} />
        </Field>
        <div>
          <p className="mb-1 text-sm font-semibold text-slate-700">Side</p>
          <Choice value={c.side} onChange={(side) => setC({ ...c, side })}
            options={[{ value: 'for', label: '👍 For' }, { value: 'against', label: '👎 Against' }]} />
        </div>
        <Field label="The evidence" hint={detectNumbers(c.text) ? '✔ Contains checkable numbers' : 'Tip: include numbers you can check (revenue, %, €).'}>
          <TextArea value={c.text} onChange={set('text')} placeholder="e.g. Debt rose to €40m, more than 2x revenue" />
        </Field>
        <Field label="Link (optional)">
          <TextInput type="url" value={c.url} onChange={set('url')} placeholder="https://…" />
        </Field>
        {!c.url && (
          <Field label="…or source type">
            <Select value={c.sourceType} onChange={set('sourceType')} options={SOURCE_OPTIONS} />
          </Field>
        )}
        <QuickTaps value={c} onChange={setC} />
      </Card>
      <Card className="space-y-2">
        <ScoreBar {...score} />
        <HypeChips flags={score.hypeFlags} />
      </Card>
      <Button disabled={!ok}
        onClick={() => onSave({ ...c, id: crypto.randomUUID(), hasNumbers: detectNumbers(c.text), score })}>
        Save evidence
      </Button>
      <Button variant="ghost" onClick={onCancel}>Cancel</Button>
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
    <div className="space-y-4">
      <h2 className="text-xl font-bold">🔬 Evidence room</h2>
      <p className="text-sm text-slate-600">
        Pass the phone. Everyone adds evidence — especially reasons it could <b>fail</b>.
      </p>
      <Choice value={tab} onChange={setTab} options={[
        { value: 'for', label: `👍 For (${stats.nFor})` },
        { value: 'against', label: `👎 Against (${stats.nAgainst})` },
      ]} />
      {shown.length === 0 && (
        <Card className="text-center text-slate-500">No {tab === 'for' ? '"For"' : '"Against"'} evidence yet.</Card>
      )}
      {shown.map((c) => (
        <EvidenceCard key={c.id} card={c} members={group.members} onVerify={onVerify} />
      ))}
      <Button variant="secondary" onClick={() => setAdding(true)}>➕ Add evidence</Button>

      <Card className="grid grid-cols-2 gap-2 text-center">
        <div>
          <p className="text-xs font-semibold text-green-700">FOR</p>
          <p className="text-2xl font-extrabold">{stats.avgFor}</p>
          <p className="text-xs text-slate-500">avg score · {stats.nFor} card(s)</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-red-700">AGAINST</p>
          <p className="text-2xl font-extrabold">{stats.avgAgainst}</p>
          <p className="text-xs text-slate-500">avg score · {stats.nAgainst} card(s)</p>
        </div>
      </Card>

      {stats.nAgainst === 0 && (
        <p className="rounded-xl bg-amber-100 p-3 text-sm text-amber-900">
          🛑 Add at least one <b>Against</b> card to continue. Only looking for reasons you're right is
          <b> confirmation bias</b>.
        </p>
      )}
      <Button disabled={stats.nAgainst === 0} onClick={onNext}>Next: Risk →</Button>
      <Button variant="ghost" onClick={onBack}>← Back</Button>
    </div>
  )
}

