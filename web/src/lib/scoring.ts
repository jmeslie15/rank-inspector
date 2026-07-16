// Mirror of the server-side scoring (spec §2.4). The server (edge function)
// is the source of truth once Supabase is wired; local mode uses this.
const RANK_POINTS = [100, 70, 40, 15] // by tier distance; 4+ off = 0

export function rankPoints(guessedTier: number, trueTier: number): number {
  const d = Math.abs(guessedTier - trueTier)
  return d < RANK_POINTS.length ? RANK_POINTS[d] : 0
}

export function regionPoints(guessed: string, actual: string): number {
  return guessed === actual ? 25 : 0
}

export function scoreGuess(guessedTier: number, guessedRegion: string, trueTier: number, trueRegion: string) {
  const rank = rankPoints(guessedTier, trueTier)
  const region = regionPoints(guessedRegion, trueRegion)
  return { rank, region, total: rank + region }
}

export function rankEmoji(guessedTier: number, trueTier: number): string {
  const d = Math.abs(guessedTier - trueTier)
  return ['🟩', '🟨', '🟧', '🟥'][d] ?? '⬛'
}

export function isBullseye(rank: number, region: number): boolean {
  return rank === 100 && region === 25
}

export function accuracyTitle(total: number): string {
  if (total >= 590) return 'Challenger Inspector'
  if (total >= 500) return 'Master Inspector'
  if (total >= 375) return 'Diamond Inspector'
  if (total >= 250) return 'Gold Inspector'
  if (total >= 125) return 'Iron Inspector'
  return 'Wood Division'
}
