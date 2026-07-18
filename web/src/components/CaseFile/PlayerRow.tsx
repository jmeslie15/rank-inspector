import type { PublicPlayer } from '../../lib/types'
import { champIcon, itemIcon } from '../../lib/ddragon'
import { ROLE_ICONS } from '../../lib/constants'

export type StatMode = 'combat' | 'income' | 'vision'

function k(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`
}

export default function PlayerRow({ player, mode }: { player: PublicPlayer; mode: StatMode }) {
  const kda = `${player.kills}/${player.deaths}/${player.assists}`
  const sideColor = player.slot.startsWith('B') ? 'var(--blue-side)' : 'var(--blood)'

  return (
    <div className="grid grid-cols-[minmax(0,1.6fr)_1fr_1fr_1fr] md:grid-cols-[minmax(0,1.7fr)_0.9fr_1fr_0.9fr_1fr_0.8fr_0.9fr_1.4fr] items-center gap-1.5 px-2 py-1.5 rounded hover:bg-bg/50 group text-xs sm:text-sm">
      {/* champion + role */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-xs shrink-0" title={player.role}>
          {ROLE_ICONS[player.role] ?? '❔'}
        </span>
        <img
          src={champIcon(player.champion)}
          alt={player.champion}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full shrink-0"
          style={{ border: `2px solid ${sideColor}` }}
          loading="lazy"
        />
        <span className="truncate font-display font-semibold text-dim group-hover:text-ink">
          {player.champion}
        </span>
      </div>

      {/* KDA always visible */}
      <div className="font-mono font-tabular text-right" title="Kills / Deaths / Assists">
        {kda}
      </div>

      {/* mobile: mode-dependent columns */}
      <div className="font-mono font-tabular text-right md:hidden" title={mode}>
        {mode === 'combat' && k(player.dmgToChamps)}
        {mode === 'income' && `${player.csPerMin}/m`}
        {mode === 'vision' && player.visionScore}
      </div>
      <div className="font-mono font-tabular text-right text-dim md:hidden">
        {mode === 'combat' && `${player.kpPct}%`}
        {mode === 'income' && k(player.gold)}
        {mode === 'vision' && `${player.controlWards} cw`}
      </div>

      {/* desktop: full grid */}
      <div className="font-mono font-tabular text-right hidden md:block" title="CS (CS per minute)">
        {player.cs} <span className="text-dim">({player.csPerMin})</span>
      </div>
      <div className="font-mono font-tabular text-right hidden md:block text-gold" title="Gold earned">
        {k(player.gold)}
      </div>
      <div className="font-mono font-tabular text-right hidden md:block" title="Damage to champions">
        {k(player.dmgToChamps)}
      </div>
      <div className="font-mono font-tabular text-right hidden md:block" title="Vision score">
        {player.visionScore}
      </div>
      <div className="font-mono font-tabular text-right hidden md:block" title="Kill participation">
        {player.kpPct}%
      </div>
      <div className="hidden md:flex gap-0.5 justify-end" title="Final items">
        {player.items
          .filter((id) => id > 0)
          .slice(0, 6)
          .map((id, i) => (
            <img key={i} src={itemIcon(id)} alt="" className="w-5 h-5 rounded-sm" loading="lazy" />
          ))}
      </div>
    </div>
  )
}
