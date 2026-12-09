import { Choice } from './ui'

const YNU = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unknown', label: "Don't know" },
]

// The 3 quick taps used for both the proposal source and evidence cards.
export function QuickTaps({ value, onChange }) {
  const set = (k) => (v) => onChange({ ...value, [k]: v })
  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1 text-sm font-semibold text-slate-700">Is it from the last 3 months?</p>
        <Choice options={YNU} value={value.recent} onChange={set('recent')} />
      </div>
      <div>
        <p className="mb-1 text-sm font-semibold text-slate-700">Does a second, independent source confirm it?</p>
        <Choice options={YNU} value={value.secondSource} onChange={set('secondSource')} />
      </div>
      <div>
        <p className="mb-1 text-sm font-semibold text-slate-700">Does the author gain if you buy?</p>
        <Choice options={YNU} value={value.authorGains} onChange={set('authorGains')} />
      </div>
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
