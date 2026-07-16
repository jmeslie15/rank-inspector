import type { GuessRecord } from '../../lib/types'
import { rankEmoji } from '../../lib/scoring'

export default function EmojiGrid({ records }: { records: GuessRecord[] }) {
  return (
    <div className="font-mono text-lg leading-relaxed">
      <div>
        {records.map((r) => rankEmoji(r.guessedTier, r.result.answer.tier)).join('')}{' '}
        <span className="text-xs text-dim">Rank</span>
      </div>
      <div>
        {records.map((r) => (r.result.points.region > 0 ? '🌍' : '⬛')).join('')}{' '}
        <span className="text-xs text-dim">Region</span>
      </div>
    </div>
  )
}
