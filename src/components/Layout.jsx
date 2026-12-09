export function ProgressBar({ step }) {
  return (
    <div className="mb-4">
      <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
        <span>Step {step} of 6</span>
        <span>{['Proposal', 'Evidence', 'Risk', 'Biases', 'Vote', 'Verdict'][step - 1]}</span>
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-indigo-600' : 'bg-slate-300'}`} />
        ))}
      </div>
    </div>
  )
}

export function Layout({ step, onHome, children }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-[430px] flex-col px-4 pt-3 pb-4">
      <header className="mb-3 flex items-center justify-between">
        <button onClick={onHome} className="min-h-11 text-lg font-extrabold text-indigo-700">
          🔍 Proof Club
        </button>
      </header>
      {step ? <ProgressBar step={step} /> : null}
      <main className="flex-1 space-y-4">{children}</main>
      <footer className="mt-8 border-t border-slate-200 pt-3 text-center text-xs text-slate-500">
        Educational tool, not financial advice.
      </footer>
    </div>
  )
}
