import { useState } from 'react'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card, Field, Label, Score, Select, TextArea, TextInput } from '../components/ui'
import { SOURCE_OPTIONS } from '../components/QuickTaps'
import { XRay } from '../components/XRay'
import { AskOnce } from '../components/AskOnce'
import { scoreProposal } from '../lib/cards'
import { autodetect, parseTip } from '../lib/autodetect'

const WRONG_IF = [
  'The price drops 20% from today',
  'The next earnings report misses expectations',
  'No progress on the claim in 3 months',
]

// Editable chip: a small labelled input that looks like a tag.
function ChipInput({ label, value, onChange, wide }) {
  return (
    <label className={`flex min-h-11 items-center gap-2 rounded-md border border-line bg-card px-3 ${wide ? 'w-full' : ''}`}>
      <span className="shrink-0 font-mono text-xs text-muted">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}
        className="min-w-0 flex-1 bg-transparent py-2 font-medium focus:outline-none" />
    </label>
  )
}

export function Proposal({ session, update, onNext, onBack }) {
  const p = session.proposal
  const patch = (x) => update({ proposal: { ...p, ...x } })
  const set = (k) => (e) => patch({ [k]: e.target.value })
  const [custom, setCustom] = useState(p.wrongIf && !WRONG_IF.includes(p.wrongIf))
  const detected = autodetect(p.tip || '')

  // Pasting fills everything that can be read from the text; the chips stay editable.
  const onTip = (tip) => {
    const d = autodetect(tip)
    const { asset, claim } = parseTip(tip)
    patch({
      tip, asset: asset || p.asset, hypothesis: claim, sourceUrl: d.url,
      sourceType: d.sourceType || p.sourceType, recent: d.recent || p.recent,
      secondSource: d.secondSource, authorGains: d.authorGains,
    })
  }

  const score = scoreProposal(p)
  const ok = p.asset.trim() && Number(p.amount) > 0 && p.hypothesis.trim()
  const srcLabel = SOURCE_OPTIONS.find((o) => o.value === p.sourceType)?.label

  return (
    <div className="anim-enter space-y-6">
      <StepHeader step={1} title="The tip" onBack={onBack} lead="Paste what your group saw. The app reads it for you." />

      <TextArea rows={5} value={p.tip || ''} onChange={(e) => onTip(e.target.value)}
        placeholder="Paste the tip your group got (caption, message or link)" aria-label="The tip" />

      {p.tip?.trim() && (
        <>
          <XRay text={p.tip} />

          <div className="space-y-2">
            <Label>Read from the tip (tap to edit)</Label>
            <div className="flex flex-wrap gap-2">
              <ChipInput label="ASSET" value={p.asset} onChange={(asset) => patch({ asset })} />
              <span className="flex min-h-11 items-center rounded-md border border-line bg-card px-3 text-sm">
                <span className="mr-2 font-mono text-xs text-muted">SOURCE</span>{srcLabel || 'not found'}
              </span>
            </div>
            <ChipInput wide label="CLAIM" value={p.hypothesis} onChange={(hypothesis) => patch({ hypothesis })} />
          </div>

          <AskOnce detected={detected} value={p} onChange={patch} />

          <div>
            <p className="mb-1.5 text-sm font-medium">I'm wrong if…</p>
            <div className="space-y-2">
              {WRONG_IF.map((w) => (
                <button key={w} type="button" onClick={() => { setCustom(false); patch({ wrongIf: w }) }}
                  className={`min-h-11 w-full rounded-md border px-3 text-left ${!custom && p.wrongIf === w ? 'border-accent bg-accent text-white' : 'border-line bg-card'}`}>
                  {w}
                </button>
              ))}
              <button type="button" onClick={() => { setCustom(true); patch({ wrongIf: '' }) }}
                className={`min-h-11 w-full rounded-md border px-3 text-left ${custom ? 'border-accent bg-accent text-white' : 'border-line bg-card'}`}>
                Something else
              </button>
              {custom && <TextInput autoFocus value={p.wrongIf} onChange={set('wrongIf')} placeholder="Revenue falls below €40m in 2027" />}
            </div>
          </div>

          <Card className="space-y-3">
            <Label>Evidence score of this tip</Label>
            <Score {...score} />
          </Card>

          <details className="rounded-md border border-line bg-card p-4">
            <summary className="min-h-11 cursor-pointer content-center font-medium">Add details (optional)</summary>
            <div className="mt-4 space-y-4">
              <Field label="Proposed by">
                <Select value={p.proposer} onChange={set('proposer')}
                  options={session.group.members.map((m) => ({ value: m, label: m }))} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Type">
                  <Select value={p.assetType} onChange={set('assetType')} options={[
                    { value: 'stock', label: 'Stock' }, { value: 'fund', label: 'Fund' },
                    { value: 'crypto', label: 'Crypto' }, { value: 'other', label: 'Other' }]} />
                </Field>
                <Field label="Amount (€)">
                  <TextInput type="number" inputMode="decimal" min="1" className="font-mono" value={p.amount} onChange={set('amount')} />
                </Field>
              </div>
              <Field label="Source type">
                <Select value={p.sourceType} onChange={set('sourceType')} options={SOURCE_OPTIONS} />
              </Field>
            </div>
          </details>
        </>
      )}

      <BottomBar>
        <Button disabled={!ok} onClick={onNext}>Continue to evidence</Button>
      </BottomBar>
    </div>
  )
}
