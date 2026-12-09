// Shared UI pieces — "evidence file" design (see CLAUDE.md → Design rules).

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-accent text-white disabled:bg-line disabled:text-muted',
    secondary: 'border border-accent bg-card text-accent disabled:opacity-50',
    ghost: 'text-accent underline underline-offset-4',
    danger: 'border border-hype bg-card text-hype',
  }
  return (
    <button
      className={`min-h-12 w-full rounded-md px-4 py-3 text-base font-medium transition-opacity active:opacity-80 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Card({ children, className = '' }) {
  return <div className={`rounded-md border border-line bg-card p-4 ${className}`}>{children}</div>
}

// Small section label inside a card.
export function Label({ children, className = '' }) {
  return <p className={`text-sm font-medium text-muted ${className}`}>{children}</p>
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-muted">{hint}</span>}
    </label>
  )
}

const inputCls =
  'w-full min-h-12 rounded-md border border-line bg-card px-3 py-2 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent'

export function TextInput({ className = '', ...props }) {
  return <input className={`${inputCls} ${className}`} {...props} />
}

export function TextArea(props) {
  return <textarea rows={3} className={inputCls} {...props} />
}

export function Select({ options, ...props }) {
  return (
    <select className={inputCls} {...props}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

// Segmented control: one option selected.
export function Choice({ options, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex overflow-hidden rounded-md border border-line">
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-11 flex-1 px-2 text-sm font-medium ${i > 0 ? 'border-l border-line' : ''} ${
            value === o.value ? 'bg-accent text-white' : 'bg-card text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export const GRADE_COLOR = { green: 'good', yellow: 'caution', orange: 'hype', red: 'hype' }
const BAR = { good: 'bg-good', caution: 'bg-caution', hype: 'bg-hype' }
const NUM = { good: 'text-good', caution: 'text-caution', hype: 'text-hype' }

// Large mono number, thin bar underneath, grade in words (never color alone).
export function Score({ score, grade, color, size = 'lg' }) {
  const c = GRADE_COLOR[color]
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className={`font-mono font-semibold leading-none ${NUM[c]} ${size === 'lg' ? 'text-5xl' : 'text-3xl'}`}>
          {score}
        </span>
        <span className="text-right text-sm">
          <span className="font-medium">{grade}</span>
          <span className="font-mono text-muted"> · out of 100</span>
        </span>
      </div>
      <div className="mt-2 h-1 w-full bg-line">
        <div className={`h-full ${BAR[c]}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  )
}

export function HypeChips({ flags }) {
  if (!flags?.length) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {flags.map((f) => (
        <span key={f} className="rounded-sm border border-hype px-2 py-0.5 text-xs font-medium text-hype">
          Hype: {f}
        </span>
      ))}
    </div>
  )
}

// Calm notice with a colored left rule and a word label; text stays ink for contrast.
export function Notice({ tone = 'caution', title, children }) {
  const rule = { caution: 'border-caution', hype: 'border-hype', good: 'border-good', info: 'border-accent' }[tone]
  return (
    <div className={`border-l-4 ${rule} bg-card py-3 pr-3 pl-4`}>
      {title && <p className="font-medium">{title}</p>}
      <div className="text-sm">{children}</div>
    </div>
  )
}

export function Euro({ value, signed = false }) {
  const sign = value < 0 ? '−' : signed && value > 0 ? '+' : ''
  return <span className="font-mono">{sign}€{Math.abs(value)}</span>
}

// Sets every number, %, € amount and date inside running text in the mono font (design rule).
const NUM_RE = /([−-]?€?\d(?:[\d.,]*\d)?(?:%|m\b)?(?:\/\d+)?)/g
export function MonoNums({ children }) {
  if (typeof children !== 'string') return children
  return children.split(NUM_RE).map((part, i) =>
    i % 2 ? <span key={i} className="font-mono">{part}</span> : part)
}

export const STAMP = {
  research: { color: 'text-caution border-caution', border: 'border-caution', word: 'RESEARCH MORE' },
  dont: { color: 'text-hype border-hype', border: 'border-hype', word: "DON'T INVEST" },
  smaller: { color: 'text-caution border-caution', border: 'border-caution', word: 'INVEST LESS' },
  go: { color: 'text-good border-good', border: 'border-good', word: 'GO AHEAD' },
}

// Rubber stamp for a verdict result. size "lg" on the verdict, "sm" in lists.
export function Stamp({ result, size = 'lg' }) {
  const st = STAMP[result]
  // Small stamps keep ink text (amber is too light for small text) and show the result color in the border.
  const cls = size === 'lg'
    ? `mx-auto my-6 border-4 px-5 py-3 text-3xl tracking-wider ${st.color}`
    : `shrink-0 whitespace-nowrap border-2 px-2 py-0.5 text-xs tracking-wide text-ink ${st.border}`
  return <div className={`w-fit -rotate-2 border-double text-center font-mono font-semibold ${cls}`}>{st.word}</div>
}
