import { TIER_NAMES } from '../../lib/constants'

// Layered hex emblem with counter-rotating dashed rings (design spec §04).
// The verdict grade drives every color in the emblem, matching the share
// emojis: perfect = iridescent, close (1 off) = green, off (2 off) = amber,
// miss (3+) = red. The breathing glow uses drop-shadow because clip-path
// clips box-shadows.
export type EmblemVerdict = 'perfect' | 'close' | 'off' | 'miss'

const GRADE = {
  close: {
    glow: '#35c98c',
    pulse: 'anim-pulse-green',
    outerBg: 'linear-gradient(160deg,#0f2a20,#0a1a15)',
    innerBg: '#0c211a',
  },
  off: {
    glow: '#e8b23a',
    pulse: 'anim-pulse-amber',
    outerBg: 'linear-gradient(160deg,#2a2114,#1a150e)',
    innerBg: '#211a0c',
  },
  miss: {
    glow: '#e5484d',
    pulse: 'anim-pulse-red',
    outerBg: 'linear-gradient(160deg,#2a1418,#1a0e10)',
    innerBg: '#1d1013',
  },
} as const

export default function EmblemForge({
  tier,
  verdict,
  skip,
}: {
  tier: number
  verdict: EmblemVerdict
  skip: boolean
}) {
  const perfect = verdict === 'perfect'
  const grade = perfect ? null : GRADE[verdict]
  const pulseClass = skip ? '' : perfect ? 'anim-pulse-perfect' : grade!.pulse
  // reduced-motion / skipped reveals still get a static verdict-colored glow —
  // the color feedback must land even with animation off
  const staticGlow = skip
    ? `drop-shadow(0 0 14px ${perfect ? 'rgba(126,232,250,.5)' : `${grade!.glow}99`})`
    : undefined

  return (
    <div className="flex flex-col items-center">
      <div
        className={`hex relative flex items-center justify-center ${pulseClass}`}
        style={{
          width: 130,
          height: 130,
          background: perfect ? 'linear-gradient(160deg,#1a1420,#100c16)' : grade!.outerBg,
          filter: staticGlow,
        }}
        aria-hidden
      >
        {/* outer dashed ring, slow spin */}
        <div
          className="absolute rounded-full"
          style={{
            width: 116,
            height: 116,
            border: `1px dashed ${perfect ? 'rgba(255,255,255,.35)' : grade!.glow}`,
            opacity: perfect ? 1 : 0.5,
            animation: skip ? undefined : 'slowSpin 9s linear infinite',
          }}
        />
        {/* mid hex ring: iridescent for perfect, grade color otherwise */}
        {perfect ? (
          <div
            className="hex iridescent-gradient flex items-center justify-center"
            style={{ width: 96, height: 96 }}
          >
            <div
              className="hex relative flex items-center justify-center"
              style={{ width: 88, height: 88, background: '#12101a' }}
            >
              <div
                className="absolute rounded-full"
                style={{
                  width: 64,
                  height: 64,
                  border: '1px dashed rgba(255,255,255,.35)',
                  animation: skip ? undefined : 'slowSpinRev 6s linear infinite',
                }}
              />
              <div
                className="relative z-10 w-4 h-4 rounded-full"
                style={{
                  background: 'radial-gradient(circle,#fff,#7ee8fa)',
                  boxShadow: '0 0 18px #7ee8fa, 0 0 30px #ff6ec7',
                }}
              />
            </div>
          </div>
        ) : (
          <div
            className="hex flex items-center justify-center"
            style={{ width: 92, height: 92, background: grade!.glow }}
          >
            <div
              className="hex relative flex items-center justify-center"
              style={{ width: 84, height: 84, background: grade!.innerBg }}
            >
              <div
                className="hex absolute"
                style={{
                  width: 62,
                  height: 62,
                  background: `linear-gradient(160deg, ${grade!.glow}4d, transparent)`,
                  animation: skip ? undefined : 'slowSpinRev 6s linear infinite',
                }}
              />
              <div
                className="w-3.5 h-3.5 rounded-full"
                style={{ background: grade!.glow, boxShadow: `0 0 14px ${grade!.glow}` }}
              />
            </div>
          </div>
        )}
      </div>
      <div
        className={`font-display font-bold tracking-[0.06em] text-xl mt-2 ${
          skip ? '' : 'anim-fade-up'
        } ${perfect ? 'iridescent-text' : ''}`}
        style={{
          color: perfect ? undefined : grade!.glow,
          animationDelay: skip ? undefined : '0.3s',
        }}
      >
        {TIER_NAMES[tier].toUpperCase()}
      </div>
    </div>
  )
}
