import { useState } from 'react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card } from '../components/ui'
import { Handoff } from '../components/Handoff'

const CHOICES = [
  { value: 'invest', label: 'Invest' },
  { value: 'dont', label: "Don't invest" },
]

// Before step 1: everyone records their first instinct in secret. Nothing is shown afterwards;
// the verdict compares it with the final vote ("Gut vs evidence").
export function GutCheck({ session, update, onDone, onBack }) {
  const members = session.group.members
  const [phase, setPhase] = useState('intro') // 'intro' | 'handoff' | 'vote'
  const [choice, setChoice] = useState(null)
  const [confidence, setConfidence] = useState(50)
  const idx = session.gutVotes.length
  const member = members[idx]

  if (phase === 'handoff') {
    return (
      <Handoff label={`GUT CHECK · ${idx + 1} OF ${members.length}`} member={member}
        text="Your first instinct, before any evidence. Nobody sees it until the verdict."
        buttonLabel={`I'm ${member}, show my gut check`} onReady={() => setPhase('vote')} />
    )
  }

  if (phase === 'vote') {
    return (
      <div key={`gut-${member}`} className="anim-enter space-y-6">
        <StepHeader label="GUT CHECK" title={`${member}, your gut`} lead="No research, no discussion. What does your gut say?" />
        <div role="radiogroup" aria-label="Your gut" className="space-y-2">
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
          <Button disabled={!choice} onClick={() => {
            const gutVotes = [...session.gutVotes, { member, choice, confidence }]
            update({ gutVotes })
            setChoice(null)
            setConfidence(50)
            window.scrollTo(0, 0)
            if (gutVotes.length === members.length) onDone()
            else setPhase('handoff')
          }}>
            Hide my answer
          </Button>
        </BottomBar>
      </div>
    )
  }

  return (
    <div key="intro" className="anim-enter space-y-6">
      <StepHeader label="GUT CHECK" title="Gut check" onBack={onBack}
        lead="Before looking at any evidence, each member secretly records a first instinct. The verdict shows whether the evidence changed it." />
      <Card>
        <p className="text-sm text-muted">Order</p>
        <ol className="mt-2 space-y-1">
          {members.map((m, i) => (
            <li key={m} className="flex justify-between">
              <span><span className="mr-3 font-mono text-sm text-muted">{i + 1}</span>{m}</span>
              {i < idx && <span className="text-sm text-good">Answered</span>}
            </li>
          ))}
        </ol>
      </Card>
      <p className="text-sm text-muted">No discussion until everyone is done. The answers stay hidden until the verdict.</p>
      <BottomBar>
        <Button onClick={() => setPhase('handoff')}>{idx ? `Continue with ${member}` : 'Start the gut check'}</Button>
      </BottomBar>
    </div>
  )
}
