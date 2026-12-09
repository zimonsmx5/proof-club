// Full-screen ink pass-the-phone screen, so the previous person's answers are never visible.
export function Handoff({ label, member, text, buttonLabel, onReady }) {
  return (
    <div className="anim-fade fixed inset-0 z-20 flex flex-col bg-ink px-6 pt-16 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-paper">
      <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col">
        <p className="font-mono text-xs tracking-wider text-line">{label}</p>
        <h1 className="mt-6 text-[2.75rem] font-semibold">Hand the phone to {member}</h1>
        <p className="mt-4 text-line">{text}</p>
        <div className="mt-auto space-y-3">
          <button onClick={onReady} className="min-h-12 w-full rounded-md bg-paper px-4 py-3 font-medium text-ink">
            {buttonLabel}
          </button>
          <p className="text-center text-xs text-line">Educational tool, not financial advice.</p>
        </div>
      </div>
    </div>
  )
}
