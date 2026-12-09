import { useState } from 'react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card, Choice, MonoNums } from '../components/ui'
import { Handoff } from '../components/Handoff'
import { detectBiases } from '../lib/verdict'

export const QUESTIONS = [
  { key: 'q1', text: 'Did you first hear about this on social media or in a group chat?' },
  { key: 'q2', text: "Would you feel bad if it went up and you hadn't bought?" },
  { key: 'q3', text: 'Did you look for reasons it could fail before today?' },
  { key: 'q4', text: 'Are you more than 80% sure it will go up?' },
  { key: 'q5', text: 'Would you invest if nobody else in the group did?' },
]

const YN = [{ value: true, label: 'Yes' }, { value: false, label: 'No' }]

function BiasCard({ bias }) {
  return (
    <div className={`rounded-md border border-line border-l-4 bg-card p-4 ${bias.detected ? 'border-l-hype' : 'border-l-good'}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-semibold">{bias.name}</h3>
        <span className={`shrink-0 font-mono text-xs font-medium ${bias.detected ? 'text-hype' : 'text-good'}`}>
          {bias.detected ? 'DETECTED' : 'NOT DETECTED'}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">{bias.explanation}</p>
      <p className="mt-3 text-sm"><MonoNums>{bias.reason}</MonoNums></p>
    </div>
  )
}

function Questions({ member, onDone }) {
  const [a, setA] = useState({})
  const complete = QUESTIONS.every((q) => typeof a[q.key] === 'boolean')
  return (
    <div className="anim-enter space-y-6">
      <StepHeader step={4} title={`${member}, five quick questions`}
        lead="Answer for yourself, honestly. About 30 seconds. Nobody is graded." />
      {QUESTIONS.map((q, i) => (
        <div key={q.key}>
          <p className="mb-2"><span className="mr-2 font-mono text-sm text-muted">{i + 1}</span>{q.text}</p>
          <Choice label={q.text} options={YN} value={a[q.key]} onChange={(v) => setA({ ...a, [q.key]: v })} />
        </div>
      ))}
      <BottomBar>
        <Button disabled={!complete} onClick={() => onDone(a)}>Hide my answers</Button>
      </BottomBar>
    </div>
  )
}

export function Biases({ session, update, onNext, onBack }) {
  const members = session.group.members
  const [phase, setPhase] = useState('overview') // 'overview' | 'handoff' | 'questions'
  const answered = members.filter((m) => session.biasAnswers[m])
  const nextMember = members.find((m) => !session.biasAnswers[m])
  const biases = detectBiases(session)
  const nDetected = biases.filter((b) => b.detected).length

  if (phase === 'handoff') {
    return (
      <Handoff label={`STEP 4 / 6 · QUESTIONNAIRE ${answered.length + 1} OF ${members.length}`} member={nextMember}
        text="Five yes-or-no questions about how you came to this idea. Answer alone."
        buttonLabel={`I'm ${nextMember}, show the questions`} onReady={() => setPhase('questions')} />
    )
  }
  if (phase === 'questions') {
    return (
      <Questions key={nextMember} member={nextMember} onDone={(a) => {
        const biasAnswers = { ...session.biasAnswers, [nextMember]: a }
        update({ biasAnswers })
        setPhase(Object.keys(biasAnswers).length < members.length ? 'handoff' : 'overview')
        window.scrollTo(0, 0)
      }} />
    )
  }

  const allAnswered = answered.length === members.length
  return (
    <div key="overview" className="anim-enter space-y-6">
      <StepHeader step={4} title="Bias analysis" onBack={onBack}
        lead="Your own data says more about your thinking than a quiz does. Both are below." />

      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-semibold">What your data shows</h2>
          <span className="font-mono text-sm text-muted">{nDetected} of 4</span>
        </div>
        <p className="text-sm text-muted">From the proposal, the evidence cards{allAnswered ? ' and the questionnaire' : ''}.</p>
        {biases.map((b) => <BiasCard key={b.key} bias={b} />)}
      </section>

      <section className="space-y-3 border-t border-line pt-5">
        <h2 className="text-2xl font-semibold">Questionnaire</h2>
        <p className="text-sm text-muted">
          Each member answers five yes-or-no questions alone. The answers feed the analysis above.
        </p>
        <Card className="divide-y divide-line p-0">
          {members.map((m) => (
            <div key={m} className="flex min-h-11 items-center justify-between px-4 py-2">
              <span>{m}</span>
              <span className={`text-sm ${session.biasAnswers[m] ? 'text-good' : 'text-muted'}`}>
                {session.biasAnswers[m] ? 'Answered' : 'Not yet'}
              </span>
            </div>
          ))}
        </Card>
        {allAnswered && (
          <Button variant="ghost" onClick={() => update({ biasAnswers: {} })}>Clear the answers and ask again</Button>
        )}
      </section>

      <BottomBar>
        {allAnswered ? (
          <Button onClick={onNext}>Continue to the vote</Button>
        ) : (
          <>
            <Button onClick={() => setPhase('handoff')}>
              {answered.length ? `Continue the questionnaire with ${nextMember}` : 'Start the questionnaire'}
            </Button>
            <button onClick={onNext} className="min-h-11 w-full text-sm text-accent underline underline-offset-4">
              Skip the questionnaire
            </button>
          </>
        )}
      </BottomBar>
    </div>
  )
}
