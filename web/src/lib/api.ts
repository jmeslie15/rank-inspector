import type { GuessResult, PublicPuzzle } from './types'
import { scoreGuess } from './scoring'

// When VITE_SUPABASE_URL is set, guesses go to the submit-guess edge function
// (server-side scoring + community stats). Otherwise "local mode": answers are
// read from the co-published answers file and scored client-side (M3 dev flow).
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function clientId(): string {
  let id = localStorage.getItem('ri-client-id')
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('ri-client-id', id)
  }
  return id
}

export async function fetchPuzzle(date: string): Promise<PublicPuzzle> {
  const res = await fetch(`/daily/${date}.json`)
  if (!res.ok) throw new Error(`no puzzle for ${date}`)
  return res.json()
}

interface AnswerFile {
  puzzleId: number
  answers: {
    gameKey: string
    tier: number
    tierName: string
    division: string
    superRegion: string
  }[]
}

let answerCache: AnswerFile | null = null

async function fetchAnswersLocal(date: string): Promise<AnswerFile> {
  if (answerCache) return answerCache
  const res = await fetch(`/daily/answers-${date}.json`)
  if (!res.ok) throw new Error('answers not found (local mode)')
  answerCache = await res.json()
  return answerCache!
}

export async function submitGuess(
  date: string,
  puzzleId: number,
  gameKey: string,
  guessedTier: number,
  guessedRegion: string,
): Promise<GuessResult> {
  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/submit-guess`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ puzzleId, gameKey, guessedTier, guessedRegion, clientId: clientId() }),
    })
    if (!res.ok) throw new Error(`submit failed: ${res.status}`)
    return res.json()
  }

  // local mode
  const file = await fetchAnswersLocal(date)
  const a = file.answers.find((x) => x.gameKey === gameKey)
  if (!a) throw new Error(`no answer for ${gameKey}`)
  const points = scoreGuess(guessedTier, guessedRegion, a.tier, a.superRegion)
  return {
    answer: { tier: a.tier, tierName: a.tierName, division: a.division, superRegion: a.superRegion },
    points,
    community: null,
  }
}
