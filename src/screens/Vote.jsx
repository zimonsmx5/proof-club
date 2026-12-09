import { useState } from 'react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card } from '../components/ui'
import { Handoff } from '../components/Handoff'

const CHOICES = [
  { value: 'invest', label: 'Invest' },
  { value: 'dont', label: "Don't invest" },
  { value: 'research', label: 'Research more' },
]
export const CHOICE_LABEL = Object.fromEntries(CHOICES.map((c) => [c.value, c.label]))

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
      <div key="reveal" className="anim-enter space-y-6">
        <StepHeader step={5} title="The votes" onBack={onBack} lead="All votes, shown at the same time." />
        <Card className="divide-y divide-line p-0">
          {session.votes.map((v, i) => (
            <div key={v.member} style={{ animationDelay: `${150 + i * 100}ms` }}
              className="anim-fade flex items-baseline justify-between px-4 py-3">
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
      <div key="intro" className="anim-enter space-y-6">
        <StepHeader step={5} title="Independent vote" onBack={onBack}
          lead="Each member votes alone. Nobody sees a vote until all votes are in." />
        <Card>
          <p className="text-sm text-muted">Order</p>
          <ol className="mt-2 space-y-1">
            {members.map((m, i) => (
              <li key={m} className="flex justify-between">
                <span><span className="mr-3 font-mono text-sm text-muted">{i + 1}</span>{m}</span>
                {i < idx && <span className="text-sm text-good">Voted</span>}
              </li>
            ))}
          </ol>
        </Card>
        <BottomBar>
          <Button onClick={() => setPhase('handoff')}>{idx ? `Continue with ${member}` : 'Start voting'}</Button>
        </BottomBar>
      </div>
    )
  }

  if (phase === 'handoff') {
    return (
      <Handoff label={`STEP 5 / 6 · VOTE ${idx + 1} OF ${members.length}`} member={member}
        text="Votes stay hidden until everyone has voted, so nobody can follow the group."
        buttonLabel={`I'm ${member}, show my ballot`} onReady={() => setPhase('vote')} />
    )
  }

  return (
    <div key={`vote-${member}`} className="anim-enter space-y-6">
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
