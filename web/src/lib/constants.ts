export const TIER_NAMES = [
  'Iron', 'Bronze', 'Silver', 'Gold', 'Platinum',
  'Emerald', 'Diamond', 'Master', 'Grandmaster', 'Challenger',
] as const

export const TIER_COLORS = [
  '#6E6E6E', '#A46628', '#95A1B0', '#E8B23A', '#3FA6A0',
  '#2EBF6C', '#4FC3F7', '#B14FD8', '#E0484F', '#F4E28A',
] as const

export const REGIONS = [
  { id: 'KR', label: 'Korea', icon: '🇰🇷' },
  { id: 'EU', label: 'Europe', icon: '🇪🇺' },
  { id: 'NA', label: 'North America', icon: '🌎' },
  { id: 'SEA', label: 'SEA', icon: '🌏' },
  { id: 'BR_LATAM', label: 'Brazil / LATAM', icon: '🇧🇷' },
  { id: 'JP_OCE', label: 'Japan / OCE', icon: '🇯🇵' },
] as const

export type RegionId = (typeof REGIONS)[number]['id']

export const ROLE_ORDER = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']
export const ROLE_ICONS: Record<string, string> = {
  TOP: '⛰️', JUNGLE: '🌿', MIDDLE: '🌀', BOTTOM: '🏹', UTILITY: '🛡️', UNKNOWN: '❔',
}

export const MAX_POINTS_PER_GAME = 125
export const GAMES_PER_DAY = 5
export const MAX_DAILY = MAX_POINTS_PER_GAME * GAMES_PER_DAY
