import { useState } from 'react'
import { Layout } from './components/Layout'
import { Button, Card } from './components/ui'
import { Start, GroupSetup } from './screens/Start'
import { newSession } from './lib/session'

export default function App() {
  // screen: 'start' | 'setup' | 'step' | 'history' | 'why'
  const [screen, setScreen] = useState('start')
  const [step, setStep] = useState(1)
  const [session, setSession] = useState(null)

  const goHome = () => setScreen('start')
  const next = () => {
    setStep((s) => Math.min(6, s + 1))
    window.scrollTo(0, 0)
  }
  const back = () => {
    if (step === 1) setScreen('start')
    else setStep((s) => s - 1)
    window.scrollTo(0, 0)
  }

  let content
  if (screen === 'start') {
    content = (
      <Start
        onNew={() => setScreen('setup')}
        onDemo={() => alert('Demo comes in a later build step.')}
        onHistory={() => setScreen('history')}
      />
    )
  } else if (screen === 'setup') {
    content = (
      <GroupSetup
        onBack={goHome}
        onDone={(name, members) => {
          setSession(newSession(name, members))
          setStep(1)
          setScreen('step')
        }}
      />
    )
  } else if (screen === 'step') {
    content = (
      <Card className="space-y-3">
        <h2 className="text-xl font-bold">Step {step}</h2>
        <p className="text-slate-600">Group: {session?.group.name}</p>
        <Button onClick={next} disabled={step === 6}>Next →</Button>
        <Button variant="ghost" onClick={back}>← Back</Button>
      </Card>
    )
  } else {
    content = (
      <Card className="space-y-3">
        <p>Coming soon.</p>
        <Button variant="ghost" onClick={goHome}>← Home</Button>
      </Card>
    )
  }

  return (
    <Layout step={screen === 'step' ? step : null} onHome={goHome}>
      {content}
    </Layout>
  )
}
