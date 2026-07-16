import { useState } from 'react'
import { buildShareText, copyToClipboard } from '../../lib/share'
import type { GuessRecord } from '../../lib/types'

export default function ShareButton({
  puzzleId,
  records,
}: {
  puzzleId: number
  records: GuessRecord[]
}) {
  const [copied, setCopied] = useState(false)

  const share = async () => {
    const ok = await copyToClipboard(buildShareText(puzzleId, records))
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={`w-full py-3 rounded font-display font-bold tracking-widest border transition-colors ${
        copied
          ? 'border-victory text-victory'
          : 'border-gold text-gold hover:bg-gold hover:text-bg'
      }`}
    >
      {copied ? 'COPIED ✓' : 'SHARE RESULTS'}
    </button>
  )
}
