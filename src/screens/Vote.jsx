import { useState } from 'react'
import { Button, Card } from '../components/ui'

const CHOICES = [
  { value: 'invest', label: '✅ Invest', color: 'bg-green-600' },
  { value: 'dont', label: "❌ Don't invest", color: 'bg-red-600' },
  { value: 'research', label: '🔍 Research more', color: 'bg-amber-500' },
]
export const CHOICE_LABEL = Object.fromEntries(CHOICES.map((c) => [c.value, c.label]))

export function Vote({ session, update, onNext, onBack }) {
  const members = session.group.members
  const done = session.votes.length === members.length
  // phase: 'handoff' | 'vote' | 'reveal'
  const [phase, setPhase] = useState(done ? 'reveal' : 'handoff')
  const [choice, setChoice] = useState(null)
  const [confidence, setConfidence] = useState(50)
  const idx = session.votes.length
  const member = members[idx]

  if (phase === 'reveal' && done) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold">🗳️ All votes revealed</h2>
        {session.votes.map((v) => (
          <Card key={v.member} className="flex items-center justify-between">
            <span className="font-semibold">{v.member}</span>
            <span className="text-right">
              {CHOICE_LABEL[v.choice]}
              <br />
              <span className="text-sm text-slate-500">{v.confidence}% confident</span>
            </span>
          </Card>
        ))}
        <Button onClick={onNext}>Next: Verdict →</Button>
        <Button variant="ghost" onClick={() => { update({ votes: [] }); setPhase('handoff') }}>↺ Vote again</Button>
        <Button variant="ghost" onClick={onBack}>← Back</Button>
      </div>
    )
  }

  if (phase === 'handoff') {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold">🗳️ Independent vote</h2>
        <Card className="space-y-3 py-10 text-center">
          <p className="text-5xl">📱</p>
          <p className="text-lg">Hand the phone to</p>
          <p className="text-3xl font-extrabold text-indigo-700">{member}</p>
          <p className="text-sm text-slate-500">
            Vote {idx + 1} of {members.length}. Nobody sees any votes until everyone has voted — so nobody just
            follows the group.
          </p>
        </Card>
        <Button onClick={() => setPhase('vote')}>I'm {member} — show my ballot</Button>
        {idx === 0 && <Button variant="ghost" onClick={onBack}>← Back</Button>}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">{member}, your secret vote</h2>
      <Card className="space-y-3">
        {CHOICES.map((c) => (
          <button
            key={c.value}
            onClick={() => setChoice(c.value)}
            className={`min-h-14 w-full rounded-xl border-2 text-lg font-semibold ${
              choice === c.value ? `${c.color} border-transparent text-white` : 'border-slate-200 bg-white'
            }`}
          >
            {c.label}
          </button>
        ))}
      </Card>
      <Card>
        <label className="block">
          <span className="flex justify-between text-sm font-semibold">
            <span>How confident are you?</span>
            <span className="font-mono">{confidence}%</span>
          </span>
          <input type="range" min="0" max="100" step="5" value={confidence}
            onChange={(e) => setConfidence(Number(e.target.value))}
            className="mt-3 h-8 w-full accent-indigo-600" />
        </label>
      </Card>
      <Button
        disabled={!choice}
        onClick={() => {
          const votes = [...session.votes, { member, choice, confidence }]
          update({ votes })
          setChoice(null)
          setConfidence(50)
          setPhase(votes.length === members.length ? 'reveal' : 'handoff')
          window.scrollTo(0, 0)
        }}
      >
        🙈 Hide my vote
      </Button>
    </div>
  )
}
