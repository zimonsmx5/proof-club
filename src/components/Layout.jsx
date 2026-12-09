import { createContext, useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft } from 'lucide-react'

const SlotContext = createContext(null)

// Renders its children into the fixed bottom bar (primary action, within thumb reach).
export function BottomBar({ children }) {
  const slot = useContext(SlotContext)
  return slot ? createPortal(children, slot) : null
}

export function StepHeader({ step, label, title, lead, onBack }) {
  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between">
        {onBack ? (
          <button onClick={onBack} className="-ml-2 flex min-h-11 items-center pr-3 text-sm text-muted">
            <ChevronLeft size={18} strokeWidth={1.5} /> Back
          </button>
        ) : <span />}
        {(step || label) && <span className="font-mono text-xs tracking-wider text-muted">{label || `STEP ${step} / 6`}</span>}
      </div>
      {step && (
        <div className="mb-5 flex gap-1" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className={`h-0.5 flex-1 ${n <= step ? 'bg-accent' : 'bg-line'}`} />
          ))}
        </div>
      )}
      <h1 className="text-[2rem] font-semibold">{title}</h1>
      {lead && <p className="mt-2 text-muted">{lead}</p>}
    </div>
  )
}

export function Layout({ onHome, demo, children }) {
  const [slot, setSlot] = useState(null)
  return (
    <SlotContext.Provider value={slot}>
      <div className="mx-auto min-h-screen max-w-[430px] px-5 pt-4 pb-44">
        <header className="mb-4 flex items-baseline justify-between border-b border-line pb-3">
          <button onClick={onHome} className="min-h-11 font-serif text-lg font-semibold">
            Proof Club
          </button>
          <span className="font-mono text-xs text-muted">{demo ? 'demo file · fictional' : 'evidence file'}</span>
        </header>
        <main>{children}</main>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper">
        <div className="mx-auto max-w-[430px] px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div ref={setSlot} className="space-y-2 empty:hidden" />
          <p className="pt-2 text-center text-xs text-muted">Educational tool, not financial advice.</p>
        </div>
      </div>
    </SlotContext.Provider>
  )
}
