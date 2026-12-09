import { Button, Card } from '../components/ui'

// Temporary stand-in for steps 3 and 4 until they are built.
export function Placeholder({ title, text, onNext, onBack }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">{title}</h2>
      <Card><p className="text-slate-600">{text}</p></Card>
      <Button onClick={onNext}>Next →</Button>
      <Button variant="ghost" onClick={onBack}>← Back</Button>
    </div>
  )
}
