import { useState } from 'react'
import { loadPref, savePref } from '../../lib/persist'
import { setSoundEnabled } from '../../lib/sound'
import HowToPlay from './HowToPlay'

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
    <header className="border-b border-line bg-surface/60">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between">
        <h1 className="font-display font-bold text-gold tracking-widest text-lg sm:text-xl">
          🕵️ RANK INSPECTOR
        </h1>
        <div className="flex items-center gap-2 text-dim">
          <button
            onClick={toggleSound}
            title="Sound"
            aria-pressed={sound}
            className="px-2 py-1 rounded hover:text-ink border border-transparent hover:border-line"
          >
            {sound ? '🔊' : '🔇'}
          </button>
          <button
            onClick={toggleBigUi}
            title="Big UI (stream mode)"
            aria-pressed={bigUi}
            className="px-2 py-1 rounded hover:text-ink border border-transparent hover:border-line font-display text-sm"
          >
            {bigUi ? 'A−' : 'A+'}
          </button>
          <button
            onClick={() => setShowHelp(true)}
            title="How to play"
            className="px-2 py-1 rounded hover:text-ink border border-transparent hover:border-line font-display"
          >
            ?
          </button>
        </div>
      </div>
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
    </header>
  )
}
