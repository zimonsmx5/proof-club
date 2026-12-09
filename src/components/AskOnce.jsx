import { Choice } from './ui'
import { SOURCE_OPTIONS } from './QuickTaps'

// Asks only what could not be detected from the text, one tap each.
export function AskOnce({ detected, value, onChange }) {
  return (
    <>
      {!detected.sourceType && (
        <div>
          <p className="mb-1.5 text-sm font-medium">We can't tell where this is from. Where did you see it?</p>
          <div className="flex flex-wrap gap-2">
            {SOURCE_OPTIONS.map((o) => (
              <button key={o.value} type="button" onClick={() => onChange({ sourceType: o.value })}
                className={`min-h-11 rounded-md border px-3 text-sm ${value.sourceType === o.value ? 'border-accent bg-accent text-white' : 'border-line bg-card'}`}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {!detected.recent && (
        <div>
          <p className="mb-1.5 text-sm font-medium">No date found. Is it from the last 3 months?</p>
          <Choice label="Recent" value={value.recent} onChange={(recent) => onChange({ recent })}
            options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }, { value: 'unknown', label: "Don't know" }]} />
        </div>
      )}
    </>
  )
}
