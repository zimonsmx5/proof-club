import { Button, Card, Field, HypeChips, ScoreBar, Select, TextArea, TextInput } from '../components/ui'
import { QuickTaps, SOURCE_OPTIONS } from '../components/QuickTaps'
import { scoreCard } from './Evidence'
import { proposalHype } from '../lib/verdict'

// The pitch itself becomes the first "For" evidence card.
export function proposalCard(p) {
  return {
    id: 'proposal', author: p.proposer, side: 'for',
    text: [p.hypothesis, p.reason].filter(Boolean).join(' — '),
    wrongIf: p.wrongIf, url: p.sourceUrl, sourceType: p.sourceType,
    recent: p.recent || 'unknown', secondSource: p.secondSource || 'unknown', authorGains: p.authorGains || 'unknown',
  }
}

export function scoreProposal(p) {
  return scoreCard(proposalCard(p))
}

export function Proposal({ session, update, onNext, onBack }) {
  const p = session.proposal
  const set = (k) => (e) => update({ proposal: { ...p, [k]: e.target.value } })
  const score = scoreProposal(p)
  const hype = proposalHype(p)
  const ok = p.asset.trim() && Number(p.amount) > 0 && p.hypothesis.trim()

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">💡 Investment proposal</h2>
      <Card className="space-y-4">
        <Field label="Who proposes it?">
          <Select value={p.proposer} onChange={set('proposer')}
            options={session.group.members.map((m) => ({ value: m, label: m }))} />
        </Field>
        <Field label="Asset (what to buy)">
          <TextInput value={p.asset} onChange={set('asset')} placeholder="e.g. NEXA, an S&P 500 index fund" />
        </Field>
        <Field label="Asset type">
          <Select value={p.assetType} onChange={set('assetType')} options={[
            { value: 'stock', label: 'Stock' }, { value: 'fund', label: 'Fund' },
            { value: 'crypto', label: 'Crypto' }, { value: 'other', label: 'Other' }]} />
        </Field>
        <Field label="Amount (€)">
          <TextInput type="number" inputMode="decimal" min="1" value={p.amount} onChange={set('amount')} />
        </Field>
        <Field label="It will go up because…">
          <TextArea value={p.hypothesis} onChange={set('hypothesis')} placeholder="…revenue grew 20% last year" />
        </Field>
        <Field label="I'm wrong if…" hint="A testable hypothesis says what would prove it wrong.">
          <TextArea value={p.wrongIf} onChange={set('wrongIf')} placeholder="…next quarter's revenue falls" />
        </Field>
        <Field label="Why invest in this now?">
          <TextArea value={p.reason} onChange={set('reason')} />
        </Field>
        <Field label="Source link (optional)">
          <TextInput type="url" value={p.sourceUrl} onChange={set('sourceUrl')} placeholder="https://…" />
        </Field>
        {!p.sourceUrl && (
          <Field label="…or source type">
            <Select value={p.sourceType} onChange={set('sourceType')} options={SOURCE_OPTIONS} />
          </Field>
        )}
        <QuickTaps
          value={{ recent: p.recent, secondSource: p.secondSource, authorGains: p.authorGains }}
          onChange={(v) => update({ proposal: { ...p, ...v } })}
        />
      </Card>

      <Card className="sticky bottom-2 space-y-2 border-2 border-indigo-100">
        <p className="text-sm font-semibold text-slate-700">Evidence score of this pitch (live)</p>
        <ScoreBar {...score} />
        <HypeChips flags={hype} />
      </Card>

      <Button disabled={!ok} onClick={onNext}>Next: Evidence room →</Button>
      {!ok && <p className="text-center text-sm text-slate-500">Fill in asset, amount and "It will go up because".</p>}
      <Button variant="ghost" onClick={onBack}>← Back</Button>
    </div>
  )
}
