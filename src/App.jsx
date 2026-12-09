import { useState } from 'react'
import { Layout } from './components/Layout'
import { Start, GroupSetup } from './screens/Start'
import { Proposal } from './screens/Proposal'
import { proposalCard, scoreProposal } from './lib/cards'
import { Evidence } from './screens/Evidence'
import { Vote } from './screens/Vote'
import { Risk } from './screens/Risk'
import { Verdict } from './screens/Verdict'
import { Biases } from './screens/Biases'
import { Why } from './screens/Why'
import { GutCheck } from './screens/GutCheck'
import { History } from './screens/History'
import { newSession } from './lib/session'
import { demoSession } from './lib/demo'

export default function App() {
  // screen: 'start' | 'setup' | 'gut' | 'step' | 'history' | 'why'
  const [screen, setScreen] = useState('start')
  const [step, setStep] = useState(1)
  const [session, setSession] = useState(null)
  const [whyFrom, setWhyFrom] = useState('start') // screen to return to from "Why this works"
  const openWhy = (from) => {
    setWhyFrom(from)
    setScreen('why')
    window.scrollTo(0, 0)
  }

  const update = (patch) => setSession((s) => ({ ...s, ...patch }))
  const goHome = () => setScreen('start')
  const go = (n) => {
    setStep(n)
    window.scrollTo(0, 0)
  }
  const next = () => go(Math.min(6, step + 1))
  const back = () => (step === 1 ? setScreen('start') : go(step - 1))

  // Leaving step 1: the pitch becomes (or updates) the first "For" evidence card.
  const proposalNext = () => {
    const p = session.proposal
    const card = { ...proposalCard(p), score: scoreProposal(p) }
    const others = session.evidence.filter((c) => c.id !== 'proposal')
    update({ evidence: [card, ...others] })
    next()
  }

  let content
  if (screen === 'start') {
    content = (
      <Start
        onNew={() => setScreen('setup')}
        onDemo={() => {
          setSession(demoSession())
          setStep(1)
          setScreen('gut') // "You" does the gut check first, then step 1
        }}
        onHistory={() => setScreen('history')}
        onWhy={() => openWhy('start')}
      />
    )
  } else if (screen === 'setup') {
    content = (
      <GroupSetup
        onBack={goHome}
        onDone={(name, members) => {
          setSession(newSession(name, members))
          setStep(1)
          setScreen('gut')
        }}
      />
    )
  } else if (screen === 'gut') {
    content = (
      <GutCheck session={session} update={update} onBack={() => setScreen('setup')}
        onDone={() => { go(1); setScreen('step') }} />
    )
  } else if (screen === 'step') {
    const props = { session, update, onNext: next, onBack: back }
    content = {
      1: <Proposal {...props} onNext={proposalNext} />,
      2: <Evidence {...props} />,
      3: <Risk {...props} />,
      4: <Biases {...props} />,
      5: <Vote {...props} />,
      6: <Verdict session={session} update={update} onHistory={() => setScreen('history')} onBack={back} onWhy={() => openWhy('step')} onNew={() => setScreen('setup')} />,
    }[step]
  } else if (screen === 'why') {
    content = <Why session={session} onBack={() => setScreen(whyFrom)} />
  } else {
    content = (
      <History onBack={goHome} onNew={() => setScreen('setup')} />
    )
  }

  return (
    <Layout onHome={goHome} demo={screen === 'step' && session?.demo}>
      {content}
    </Layout>
  )
}
