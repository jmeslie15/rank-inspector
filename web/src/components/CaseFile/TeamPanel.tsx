import type { PublicTeam } from '../../lib/types'
import ObjectiveBar from './ObjectiveBar'
import PlayerRow, { type StatMode } from './PlayerRow'
import { ROLE_ORDER } from '../../lib/constants'

export default function TeamPanel({
  team,
  mode,
  gameKey,
}: {
  team: PublicTeam
  mode: StatMode
  gameKey: string
}) {
  const isBlue = team.side === 'blue'
  const players = [...team.players].sort(
    (a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role),
  )
  const kills = team.players.reduce((s, p) => s + p.kills, 0)

  return (
    <div className="rounded-md overflow-hidden border border-gold/20">
      {/* diagonal blue/red split header */}
      <div
        className={`${isBlue ? 'team-header-blue' : 'team-header-red'} flex items-center gap-3 px-3 sm:px-4 py-2.5`}
      >
        <span
          className={`font-display font-bold text-sm tracking-wider ${
            isBlue ? 'text-blueside' : 'text-blood'
          }`}
        >
          {isBlue ? 'BLUE SIDE' : 'RED SIDE'}
        </span>
        <div
          className={`cut-tag pl-2.5 pr-4 py-0.5 font-display font-bold text-[11px] tracking-wider ${
            team.win ? 'text-bg' : 'text-ink'
          }`}
          style={{ background: team.win ? 'var(--victory)' : 'var(--blood)' }}
        >
          {team.win ? 'VICTORY' : 'DEFEAT'}
        </div>
        <span className="font-mono text-xs text-dim font-tabular">{kills} KILLS</span>
        <div className="ml-auto">
          <ObjectiveBar objectives={team.objectives} />
        </div>
      </div>

      {/* desktop column headers */}
      <div className="hidden md:grid grid-cols-[minmax(0,1.7fr)_0.9fr_1fr_0.9fr_1fr_0.8fr_0.9fr_1.4fr] gap-1.5 px-2 pt-2 text-[10px] font-mono uppercase tracking-[0.14em] text-faint text-right bg-surface">
        <span className="text-left">Champion</span>
        <span>KDA</span>
        <span>CS</span>
        <span>Gold</span>
        <span>DMG</span>
        <span>Vis</span>
        <span>KP</span>
        <span>Items</span>
      </div>

      {/* key on gameKey so the sweep-in stagger replays on every new case */}
      <div className="p-1 bg-surface" key={gameKey}>
        {players.map((p, i) => (
          <div
            key={p.slot}
            className="anim-row-sweep"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <PlayerRow player={p} mode={mode} />
          </div>
        ))}
      </div>
    </div>
  )
}
