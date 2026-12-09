import { Choice } from './ui'

const YNU = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unknown', label: "Don't know" },
]

const QUESTIONS = [
  ['recent', 'Is it from the last 3 months?'],
  ['secondSource', 'Does a second, independent source confirm it?'],
  ['authorGains', 'Does the author gain if you buy?'],
]

// The 3 quick taps used for both the proposal source and evidence cards.
export function QuickTaps({ value, onChange }) {
  return (
    <div className="space-y-4">
      {QUESTIONS.map(([k, q]) => (
        <div key={k}>
          <p className="mb-1.5 text-sm font-medium">{q}</p>
          <Choice label={q} options={YNU} value={value[k]} onChange={(v) => onChange({ ...value, [k]: v })} />
        </div>
      ))}
    </div>
  )
}

export const SOURCE_OPTIONS = [
  { value: 'tiktok', label: 'TikTok / influencer' },
  { value: 'groupchat', label: 'Group chat / a friend said' },
  { value: 'news', label: 'News article' },
  { value: 'company', label: 'Company report / official filing' },
  { value: 'data', label: 'Data / statistics' },
]
