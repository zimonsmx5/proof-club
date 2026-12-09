// Shared mobile-first UI pieces.

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-indigo-600 text-white active:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500',
    secondary: 'bg-white text-indigo-700 border-2 border-indigo-200 active:bg-indigo-50 disabled:opacity-50',
    ghost: 'bg-transparent text-slate-600 active:bg-slate-200',
    danger: 'bg-red-600 text-white active:bg-red-700',
  }
  return (
    <button
      className={`w-full min-h-12 rounded-xl px-4 py-3 text-base font-semibold transition ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Card({ children, className = '' }) {
  return <div className={`rounded-2xl bg-white p-4 shadow-sm ${className}`}>{children}</div>
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

const inputCls =
  'w-full min-h-12 rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-base focus:border-indigo-500 focus:outline-none'

export function TextInput(props) {
  return <input className={inputCls} {...props} />
}

export function TextArea(props) {
  return <textarea rows={3} className={inputCls} {...props} />
}

export function Select({ options, ...props }) {
  return (
    <select className={inputCls} {...props}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

// Row of big tap buttons, one selected.
export function Choice({ options, value, onChange }) {
  return (
    <div className="flex gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`min-h-12 flex-1 rounded-xl border-2 px-2 py-2 text-sm font-semibold ${
            value === o.value
              ? 'border-indigo-600 bg-indigo-600 text-white'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

const BAR = { green: 'bg-green-500', yellow: 'bg-yellow-400', orange: 'bg-orange-500', red: 'bg-red-500' }
const TXT = { green: 'text-green-700', yellow: 'text-yellow-700', orange: 'text-orange-700', red: 'text-red-700' }

export function ScoreBar({ score, grade, color }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className={`font-semibold ${TXT[color]}`}>{grade}</span>
        <span className="font-mono font-bold">{score}/100</span>
      </div>
      <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full ${BAR[color]}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}

export function HypeChips({ flags }) {
  if (!flags?.length) return null
  return (
    <div className="flex flex-wrap gap-1">
      {flags.map((f) => (
        <span key={f} className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
          ⚠ {f}
        </span>
      ))}
    </div>
  )
}
