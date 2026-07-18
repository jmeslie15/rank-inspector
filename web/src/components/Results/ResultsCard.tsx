import { motion } from 'framer-motion'
import { useGameStore } from '../../state/gameStore'
import { accuracyTitle } from '../../lib/scoring'
import { bullseyeCount, totalScore } from '../../lib/share'
import { MAX_DAILY, REGIONS, TIER_COLORS } from '../../lib/constants'
import { downloadResultsCard } from '../../lib/exportImage'
import ShareButton from './ShareButton'
import EmojiGrid from './EmojiGrid'
import Countdown from './Countdown'

export default function ResultsCard() {
  const puzzle = useGameStore((s) => s.puzzle)
  const records = useGameStore((s) => s.records)
  if (!puzzle) return null

  const total = totalScore(records)
  const title = accuracyTitle(total)
  const bullseyes = bullseyeCount(records)

  return (
    <motion.div
      className="max-w-md mx-auto space-y-4 pt-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="case-card p-6 space-y-4 text-center">
        <div className="text-[10px] uppercase tracking-widest text-dim font-display">
          Case File #{puzzle.puzzleId} — Closed
        </div>
        <div>
          <span className="font-display font-bold text-5xl text-ink font-tabular">{total}</span>
          <span className="font-display text-dim text-xl"> / {MAX_DAILY}</span>
        </div>
        <div className="font-display font-bold text-xl tracking-widest text-teal">
          {title.toUpperCase()}
        </div>
        {bullseyes >= 3 && (
          <div className="iridescent-text font-display font-bold tracking-wider">
            🎯 TRIPLE BULLSEYE 🎯
          </div>
        )}

        <div className="flex justify-center">
          <EmojiGrid records={records} />
        </div>

        {/* per-game breakdown */}
        <div className="text-left space-y-1.5 border-t border-line pt-4">
          {records.map((r, i) => {
            const a = r.result.answer
            const regionLabel = REGIONS.find((x) => x.id === a.superRegion)?.label ?? a.superRegion
            return (
              <div key={r.gameKey} className="flex items-center justify-between text-sm">
                <span className="text-dim font-mono">G{i + 1}</span>
                <span className="font-medium" style={{ color: TIER_COLORS[a.tier] }}>
                  {a.tierName} {a.division}
                </span>
                <span className="text-dim text-xs">{regionLabel}</span>
                <span className="font-mono font-tabular">+{r.result.points.total}</span>
              </div>
            )
          })}
        </div>

        <ShareButton puzzleId={puzzle.puzzleId} records={records} />
        <button
          type="button"
          onClick={() => downloadResultsCard(puzzle.puzzleId, records)}
          className="w-full py-2 rounded font-display tracking-widest border border-line text-dim hover:text-ink hover:border-dim transition-colors text-sm"
        >
          SAVE IMAGE
        </button>
        <Countdown />
      </div>
    </motion.div>
  )
}
