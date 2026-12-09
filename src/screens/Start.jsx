import { useState } from 'react'
import { Button, Card, Field, TextInput } from '../components/ui'

export function Start({ onNew, onDemo, onHistory }) {
  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
        <h1 className="text-2xl font-extrabold">Evidence, not hype.</h1>
        <p className="mt-2 text-indigo-100">
          Saw a hot tip on TikTok or in the group chat? Pass the phone around and decide together in 6 steps:
          proposal → evidence → risk → biases → secret vote → verdict.
        </p>
      </Card>
      <Button onClick={onNew}>➕ New decision</Button>
      <Button variant="secondary" onClick={onDemo}>
        ▶️ Try demo
      </Button>
      <Button variant="secondary" onClick={onHistory}>
        📚 Decision history
      </Button>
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
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Set up your group</h2>
      <Card className="space-y-4">
        <Field label="Group name">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Uni Investment Club" />
        </Field>
        <div className="space-y-2">
          <span className="block text-sm font-semibold text-slate-700">Members (2–6)</span>
          {members.map((m, i) => (
            <div key={i} className="flex gap-2">
              <TextInput
                value={m}
                placeholder={`Member ${i + 1}`}
                onChange={(e) => setMembers(members.map((x, j) => (j === i ? e.target.value : x)))}
              />
              {members.length > 2 && (
                <button
                  className="min-h-12 w-12 shrink-0 rounded-xl bg-slate-100 text-xl"
                  onClick={() => setMembers(members.filter((_, j) => j !== i))}
                  aria-label="Remove member"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {members.length < 6 && (
            <Button variant="ghost" onClick={() => setMembers([...members, ''])}>
              + Add member
            </Button>
          )}
          {!unique && <p className="text-sm text-red-600">Names must be different.</p>}
        </div>
      </Card>
      <Button disabled={!ok} onClick={() => onDone(name.trim(), clean)}>
        Start step 1 →
      </Button>
      <Button variant="ghost" onClick={onBack}>
        ← Back
      </Button>
    </div>
  )
}
