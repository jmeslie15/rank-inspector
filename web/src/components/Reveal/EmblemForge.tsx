import { TIER_COLORS, TIER_NAMES } from '../../lib/constants'

// Layered hex emblem with counter-rotating dashed rings (design spec §04).
// verdict drives the treatment: 'perfect' = iridescent, 'close' = green pulse,
// 'miss' = red pulse.
export type EmblemVerdict = 'perfect' | 'close' | 'miss'

export default function EmblemForge({
  tier,
  verdict,
  skip,
}: {
  tier: number
  verdict: EmblemVerdict
  skip: boolean
}) {
  const tierColor = TIER_COLORS[tier]
  const glowColor =
    verdict === 'perfect' ? '#7ee8fa' : verdict === 'close' ? 'var(--victory)' : 'var(--blood)'
  const pulseClass = skip
    ? ''
    : verdict === 'close'
      ? 'anim-pulse-green'
      : verdict === 'miss'
        ? 'anim-pulse-red'
        : 'anim-hex-in'
  const bg =
    verdict === 'perfect'
      ? 'linear-gradient(160deg,#1a1420,#100c16)'
      : verdict === 'close'
        ? 'linear-gradient(160deg,#0f2a20,#0a1a15)'
        : 'linear-gradient(160deg,#2a1418,#1a0e10)'

  return (
    <div className="flex flex-col items-center">
      <div
        className={`hex relative flex items-center justify-center ${pulseClass}`}
        style={{ width: 130, height: 130, background: bg }}
        aria-hidden
      >
        {/* outer dashed ring, slow spin */}
        <div
          className="absolute rounded-full"
          style={{
            width: 116,
            height: 116,
            border: `1px dashed ${verdict === 'perfect' ? 'rgba(255,255,255,.35)' : glowColor}`,
            opacity: verdict === 'perfect' ? 1 : 0.5,
            animation: skip ? undefined : 'slowSpin 9s linear infinite',
          }}
        />
        {/* mid hex: iridescent ring for perfect, solid verdict color otherwise */}
        {verdict === 'perfect' ? (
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
            style={{ width: 92, height: 92, background: glowColor }}
          >
            <div
              className="hex relative flex items-center justify-center"
              style={{ width: 84, height: 84, background: bg.includes('#0f2a20') ? '#0c211a' : '#1d1013' }}
            >
              <div
                className="hex absolute"
                style={{
                  width: 62,
                  height: 62,
                  background: `linear-gradient(160deg, ${glowColor}4d, transparent)`,
                  animation: skip ? undefined : 'slowSpinRev 6s linear infinite',
                }}
              />
              <div
                className="w-3.5 h-3.5 rounded-full"
                style={{ background: tierColor, boxShadow: `0 0 14px ${tierColor}` }}
              />
            </div>
          </div>
        )}
      </div>
      <div
        className={`font-display font-bold tracking-[0.06em] text-xl mt-2 ${
          skip ? '' : 'anim-fade-up'
        } ${verdict === 'perfect' ? 'iridescent-text' : ''}`}
        style={{
          color: verdict === 'perfect' ? undefined : tierColor,
          animationDelay: skip ? undefined : '0.3s',
        }}
      >
        {TIER_NAMES[tier].toUpperCase()}
      </div>
    </div>
  )
}
