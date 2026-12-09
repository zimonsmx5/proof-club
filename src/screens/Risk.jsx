import { Bar, BarChart, Cell, LabelList, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Button, Card } from '../components/ui'
import { riskStats } from '../lib/verdict'

const SCENARIOS = [
  { key: 'pessimistic', label: '😟 Pessimistic', hint: 'What if it goes badly?' },
  { key: 'realistic', label: '😐 Realistic', hint: 'Most likely outcome' },
  { key: 'optimistic', label: '😀 Optimistic', hint: 'What if it goes really well?' },
]

function Slider({ label, value, min, max, step, onChange, suffix = '%' }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono font-bold">{value > 0 && suffix === '%' && min < 0 ? '+' : ''}{value}{suffix}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="h-8 w-full accent-indigo-600" />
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
    name: s.label.split(' ')[1],
    eur: Math.round((risk.amount * sc[s.key].returnPct) / 100),
  }))

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">📉 Risk simulator</h2>
      <p className="text-sm text-slate-600">
        You invest <b>€{risk.amount}</b> in {session.proposal.asset}. Agree as a group on three scenarios: how much
        it could return, and how likely each one is.
      </p>

      {SCENARIOS.map((s) => (
        <Card key={s.key} className="space-y-2">
          <p className="font-semibold">{s.label} <span className="text-sm font-normal text-slate-500">· {s.hint}</span></p>
          <Slider label="Return" min={-100} max={200} step={5} value={sc[s.key].returnPct}
            onChange={(v) => setScenario(s.key, 'returnPct', v)} />
          <Slider label="Probability" min={0} max={100} step={5} value={sc[s.key].prob}
            onChange={(v) => setScenario(s.key, 'prob', v)} />
        </Card>
      ))}

      <p className={`rounded-xl p-3 text-center font-semibold ${
        probsOk ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-900'}`}>
        {probsOk ? '✔ Probabilities add up to 100%'
          : remaining > 0 ? `${remaining}% of probability left to assign`
          : `${-remaining}% too much: probabilities must add up to 100%`}
      </p>

      <Card className="space-y-2">
        <div className="grid grid-cols-2 gap-2 text-center">
          <div>
            <p className="text-xs font-semibold text-slate-500">EXPECTED RETURN</p>
            <p className="text-2xl font-extrabold">{risk.expectedPct > 0 ? '+' : ''}{risk.expectedPct}%</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">EXPECTED RESULT</p>
            <p className="text-2xl font-extrabold">{risk.expectedEur >= 0 ? '+' : '−'}€{Math.abs(risk.expectedEur)}</p>
          </div>
        </div>
        {risk.worstLoss > 0 ? (
          <p className="text-center font-bold text-red-600">Worst case: you could lose €{risk.worstLoss}</p>
        ) : (
          <p className="text-center text-sm text-slate-500">Worst case: no loss (are you sure?)</p>
        )}
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 8, left: 0, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} width={44} tickFormatter={(v) => `€${v}`} />
              <ReferenceLine y={0} stroke="#64748b" />
              <Bar dataKey="eur" radius={[4, 4, 0, 0]}>
                {data.map((d) => <Cell key={d.name} fill={d.eur < 0 ? '#dc2626' : '#16a34a'} />)}
                <LabelList dataKey="eur" position="top" formatter={(v) => `€${v}`} style={{ fontSize: 12 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-center text-xs text-slate-500">Result in € for each scenario</p>
      </Card>

      <Card className="space-y-2">
        <label className="flex min-h-12 items-center gap-3">
          <input type="checkbox" className="h-6 w-6 accent-indigo-600" checked={sc.cantEstimate}
            onChange={(e) => update({ scenarios: { ...sc, cantEstimate: e.target.checked } })} />
          <span className="font-semibold">We can't estimate these probabilities</span>
        </label>
        {sc.cantEstimate && (
          <p className="rounded-xl bg-sky-50 p-3 text-sm text-sky-900">
            That makes this a decision under <b>uncertainty</b>, not <b>risk</b>. Under risk you can put numbers on
            the possible outcomes; under uncertainty you can't — so the smart move is to invest less or research more.
          </p>
        )}
      </Card>

      <Button disabled={!canNext} onClick={() => { update({ scenarios: { ...sc, confirmed: true } }); onNext() }}>
        Next: Biases →
      </Button>
      {!canNext && <p className="text-center text-sm text-slate-500">Probabilities must add up to 100% (or tick "We can't estimate").</p>}
      <Button variant="ghost" onClick={onBack}>← Back</Button>
    </div>
  )
}
