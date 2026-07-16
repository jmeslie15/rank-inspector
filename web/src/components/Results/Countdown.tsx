import { useEffect, useState } from 'react'

function nextUtcMidnight(): number {
  const now = new Date()
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
}

export default function Countdown() {
  const [msLeft, setMsLeft] = useState(() => nextUtcMidnight() - Date.now())

  useEffect(() => {
    const id = setInterval(() => setMsLeft(nextUtcMidnight() - Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const s = Math.max(0, Math.floor(msLeft / 1000))
  const hh = String(Math.floor(s / 3600)).padStart(2, '0')
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')

  return (
    <div className="text-dim text-sm">
      Next case file in{' '}
      <span className="font-mono text-ink font-tabular">
        {hh}:{mm}:{ss}
      </span>
    </div>
  )
}
