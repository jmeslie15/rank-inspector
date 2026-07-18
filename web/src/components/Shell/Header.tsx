import { useState } from 'react'
import { loadPref, savePref } from '../../lib/persist'
import { setSoundEnabled } from '../../lib/sound'
import HowToPlay from './HowToPlay'

function HexButton({
  onClick,
  title,
  pressed,
  children,
}: {
  onClick: () => void
  title: string
  pressed?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={pressed}
      className="hex w-9 h-9 flex items-center justify-center text-teal text-sm font-display font-semibold transition-transform active:scale-90"
      style={{
        background: '#181f2a',
        border: '1px solid rgba(41,193,201,.35)',
      }}
    >
      {children}
    </button>
  )
}

export default function Header() {
  const [sound, setSound] = useState(() => {
    const on = loadPref('sound')
    setSoundEnabled(on)
    return on
  })
  const [bigUi, setBigUi] = useState(() => {
    const on = loadPref('bigui')
    document.documentElement.classList.toggle('big-ui', on)
    return on
  })
  const [showHelp, setShowHelp] = useState(false)

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    setSoundEnabled(next)
    savePref('sound', next)
  }
  const toggleBigUi = () => {
    const next = !bigUi
    setBigUi(next)
    document.documentElement.classList.toggle('big-ui', next)
    savePref('bigui', next)
  }

  return (
    <header className="border-b border-line" style={{ background: 'linear-gradient(180deg,#131a24,#0d1218)' }}>
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* hex logo badge */}
          <div
            className="hex w-11 h-11 flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(160deg,#c8aa6e,#8a6b34)' }}
            aria-hidden
          >
            <div
              className="hex w-8 h-8 flex items-center justify-center font-display font-bold text-gold text-sm"
              style={{ background: '#0d1218' }}
            >
              RI
            </div>
          </div>
          <div className="flex flex-col leading-tight">
            <h1 className="font-display font-bold text-xl sm:text-2xl tracking-wide gold-gradient-text anim-logo-glow">
              RANK INSPECTOR
            </h1>
            <span className="hidden sm:block font-mono text-[10px] tracking-[0.14em] text-faint">
              DAILY SCOREBOARD CASEWORK
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <HexButton onClick={toggleSound} title="Sound" pressed={sound}>
            {sound ? '🔊' : '🔇'}
          </HexButton>
          <HexButton onClick={toggleBigUi} title="Big UI (stream mode)" pressed={bigUi}>
            {bigUi ? 'A−' : 'A+'}
          </HexButton>
          <HexButton onClick={() => setShowHelp(true)} title="How to play">
            ?
          </HexButton>
        </div>
      </div>
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
    </header>
  )
}
