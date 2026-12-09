import { BottomBar, StepHeader } from '../components/Layout'
import { Button } from '../components/ui'

// Temporary stand-in for step 4 until it is built.
export function Placeholder({ step, title, text, nextLabel, onNext, onBack }) {
  return (
    <div>
      <StepHeader step={step} title={title} lead={text} onBack={onBack} />
      <BottomBar>
        <Button onClick={onNext}>{nextLabel}</Button>
      </BottomBar>
    </div>
  )
}
