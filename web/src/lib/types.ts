export interface PublicPlayer {
  slot: string
  role: string
  championId: number
  champion: string
  kills: number
  deaths: number
  assists: number
  cs: number
  csPerMin: number
  gold: number
  dmgToChamps: number
  dmgTaken: number
  visionScore: number
  wardsPlaced: number
  wardsKilled: number
  controlWards: number
  kpPct: number
  items: number[]
  spells: string[]
}

export interface PublicObjectives {
  drakes: string[]
  heralds: number
  barons: number
  towers: number
}

export interface PublicTeam {
  side: 'blue' | 'red'
  win: boolean
  objectives: PublicObjectives
  goldDiffAt14: number | null
  players: PublicPlayer[]
}

export interface PublicGame {
  gameKey: string
  patch: string
  durationSec: number
  teams: PublicTeam[]
}

export interface PublicPuzzle {
  puzzleId: number
  date: string
  games: PublicGame[]
}

export interface Answer {
  tier: number
  tierName: string
  division: string
  superRegion: string
}

export interface Community {
  avgTier: number
  exactPct: number
  regionCorrectPct: number
  n: number
  tierHistogram: number[]
}

export interface GuessResult {
  answer: Answer
  points: { rank: number; region: number; total: number }
  community: Community | null
}

export interface GuessRecord {
  gameKey: string
  guessedTier: number
  guessedRegion: string
  result: GuessResult
}
