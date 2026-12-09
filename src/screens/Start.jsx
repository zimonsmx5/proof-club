import { useState } from 'react'
import { X } from 'lucide-react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card, Field, TextInput } from '../components/ui'

const STEPS = [
  ['Proposal', 'What to buy, why, and what would prove you wrong.'],
  ['Evidence', 'Arguments for and against, each scored on source quality.'],
  ['Risk', 'Three scenarios, their odds, and the worst case in euros.'],
  ['Biases', 'What your answers and your data say about your thinking.'],
  ['Vote', 'Everyone votes in secret. Votes are shown together.'],
  ['Verdict', 'A decision based on the file, with the reasons written down.'],
]

export function Start({ onNew, onDemo, onHistory, onWhy }) {
  return (
    <div className="anim-enter">
      <h1 className="text-[2.5rem] font-semibold">One investment, decided on evidence.</h1>
      <p className="mt-3 text-muted">
        For a group that heard a tip online or in a group chat. Pass one phone around and work through six steps
        before anyone puts money in.
      </p>

      <ol className="mt-8 border-t border-line">
        {STEPS.map(([name, text], i) => (
          <li key={name} className="flex gap-4 border-b border-line py-3">
            <span className="font-mono text-sm text-muted">{String(i + 1).padStart(2, '0')}</span>
            <span>
              <span className="font-medium">{name}</span>
              <span className="block text-sm text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-8 space-y-3">
        <Button variant="secondary" onClick={onDemo}>Try the demo case</Button>
        <Button variant="secondary" onClick={onHistory}>Decision history</Button>
        <Button variant="ghost" onClick={onWhy}>Why this works</Button>
      </div>

      <BottomBar>
        <Button onClick={onNew}>New decision</Button>
      </BottomBar>
    </div>
  )
}

export function GroupSetup({ onDone, onBack }) {
  const [name, setName] = useState('')
  const [members, setMembers] = useState(['', '', ''])
  const clean = members.map((m) => m.trim()).filter(Boolean)
  const unique = new Set(clean.map((m) => m.toLowerCase())).size === clean.length
  const ok = name.trim() && clean.length >= 2 && clean.length <= 6 && unique

  return (
    <div className="anim-enter">
      <StepHeader title="Who is deciding?" lead="Name the group and everyone who will vote. Two to six people."
        onBack={onBack} />
      <Card className="space-y-5">
        <Field label="Group name">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Uni investment club" />
        </Field>
        <div className="space-y-2">
          <span className="block text-sm font-medium">Members</span>
          {members.map((m, i) => (
            <div key={i} className="flex gap-2">
              <TextInput value={m} placeholder={`Member ${i + 1}`} aria-label={`Member ${i + 1}`}
                onChange={(e) => setMembers(members.map((x, j) => (j === i ? e.target.value : x)))} />
              {members.length > 2 && (
                <button aria-label={`Remove member ${i + 1}`}
                  className="flex min-h-12 w-12 shrink-0 items-center justify-center rounded-md border border-line text-muted"
                  onClick={() => setMembers(members.filter((_, j) => j !== i))}>
                  <X size={18} strokeWidth={1.5} />
                </button>
              )}
            </div>
          ))}
          {members.length < 6 && (
            <Button variant="ghost" className="text-left" onClick={() => setMembers([...members, ''])}>
              Add a member
            </Button>
          )}
          {!unique && <p className="text-sm text-hype">Two members have the same name. Make them different.</p>}
        </div>
      </Card>
      <BottomBar>
        <Button disabled={!ok} onClick={() => onDone(name.trim(), clean)}>Open the file</Button>
      </BottomBar>
    </div>
  )
}
