import { useState } from 'react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card } from '../components/ui'

const CHOICES = [
  { value: 'invest', label: 'Invest' },
  { value: 'dont', label: "Don't invest" },
  { value: 'research', label: 'Research more' },
]
export const CHOICE_LABEL = Object.fromEntries(CHOICES.map((c) => [c.value, c.label]))

// Full-screen ink hand-off so the previous voter's screen is never visible.
function Handoff({ member, idx, total, onReady }) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col bg-ink px-6 pt-16 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-paper">
      <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col">
        <p className="font-mono text-xs tracking-wider text-line">STEP 5 / 6 · VOTE {idx + 1} OF {total}</p>
        <h1 className="mt-6 text-[2.75rem] font-semibold">Hand the phone to {member}</h1>
        <p className="mt-4 text-line">
          Votes stay hidden until everyone has voted, so nobody can follow the group.
        </p>
        <div className="mt-auto space-y-3">
          <button onClick={onReady} className="min-h-12 w-full rounded-md bg-paper px-4 py-3 font-medium text-ink">
            I'm {member}, show my ballot
          </button>
          <p className="text-center text-xs text-line">Educational tool, not financial advice.</p>
        </div>
      </div>
    </div>
  )
}

export function Vote({ session, update, onNext, onBack }) {
  const members = session.group.members
  const done = session.votes.length === members.length
  const [phase, setPhase] = useState(done ? 'reveal' : 'intro') // 'intro' | 'handoff' | 'vote' | 'reveal'
  const [choice, setChoice] = useState(null)
  const [confidence, setConfidence] = useState(50)
  const idx = session.votes.length
  const member = members[idx]

  if (phase === 'reveal' && done) {
    return (
      <div className="space-y-6">
        <StepHeader step={5} title="The votes" onBack={onBack} lead="All votes, shown at the same time." />
        <Card className="divide-y divide-line p-0">
          {session.votes.map((v) => (
            <div key={v.member} className="flex items-baseline justify-between px-4 py-3">
              <span className="font-medium">{v.member}</span>
              <span className="text-right">
                {CHOICE_LABEL[v.choice]}
                <span className="block font-mono text-sm text-muted">{v.confidence}% sure</span>
              </span>
            </div>
          ))}
        </Card>
        <Button variant="ghost" onClick={() => { update({ votes: [] }); setPhase('intro') }}>Clear the votes and vote again</Button>
        <BottomBar>
          <Button onClick={onNext}>See the verdict</Button>
        </BottomBar>
      </div>
    )
  }

  if (phase === 'intro') {
    return (
      <div className="space-y-6">
        <StepHeader step={5} title="Independent vote" onBack={onBack}
          lead="Each member votes alone. Nobody sees a vote until all votes are in." />
        <Card>
          <p className="text-sm text-muted">Order</p>
          <ol className="mt-2 space-y-1">
            {members.map((m, i) => (
              <li key={m}><span className="mr-3 font-mono text-sm text-muted">{i + 1}</span>{m}</li>
            ))}
          </ol>
        </Card>
        <BottomBar>
          <Button onClick={() => setPhase('handoff')}>Start voting</Button>
        </BottomBar>
      </div>
    )
  }

  if (phase === 'handoff') {
    return <Handoff member={member} idx={idx} total={members.length} onReady={() => setPhase('vote')} />
  }

  return (
    <div className="space-y-6">
      <StepHeader step={5} title={`${member}, your vote`} lead="Only you can see this screen." />
      <div role="radiogroup" aria-label="Your vote" className="space-y-2">
        {CHOICES.map((c) => (
          <button key={c.value} role="radio" aria-checked={choice === c.value} onClick={() => setChoice(c.value)}
            className={`min-h-14 w-full rounded-md border px-4 text-left text-lg font-medium ${
              choice === c.value ? 'border-accent bg-accent text-white' : 'border-line bg-card'}`}>
            {c.label}
          </button>
        ))}
      </div>
      <Card>
        <label className="block">
          <span className="flex justify-between text-sm font-medium">
            <span>How sure are you?</span>
            <span className="font-mono">{confidence}%</span>
          </span>
          <input type="range" min="0" max="100" step="5" value={confidence} aria-label="How sure are you"
            onChange={(e) => setConfidence(Number(e.target.value))} className="mt-2 h-11 w-full" />
        </label>
      </Card>
      <BottomBar>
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
          Hide my vote
        </Button>
      </BottomBar>
    </div>
  )
}
