import { motion } from 'framer-motion'
import type { Community } from '../../lib/types'
import { TIER_COLORS, TIER_NAMES } from '../../lib/constants'

export default function CommunityBar({
  community,
  guessedTier,
  trueTier,
  delay,
  skip,
}: {
  community: Community
  guessedTier: number
  trueTier: number
  delay: number
  skip: boolean
}) {
  const max = Math.max(1, ...community.tierHistogram)
  return (
    <motion.div
      initial={skip ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="w-full"
    >
      <div className="text-[10px] uppercase tracking-widest text-dim mb-1 font-display">
        Community — {community.exactPct}% exact · {community.n.toLocaleString()} inspectors
      </div>
      <div className="flex items-end gap-1 h-14">
        {community.tierHistogram.map((n, t) => (
          <div key={t} className="flex-1 flex flex-col items-center gap-0.5">
            <motion.div
              className="w-full rounded-sm"
              style={{ background: TIER_COLORS[t], opacity: t === trueTier ? 1 : 0.4 }}
              initial={skip ? { height: `${(n / max) * 100}%` } : { height: 0 }}
              animate={{ height: `${Math.max(2, (n / max) * 100)}%` }}
              transition={{ delay: delay + t * 0.03 }}
              title={`${TIER_NAMES[t]}: ${n}`}
            />
            <span className="text-[9px] leading-none">
              {t === guessedTier ? '▲' : t === trueTier ? '★' : ' '}
            </span>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[9px] text-dim mt-0.5">
        <span>▲ you · ★ truth</span>
        <span>Iron → Challenger</span>
      </div>
    </motion.div>
  )
}
