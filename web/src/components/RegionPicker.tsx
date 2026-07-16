import { REGIONS } from '../lib/constants'

export default function RegionPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: string | null
  onChange: (region: string) => void
  disabled?: boolean
}) {
  return (
    <div className="case-card p-2">
      <div className="text-[10px] uppercase tracking-widest text-dim px-1 pb-1.5 font-display">
        Region
      </div>
      <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Region">
        {REGIONS.map((r) => {
          const active = value === r.id
          return (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onChange(r.id)}
              className={`px-2 py-1.5 rounded border text-xs font-medium transition-colors text-left ${
                active
                  ? 'border-teal text-teal bg-teal/10'
                  : 'border-line text-dim hover:text-ink hover:border-dim'
              }`}
            >
              <span className="mr-1">{r.icon}</span>
              {r.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
