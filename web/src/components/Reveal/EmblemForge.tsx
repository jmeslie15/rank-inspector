import { motion } from 'framer-motion'
import { TIER_COLORS, TIER_NAMES } from '../../lib/constants'

// The true tier's emblem "forges" out of rising particles in its accent color.
export default function EmblemForge({
  tier,
  delay,
  skip,
}: {
  tier: number
  delay: number
  skip: boolean
}) {
  const color = TIER_COLORS[tier]
  const particles = skip ? [] : Array.from({ length: 14 }, (_, i) => i)

  return (
    <div className="relative flex flex-col items-center">
      {particles.map((i) => (
        <motion.span
          key={i}
          className="absolute bottom-0 w-1.5 h-1.5 rounded-full"
          style={{ background: color, left: `${18 + ((i * 47) % 64)}%` }}
          initial={{ opacity: 0, y: 40, scale: 0.4 }}
          animate={{ opacity: [0, 1, 0], y: -46 - ((i * 13) % 30), scale: 1 }}
          transition={{ delay: delay + i * 0.04, duration: 0.7, ease: 'easeOut' }}
        />
      ))}
      <motion.svg
        width="92"
        height="104"
        viewBox="0 0 92 104"
        initial={skip ? false : { opacity: 0, scale: 0.5, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay, type: 'spring', stiffness: 260, damping: 18 }}
        aria-hidden
      >
        {/* hextech shield crest */}
        <polygon
          points="46,4 84,22 84,62 46,100 8,62 8,22"
          fill={`${color}22`}
          stroke={color}
          strokeWidth="3"
        />
        <polygon
          points="46,20 70,32 70,58 46,84 22,58 22,32"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          opacity="0.7"
        />
        <circle cx="46" cy="46" r="9" fill={color} />
      </motion.svg>
      <motion.div
        className="font-display font-bold tracking-widest text-lg mt-1"
        style={{ color }}
        initial={skip ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 0.25 }}
      >
        {TIER_NAMES[tier].toUpperCase()}
      </motion.div>
    </div>
  )
}
