import { useState } from 'react'
import { useGameStore } from '../../state/gameStore'
import TeamPanel from './TeamPanel'
import StatChip from './StatChip'
import RankDial from '../RankDial'
import RegionPicker from '../RegionPicker'
import { playLockIn } from '../../lib/sound'
import { haptics } from '../../lib/haptics'
import { totalScore } from '../../lib/share'
import type { StatMode } from './PlayerRow'

function fmtDuration(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
}

export default function CaseFileScreen() {
  const puzzle = useGameStore((s) => s.puzzle)
  const currentIndex = useGameStore((s) => s.currentIndex)
  const records = useGameStore((s) => s.records)
  const dialTier = useGameStore((s) => s.dialTier)
  const region = useGameStore((s) => s.region)
  const setDialTier = useGameStore((s) => s.setDialTier)
  const setRegion = useGameStore((s) => s.setRegion)
  const lockIn = useGameStore((s) => s.lockIn)
  const submitting = useGameStore((s) => s.submitting)
  const phase = useGameStore((s) => s.phase)
  const [mode, setMode] = useState<StatMode>('combat')

  if (!puzzle) return null
  const game = puzzle.games[currentIndex]
  const totalKills = game.teams.reduce(
    (s, t) => s + t.players.reduce((k, p) => k + p.kills, 0),
    0,
  )
  const blueGd14 = game.teams.find((t) => t.side === 'blue')?.goldDiffAt14
  const locked = phase === 'reveal' || submitting

  return (
    <div className="space-y-3">
      {/* case bar: gold plate + evidence chips + live score */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="plate plate-gold px-6 py-2.5 pl-5 font-display font-bold tracking-wider text-base">
          CASE {currentIndex + 1} OF {puzzle.games.length}
        </div>
        <StatChip label="Patch" value={game.patch} />
        <StatChip label="Duration" value={fmtDuration(game.durationSec)} />
        <StatChip label="Kills" value={`${totalKills}`} />
        {blueGd14 != null && (
          <StatChip
            label="Gold Δ@14"
            value={`${blueGd14 > 0 ? '+' : ''}${(blueGd14 / 1000).toFixed(1)}k`}
            title="Blue-side gold lead at 14 minutes"
          />
        )}
        <div className="ml-auto flex items-baseline gap-2">
          <span className="font-mono text-[11px] tracking-[0.12em] text-faint">SCORE</span>
          <span className="font-display font-bold text-2xl text-teal font-tabular anim-tick-flicker">
            {totalScore(records)}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_230px] gap-3 items-start">
        {/* scoreboard */}
        <div className="space-y-3 min-w-0">
          {/* mobile stat-mode toggle */}
          <div className="flex md:hidden gap-1">
            {(['combat', 'income', 'vision'] as StatMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-1 rounded border text-xs font-display uppercase tracking-wider ${
                  mode === m ? 'border-gold text-gold' : 'border-line text-dim'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          {game.teams.map((t) => (
            <TeamPanel key={t.side} team={t} mode={mode} gameKey={game.gameKey} />
          ))}
        </div>

        {/* verdict column */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:sticky lg:top-4">
          <RankDial value={dialTier} onChange={setDialTier} disabled={locked} />
          <div className="space-y-3">
            <RegionPicker value={region} onChange={setRegion} disabled={locked} />
            <button
              type="button"
              disabled={region === null || locked}
              onClick={() => {
                playLockIn()
                haptics.lockIn()
                lockIn()
              }}
              className="w-full py-3 rounded font-display font-bold tracking-widest border transition-all disabled:opacity-40 disabled:cursor-not-allowed border-gold text-gold hover:bg-gold hover:text-bg active:scale-95"
            >
              {submitting ? 'FILING…' : 'LOCK IN'}
            </button>
            {region === null && (
              <p className="text-[11px] text-dim text-center">Pick a region to lock in</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
