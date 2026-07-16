import type { PublicTeam } from '../../lib/types'
import ObjectiveBar from './ObjectiveBar'
import PlayerRow, { type StatMode } from './PlayerRow'
import { ROLE_ORDER } from '../../lib/constants'

export default function TeamPanel({ team, mode }: { team: PublicTeam; mode: StatMode }) {
  const isBlue = team.side === 'blue'
  const accent = isBlue ? 'text-teal' : 'text-blood'
  const players = [...team.players].sort(
    (a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role),
  )
  const kills = team.players.reduce((s, p) => s + p.kills, 0)

  return (
    <div className="case-card overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-line bg-bg/30">
        <div className="flex items-center gap-2">
          <span className={`font-display font-semibold text-sm tracking-wider ${accent}`}>
            {isBlue ? 'BLUE SIDE' : 'RED SIDE'}
          </span>
          <span
            className={`text-[10px] font-display px-1.5 py-0.5 rounded border ${
              team.win ? 'border-victory text-victory' : 'border-line text-dim'
            }`}
          >
            {team.win ? 'VICTORY' : 'DEFEAT'}
          </span>
          <span className="font-mono text-xs text-dim font-tabular">{kills} kills</span>
        </div>
        <ObjectiveBar objectives={team.objectives} />
      </div>

      {/* desktop column headers */}
      <div className="hidden md:grid grid-cols-[minmax(0,1.7fr)_0.9fr_1fr_0.9fr_1fr_0.8fr_0.9fr_1.4fr] gap-1.5 px-2 pt-2 text-[10px] uppercase tracking-wider text-dim text-right">
        <span className="text-left">Champion</span>
        <span>KDA</span>
        <span>CS</span>
        <span>Gold</span>
        <span>DMG</span>
        <span>Vis</span>
        <span>KP</span>
        <span>Items</span>
      </div>

      <div className="p-1">
        {players.map((p) => (
          <PlayerRow key={p.slot} player={p} mode={mode} />
        ))}
      </div>
    </div>
  )
}
