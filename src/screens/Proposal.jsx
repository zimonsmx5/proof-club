import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card, Field, HypeChips, Label, Score, Select, TextArea, TextInput } from '../components/ui'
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
  const noSource = !p.sourceUrl.trim() && ['tiktok', 'groupchat'].includes(p.sourceType)

  return (
    <div className="space-y-6">
      <StepHeader step={1} title="The proposal" onBack={onBack}
        lead="Write down what you want to buy and why, in a way the group can check later." />

      <Card className="space-y-5">
        <Field label="Proposed by">
          <Select value={p.proposer} onChange={set('proposer')}
            options={session.group.members.map((m) => ({ value: m, label: m }))} />
        </Field>
        <Field label="Asset">
          <TextInput value={p.asset} onChange={set('asset')} placeholder="Company, fund or coin name" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select value={p.assetType} onChange={set('assetType')} options={[
              { value: 'stock', label: 'Stock' }, { value: 'fund', label: 'Fund' },
              { value: 'crypto', label: 'Crypto' }, { value: 'other', label: 'Other' }]} />
          </Field>
          <Field label="Amount (€)">
            <TextInput type="number" inputMode="decimal" min="1" className="font-mono" value={p.amount}
              onChange={set('amount')} />
          </Field>
        </div>
      </Card>

      <Card className="space-y-5">
        <Field label="It will go up because…">
          <TextArea value={p.hypothesis} onChange={set('hypothesis')} placeholder="Revenue grew 20% last year and…" />
        </Field>
        <Field label="I'm wrong if…" hint="A hypothesis you can test says what would prove it wrong.">
          <TextArea value={p.wrongIf} onChange={set('wrongIf')} placeholder="Next quarter's revenue falls" />
        </Field>
        <Field label="Why buy it now?">
          <TextArea value={p.reason} onChange={set('reason')} />
        </Field>
        <HypeChips flags={hype} />
      </Card>

      <Card className="space-y-5">
        <Label>Where did this idea come from?</Label>
        <Field label="Source link">
          <TextInput type="url" value={p.sourceUrl} onChange={set('sourceUrl')} placeholder="https://" />
        </Field>
        {!p.sourceUrl && (
          <Field label="No link? Pick the source type">
            <Select value={p.sourceType} onChange={set('sourceType')} options={SOURCE_OPTIONS} />
          </Field>
        )}
        <QuickTaps
          value={{ recent: p.recent, secondSource: p.secondSource, authorGains: p.authorGains }}
          onChange={(v) => update({ proposal: { ...p, ...v } })}
        />
      </Card>

      <Card className="space-y-3">
        <Label>Evidence score of this pitch</Label>
        <Score {...score} />
        {noSource && <p className="text-sm">Your pitch has no source we can check.</p>}
        {hype.length > 0 && <p className="text-sm">Hype language lowers the score. See the flags above.</p>}
      </Card>

      <BottomBar>
        {!ok && <p className="text-center text-sm text-muted">Fill in asset, amount and "It will go up because".</p>}
        <Button disabled={!ok} onClick={onNext}>Continue to evidence</Button>
      </BottomBar>
    </div>
  )
}
