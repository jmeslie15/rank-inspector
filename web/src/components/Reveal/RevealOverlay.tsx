import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useGameStore } from '../../state/gameStore'
import { REGIONS, TIER_NAMES } from '../../lib/constants'
import { isBullseye } from '../../lib/scoring'
import { playBullseye, playMiss } from '../../lib/sound'
import EmblemForge from './EmblemForge'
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
  const bullseye = isBullseye(points.rank, points.region)
  const verdict = bullseye ? 'BULLSEYE' : diff === 0 ? 'EXACT TIER' : diff === 1 ? 'CLOSE' : 'DECEIVED'
  const verdictColor = bullseye || diff === 0 ? 'text-gold' : diff === 1 ? 'text-teal' : 'text-blood'
  const total = useCountUp(points.total, 900, skip ? 0 : 1400, skip)
  const isLast = puzzle ? currentIndex + 1 >= puzzle.games.length : false
  const regionLabel = REGIONS.find((r) => r.id === answer.superRegion)?.label ?? answer.superRegion

  useEffect(() => {
    const t = setTimeout(() => (bullseye ? playBullseye() : diff >= 2 ? playMiss() : undefined), 600)
    return () => clearTimeout(t)
  }, [bullseye, diff])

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
          className="case-card w-full max-w-md p-6 text-center space-y-4"
          initial={skip ? false : { scale: 0.92, y: 16 }}
          animate={{
            scale: 1,
            y: 0,
            x: skip || diff < 2 ? 0 : [0, -7, 7, -4, 4, 0], // glitch shake on a big miss
          }}
          transition={{ x: { delay: 0.9, duration: 0.4 } }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-[10px] uppercase tracking-widest text-dim font-display">
            Verdict — Case {currentIndex + 1}
          </div>

          <EmblemForge tier={answer.tier} delay={skip ? 0 : 0.35} skip={skip} />

          <motion.div
            initial={skip ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: skip ? 0 : 0.9 }}
          >
            <div className={`font-display font-bold text-2xl tracking-widest ${verdictColor}`}>
              {verdict}
              {bullseye && ' 🎯'}
            </div>
            <div className="text-sm text-dim mt-1">
              {answer.tierName} {answer.division} · {regionLabel}
              <span className="mx-1">·</span>
              you said {TIER_NAMES[record.guessedTier]}
              {points.region > 0 ? ' 🌍' : ''}
            </div>
          </motion.div>

          <motion.div
            className="font-display font-bold text-4xl text-ink font-tabular"
            initial={skip ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: skip ? 0 : 1.3 }}
          >
            +{total}
            <span className="text-base text-dim"> pts</span>
            <div className="text-[11px] font-body font-normal text-dim mt-0.5">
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
            className="w-full py-3 rounded font-display font-bold tracking-widest border border-teal text-teal hover:bg-teal hover:text-bg transition-colors"
            initial={skip ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: skip ? 0 : 2.0 }}
          >
            {isLast ? 'CLOSE THE CASE' : 'NEXT CASE →'}
          </motion.button>
          {!skip && (
            <button
              type="button"
              className="text-[11px] text-dim hover:text-ink"
              onClick={() => setSkipped(true)}
            >
              skip animation
            </button>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
