import { useState } from 'react'
import { Layout, StepHeader } from './components/Layout'
import { Start, GroupSetup } from './screens/Start'
import { Proposal, proposalCard, scoreProposal } from './screens/Proposal'
import { Evidence } from './screens/Evidence'
import { Vote } from './screens/Vote'
import { Risk } from './screens/Risk'
import { Verdict } from './screens/Verdict'
import { Placeholder } from './screens/Placeholder'
import { newSession } from './lib/session'

export default function App() {
  // screen: 'start' | 'setup' | 'step' | 'history' | 'why'
  const [screen, setScreen] = useState('start')
  const [step, setStep] = useState(1)
  const [session, setSession] = useState(null)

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
        onDemo={() => alert('The demo case comes in a later build step.')}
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
    const props = { session, update, onNext: next, onBack: back }
    content = {
      1: <Proposal {...props} onNext={proposalNext} />,
      2: <Evidence {...props} />,
      3: <Risk {...props} />,
      4: <Placeholder {...props} step={4} title="Bias analysis" nextLabel="Continue to the vote"
           text="The questionnaire comes in the next build. Biases are already detected from your data and listed in the verdict." />,
      5: <Vote {...props} />,
      6: <Verdict session={session} onBack={back} onWhy={() => setScreen('why')} onNew={() => setScreen('setup')} />,
    }[step]
  } else {
    content = (
      <StepHeader title={screen === 'history' ? 'Decision history' : 'Why this works'}
        lead="This part of the file is not built yet." onBack={session ? () => setScreen('step') : goHome} />
    )
  }

  return (
    <Layout onHome={goHome}>
      {content}
    </Layout>
  )
}
