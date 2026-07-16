// Riot Data Dragon CDN assets (free & permitted; do not bundle icons).
let version = '15.13.1' // fallback; refreshed at runtime

export async function initDdragon(): Promise<void> {
  try {
    const res = await fetch('https://ddragon.leagueoflegends.com/api/versions.json')
    const versions: string[] = await res.json()
    if (versions?.[0]) version = versions[0]
  } catch {
    /* keep fallback */
  }
}

// match-v5 uses "FiddleSticks" while ddragon uses "Fiddlesticks"
const NAME_FIXES: Record<string, string> = { FiddleSticks: 'Fiddlesticks' }

export function champIcon(champion: string): string {
  const name = NAME_FIXES[champion] ?? champion
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${name}.png`
}

export function itemIcon(itemId: number): string {
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/item/${itemId}.png`
}
