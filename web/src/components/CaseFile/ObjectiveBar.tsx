import type { PublicObjectives } from '../../lib/types'

const DRAKE_EMOJI: Record<string, string> = {
  infernal: '🔥',
  cloud: '💨',
  ocean: '💧',
  mountain: '⛰️',
  hextech: '⚡',
  chemtech: '🧪',
  elder: '🐲',
  drake: '🐉',
}

export default function ObjectiveBar({ objectives }: { objectives: PublicObjectives }) {
  return (
    <div className="flex items-center gap-3 text-xs text-dim font-mono">
      <span title="Drakes">
        {objectives.drakes.length > 0
          ? objectives.drakes.map((d, i) => <span key={i}>{DRAKE_EMOJI[d] ?? '🐉'}</span>)
          : '—'}
      </span>
      <span title="Rift Heralds">👁 {objectives.heralds}</span>
      <span title="Barons">🟣 {objectives.barons}</span>
      <span title="Towers">🗼 {objectives.towers}</span>
    </div>
  )
}
