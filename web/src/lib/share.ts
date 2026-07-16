import type { GuessRecord } from './types'
import { accuracyTitle, rankEmoji } from './scoring'
import { MAX_DAILY } from './constants'

export function totalScore(records: GuessRecord[]): number {
  return records.reduce((s, r) => s + r.result.points.total, 0)
}

export function bullseyeCount(records: GuessRecord[]): number {
  return records.filter((r) => r.result.points.rank === 100 && r.result.points.region === 25).length
}

export function buildShareText(puzzleId: number, records: GuessRecord[]): string {
  const total = totalScore(records)
  const rankLine = records.map((r) => rankEmoji(r.guessedTier, r.result.answer.tier)).join('')
  const regionLine = records.map((r) => (r.result.points.region > 0 ? '🌍' : '⬛')).join('')
  const lines = [
    `Rank Inspector #${puzzleId} — ${total}/${MAX_DAILY} 🕵️`,
    `${rankLine} Rank`,
    `${regionLine} Region`,
    accuracyTitle(total),
  ]
  if (bullseyeCount(records) >= 3) lines.push('🎯 Triple Bullseye')
  lines.push('rankinspector.gg')
  return lines.join('\n')
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // fallback for old browsers
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  }
}
