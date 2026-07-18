import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useGameStore } from '../../state/gameStore'
import { REGIONS, TIER_NAMES } from '../../lib/constants'
import { playBullseye, playMiss } from '../../lib/sound'
import { haptics } from '../../lib/haptics'
import EmblemForge, { type EmblemVerdict } from './EmblemForge'
import CommunityBar from './CommunityBar'
import { useCountUp } from './useCountUp'

export default function RevealOverlay() {
  const records = useGameStore((s) => s.records)
  const advance = useGameStore((s) => s.advance)
  const currentIndex = useGameStore((s) => s.currentIndex)
  const puzzle = useGameStore((s) => s.puzzle)
  const reduced = useReducedMotion()
  const [skipped, setSkipped] = useState(false)
  const skip = skipped || !!reduced

  const record = records[records.length - 1]
  const { answer, points, community } = record.result
  const diff = Math.abs(record.guessedTier - answer.tier)
  const perfect = diff === 0 // exact rank read — the celebration treatment
  const bullseye = perfect && points.region === 25
  const emblemVerdict: EmblemVerdict =
    perfect ? 'perfect' : diff === 1 ? 'close' : diff === 2 ? 'off' : 'miss'
  const verdict = bullseye
    ? 'PERFECT READ'
    : perfect
      ? 'EXACT TIER'
      : diff === 1
        ? 'CLOSE'
        : diff === 2
          ? 'OFF THE MARK'
          : 'DECEIVED'
  const verdictColor =
    perfect
      ? 'iridescent-text'
      : diff === 1
        ? 'text-victory'
        : diff === 2
          ? 'text-[#e8b23a]'
          : 'text-blood'
  const total = useCountUp(points.total, 900, skip ? 0 : 1400, skip)
  const isLast = puzzle ? currentIndex + 1 >= puzzle.games.length : false
  const regionLabel = REGIONS.find((r) => r.id === answer.superRegion)?.label ?? answer.superRegion

  useEffect(() => {
    const t = setTimeout(() => {
      if (perfect) {
        playBullseye()
        haptics.perfect()
      } else if (diff >= 3) {
        // full "deceived" sting reserved for real misses; amber (2 off) stays quiet
        playMiss()
        haptics.miss()
      }
    }, 600)
    return () => clearTimeout(t)
  }, [perfect, diff])

  const stage = (delay: number) =>
    skip ? {} : ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay } } as const)

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={() => setSkipped(true)}
        role="dialog"
        aria-modal="true"
        aria-label="Reveal"
      >
        <motion.div
          className={`relative w-full max-w-md rounded-lg ${perfect ? '' : 'border'} ${
            emblemVerdict === 'close'
              ? 'border-victory/40'
              : emblemVerdict === 'off'
                ? 'border-[#e8b23a]/40'
                : emblemVerdict === 'miss'
                  ? 'border-blood/40'
                  : ''
          }`}
          style={{ background: 'linear-gradient(180deg,#161c25,#0d1218)' }}
          initial={skip ? false : { scale: 0.92, y: 16 }}
          animate={{
            scale: 1,
            y: 0,
            x: skip || diff < 3 ? 0 : [0, -7, 7, -4, 4, 0], // glitch shake on a real miss only
          }}
          transition={{ x: { delay: 0.9, duration: 0.4 } }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* iridescent border + shimmer, perfect reads only */}
          {perfect && !skip && <div className="iridescent-border" />}
          {perfect && skip && <div className="iridescent-border" style={{ animation: 'none' }} />}

          <div className="relative p-6 sm:p-8 text-center space-y-4 overflow-hidden rounded-lg">
            {perfect && !skip && <div className="perfect-shimmer" />}

            <div className="font-mono text-[11px] tracking-[0.16em] text-faint">
              VERDICT — CASE {currentIndex + 1}
            </div>

            <EmblemForge tier={answer.tier} verdict={emblemVerdict} skip={skip} />

            <motion.div {...stage(0.4)}>
              <div className={`font-display font-bold text-3xl tracking-[0.05em] ${verdictColor}`}>
                {verdict}
                {bullseye && ' 🎯'}
              </div>
              <div className="font-mono text-[13px] text-dim mt-2">
                {answer.tierName} {answer.division} · {regionLabel} · you said{' '}
                {TIER_NAMES[record.guessedTier]}
                {points.region > 0 ? ' 🌍' : ''}
              </div>
            </motion.div>

            <motion.div
              className="font-display font-bold text-4xl text-ink font-tabular"
              {...stage(0.6)}
            >
              +{total}
              <span className="text-base text-faint font-medium"> pts</span>
              <div className="text-[11px] font-mono font-normal text-dim mt-1">
                rank {points.rank} · region {points.region}
              </div>
            </motion.div>

            {community && (
              <CommunityBar
                community={community}
                guessedTier={record.guessedTier}
                trueTier={answer.tier}
                delay={skip ? 0 : 1.7}
                skip={skip}
              />
            )}

            <motion.button
              type="button"
              onClick={advance}
              className={`relative w-full py-3.5 rounded font-display font-bold tracking-[0.08em] overflow-hidden transition-transform active:scale-[0.98] ${
                perfect
                  ? 'iridescent-text border-2 border-white/50'
                  : 'text-teal border-2 border-teal/50 hover:bg-teal/10'
              }`}
              {...stage(1.0)}
            >
              {isLast ? 'CLOSE THE CASE' : 'NEXT CASE →'}
              {!skip && !perfect && <span className="shimmer-band" />}
            </motion.button>
            {!skip && (
              <button
                type="button"
                className="text-[11px] font-mono text-faint hover:text-ink"
                onClick={() => setSkipped(true)}
              >
                skip animation
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
