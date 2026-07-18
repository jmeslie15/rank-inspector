import { motion } from 'framer-motion'
import { TIER_COLORS, TIER_NAMES } from '../lib/constants'
import { haptics } from '../lib/haptics'

// The signature control: a vertical ladder from Iron (bottom) to Challenger
// (top). Click a notch or use arrow keys; the handle springs between notches.
export default function RankDial({
  value,
  onChange,
  disabled = false,
}: {
  value: number
  onChange: (tier: number) => void
  disabled?: boolean
}) {
  const set = (t: number) => {
    if (t !== value) haptics.tick()
    onChange(t)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (disabled) return
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault()
      set(Math.min(9, value + 1))
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault()
      set(Math.max(0, value - 1))
    }
  }

  // top row = Challenger (9), bottom row = Iron (0)
  const tiers = [...TIER_NAMES.keys()].reverse()

  return (
    <div
      role="slider"
      aria-label="Rank tier"
      aria-valuemin={0}
      aria-valuemax={9}
      aria-valuenow={value}
      aria-valuetext={TIER_NAMES[value]}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKey}
      className="case-card p-2 select-none outline-none focus-visible:ring-1 focus-visible:ring-gold"
    >
      <div className="text-[10px] uppercase tracking-widest text-dim px-1 pb-1 font-display">
        Rank Dial
      </div>
      <div className="relative flex flex-col gap-0.5">
        {tiers.map((t) => {
          const active = t === value
          return (
            <button
              key={t}
              type="button"
              disabled={disabled}
              onClick={() => set(t)}
              className="relative flex items-center gap-2 px-2 py-[7px] rounded text-left transition-transform active:scale-95"
              style={{
                background: active ? `${TIER_COLORS[t]}26` : undefined,
              }}
            >
              {active && (
                <motion.span
                  layoutId="dial-handle"
                  transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  className="absolute inset-0 rounded border pointer-events-none"
                  style={{ borderColor: TIER_COLORS[t] }}
                />
              )}
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  background: TIER_COLORS[t],
                  opacity: active ? 1 : t <= value ? 0.65 : 0.25,
                  boxShadow: active ? `0 0 8px ${TIER_COLORS[t]}` : undefined,
                }}
              />
              <span
                className={`font-display text-xs tracking-wide ${
                  active ? 'font-bold' : 'text-dim'
                }`}
                style={{ color: active ? TIER_COLORS[t] : undefined }}
              >
                {TIER_NAMES[t]}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
