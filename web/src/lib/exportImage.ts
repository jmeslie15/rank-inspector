// Canvas-drawn results card, 1200x630 (doubles as an OG image later).
import type { GuessRecord } from './types'
import { accuracyTitle, rankEmoji } from './scoring'
import { totalScore } from './share'
import { TIER_COLORS } from './constants'

export function drawResultsCard(puzzleId: number, records: GuessRecord[]): HTMLCanvasElement {
  const W = 1200
  const H = 630
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#0B1120'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#232F45'
  ctx.lineWidth = 2
  ctx.strokeRect(24, 24, W - 48, H - 48)

  ctx.fillStyle = '#C8AA6E'
  ctx.font = 'bold 52px "Chakra Petch", sans-serif'
  ctx.fillText('RANK INSPECTOR', 64, 110)
  ctx.fillStyle = '#8A93A8'
  ctx.font = '28px Inter, sans-serif'
  ctx.fillText(`Case File #${puzzleId}`, 64, 152)

  const total = totalScore(records)
  ctx.fillStyle = '#E6E9F2'
  ctx.font = 'bold 96px "Chakra Petch", sans-serif'
  ctx.fillText(`${total}`, 64, 280)
  ctx.fillStyle = '#8A93A8'
  ctx.font = '36px "Chakra Petch", sans-serif'
  ctx.fillText('/ 625', 64 + ctx.measureText(`${total}`).width + 120, 280)

  ctx.fillStyle = '#0AC8B9'
  ctx.font = 'bold 40px "Chakra Petch", sans-serif'
  ctx.fillText(accuracyTitle(total).toUpperCase(), 64, 340)

  // per-game rows
  records.forEach((r, i) => {
    const y = 410 + i * 38
    ctx.font = '26px "JetBrains Mono", monospace'
    ctx.fillStyle = '#8A93A8'
    ctx.fillText(`Game ${i + 1}`, 64, y)
    ctx.fillText(rankEmoji(r.guessedTier, r.result.answer.tier), 200, y)
    ctx.fillText(r.result.points.region > 0 ? '🌍' : '⬛', 250, y)
    ctx.fillStyle = TIER_COLORS[r.result.answer.tier]
    ctx.fillText(
      `${r.result.answer.tierName} ${r.result.answer.division} · ${r.result.answer.superRegion}`,
      310,
      y,
    )
    ctx.fillStyle = '#E6E9F2'
    ctx.fillText(`+${r.result.points.total}`, 700, y)
  })

  ctx.fillStyle = '#8A93A8'
  ctx.font = '24px Inter, sans-serif'
  ctx.fillText('rankinspector.gg', W - 260, H - 56)
  return canvas
}

export function downloadResultsCard(puzzleId: number, records: GuessRecord[]): void {
  const canvas = drawResultsCard(puzzleId, records)
  const a = document.createElement('a')
  a.download = `rank-inspector-${puzzleId}.png`
  a.href = canvas.toDataURL('image/png')
  a.click()
}
