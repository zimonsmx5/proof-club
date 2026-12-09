import { xray } from '../lib/evidenceScore'

// "Hype X-ray": the text with hype phrases in red and checkable facts in green, each with a small word label
// (never color alone).
export function XRay({ text }) {
  if (!text?.trim()) return null
  const segs = xray(text)
  const hype = segs.filter((s) => s.kind === 'hype').length
  const facts = segs.filter((s) => s.kind === 'fact').length
  return (
    <div className="rounded-md border border-line bg-card p-3">
      <p className="mb-2 flex justify-between font-mono text-xs text-muted">
        <span>HYPE X-RAY</span>
        <span><span className="text-hype">{hype} hype</span> · <span className="text-good">{facts} checkable</span></span>
      </p>
      <p className="leading-8 break-words">
        {segs.map((s, i) => !s.kind ? <span key={i}>{s.text}</span> : (
          <mark key={i} style={{ animationDelay: `${Math.min(i, 10) * 50}ms` }}
            className={`anim-fade rounded-sm border px-1 py-0.5 ${s.kind === 'hype' ? 'border-hype bg-hype/10 text-hype' : 'border-good bg-good/10 text-good'}`}>
            {s.text}
            <span className="ml-1 font-mono text-[10px] tracking-wide uppercase">{s.label}</span>
          </mark>
        ))}
      </p>
    </div>
  )
}
