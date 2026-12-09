import { Bar, BarChart, Cell, LabelList, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { BottomBar, StepHeader } from '../components/Layout'
import { Button, Card, Euro, Notice } from '../components/ui'
import { riskStats } from '../lib/verdict'

const SCENARIOS = [
  { key: 'pessimistic', label: 'Pessimistic', hint: 'It goes badly.' },
  { key: 'realistic', label: 'Realistic', hint: 'The most likely outcome.' },
  { key: 'optimistic', label: 'Optimistic', hint: 'It goes very well.' },
]

const MONO = 'IBM Plex Mono, monospace'

function Slider({ label, value, min, max, step, onChange, signed }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono font-medium">{signed && value > 0 ? '+' : ''}{value < 0 ? '−' : ''}{Math.abs(value)}%</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full" />
    </label>
  )
}

export function Risk({ session, update, onNext, onBack }) {
  const sc = session.scenarios
  const risk = riskStats(session)
  const remaining = 100 - risk.probSum
  const probsOk = risk.probSum === 100
  const canNext = probsOk || sc.cantEstimate

  const setScenario = (key, field, value) =>
    update({ scenarios: { ...sc, [key]: { ...sc[key], [field]: value } } })

  const data = SCENARIOS.map((s) => ({
    name: s.label,
    eur: Math.round((risk.amount * sc[s.key].returnPct) / 100),
  }))

  return (
    <div className="anim-enter space-y-6">
      <StepHeader step={3} title="Risk simulator" onBack={onBack}
        lead={`Agree on three outcomes for €${risk.amount} in ${session.proposal.asset || 'this asset'}: how much each returns and how likely it is.`} />

      {SCENARIOS.map((s) => (
        <Card key={s.key} className="space-y-1">
          <p className="font-serif text-lg font-semibold">{s.label} <span className="font-sans text-sm font-normal text-muted">{s.hint}</span></p>
          <Slider label="Return" signed min={-100} max={200} step={5} value={sc[s.key].returnPct}
            onChange={(v) => setScenario(s.key, 'returnPct', v)} />
          <Slider label="Probability" min={0} max={100} step={5} value={sc[s.key].prob}
            onChange={(v) => setScenario(s.key, 'prob', v)} />
        </Card>
      ))}

      <Notice tone={probsOk ? 'good' : 'caution'}>
        {probsOk ? 'Probabilities add up to 100%.'
          : remaining > 0 ? <><span className="font-mono">{remaining}%</span> of probability is not assigned yet.</>
          : <><span className="font-mono">{-remaining}%</span> too much. Probabilities must add up to 100%.</>}
      </Notice>

      <Card className="space-y-4">
        <dl className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-sm text-muted">Expected return</dt>
            <dd className="font-mono text-3xl font-semibold">{risk.expectedPct > 0 ? '+' : risk.expectedPct < 0 ? '−' : ''}{Math.abs(risk.expectedPct)}%</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Expected result</dt>
            <dd className="text-3xl font-semibold"><Euro value={risk.expectedEur} signed /></dd>
          </div>
        </dl>
        <p className={`border-t border-line pt-3 ${risk.worstLoss > 0 ? 'font-medium text-hype' : 'text-muted'}`}>
          {risk.worstLoss > 0 ? <>Worst case: you could lose <Euro value={risk.worstLoss} />.</>
            : 'Worst case: no loss. Is that realistic?'}
        </p>
        <div className="h-48" role="img" aria-label="Result in euros for each scenario">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 22, right: 4, left: 0, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6B665C' }} axisLine={{ stroke: '#D9D3C7' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B665C', fontFamily: MONO }} width={48} axisLine={false} tickLine={false}
                tickFormatter={(v) => (v < 0 ? `−€${-v}` : `€${v}`)} />
              <ReferenceLine y={0} stroke="#6B665C" />
              <Bar dataKey="eur" isAnimationActive={false}>
                {data.map((d) => <Cell key={d.name} fill={d.eur < 0 ? '#B3261E' : '#2F6B3F'} />)}
                <LabelList dataKey="eur" position="top" formatter={(v) => (v < 0 ? `−€${-v}` : `€${v}`)}
                  style={{ fontSize: 12, fontFamily: MONO, fill: '#1A1A1A' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-muted">Result in euros per scenario. Green bars are gains, red bars are losses.</p>
      </Card>

      <Card className="space-y-3">
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="h-5 w-5 shrink-0" checked={sc.cantEstimate}
            onChange={(e) => update({ scenarios: { ...sc, cantEstimate: e.target.checked } })} />
          <span className="font-medium">We can't estimate these probabilities</span>
        </label>
        {sc.cantEstimate && (
          <p className="text-sm">
            Then this is a decision under <b>uncertainty</b>, not <b>risk</b>. Under risk you can put numbers on the
            outcomes. Under uncertainty you can't, so invest less or research more.
          </p>
        )}
      </Card>

      <BottomBar>
        {!canNext && <p className="text-center text-sm text-muted">Probabilities must add up to 100%, or tick "We can't estimate".</p>}
        <Button disabled={!canNext} onClick={() => { update({ scenarios: { ...sc, confirmed: true } }); onNext() }}>
          Continue to biases
        </Button>
      </BottomBar>
    </div>
  )
}
