// Supabase Edge Function: store a guess, return the answer + points +
// community stats in one round trip (spec §5.3). Server-side scoring is the
// source of truth.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const RANK_POINTS = [100, 70, 40, 15]

interface AnswerRow {
  gameKey: string
  tier: number
  tierName: string
  division: string
  superRegion: string
}

function corsHeaders(origin: string | null) {
  return {
    'Access-Control-Allow-Origin': origin ?? '*',
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Content-Type': 'application/json',
  }
}

Deno.serve(async (req) => {
  const headers = corsHeaders(req.headers.get('origin'))
  if (req.method === 'OPTIONS') return new Response('ok', { headers })
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'POST only' }), { status: 405, headers })
  }

  let body: {
    puzzleId?: number
    gameKey?: string
    guessedTier?: number
    guessedRegion?: string
    clientId?: string
  }
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'bad json' }), { status: 400, headers })
  }
  const { puzzleId, gameKey, guessedTier, guessedRegion, clientId } = body
  if (
    typeof puzzleId !== 'number' ||
    typeof gameKey !== 'string' ||
    typeof guessedTier !== 'number' ||
    guessedTier < 0 ||
    guessedTier > 9 ||
    typeof guessedRegion !== 'string'
  ) {
    return new Response(JSON.stringify({ error: 'invalid fields' }), { status: 400, headers })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  // answer lookup
  const { data: puzzle, error: pErr } = await supabase
    .from('puzzles')
    .select('games')
    .eq('puzzle_id', puzzleId)
    .single()
  if (pErr || !puzzle) {
    return new Response(JSON.stringify({ error: 'unknown puzzle' }), { status: 404, headers })
  }
  const answer = (puzzle.games as AnswerRow[]).find((g) => g.gameKey === gameKey)
  if (!answer) {
    return new Response(JSON.stringify({ error: 'unknown game' }), { status: 404, headers })
  }

  // store guess (duplicate (clientId, puzzle, game) rejected by unique index)
  const { error: gErr } = await supabase.from('guesses').insert({
    puzzle_id: puzzleId,
    game_key: gameKey,
    guessed_tier: guessedTier,
    guessed_region: guessedRegion,
    client_id: clientId ?? null,
  })
  const duplicate = gErr?.code === '23505'
  if (gErr && !duplicate) {
    return new Response(JSON.stringify({ error: 'store failed' }), { status: 500, headers })
  }

  // score
  const d = Math.abs(guessedTier - answer.tier)
  const rank = d < RANK_POINTS.length ? RANK_POINTS[d] : 0
  const region = guessedRegion === answer.superRegion ? 25 : 0

  // community aggregates (two simple queries; no materialized view needed)
  const { data: rows } = await supabase
    .from('guesses')
    .select('guessed_tier, guessed_region')
    .eq('puzzle_id', puzzleId)
    .eq('game_key', gameKey)
    .limit(100000)

  const all = rows ?? []
  const n = all.length
  const histogram = Array(10).fill(0) as number[]
  let exact = 0
  let regionCorrect = 0
  let tierSum = 0
  for (const r of all) {
    histogram[r.guessed_tier] += 1
    tierSum += r.guessed_tier
    if (r.guessed_tier === answer.tier) exact += 1
    if (r.guessed_region === answer.superRegion) regionCorrect += 1
  }

  return new Response(
    JSON.stringify({
      answer: {
        tier: answer.tier,
        tierName: answer.tierName,
        division: answer.division,
        superRegion: answer.superRegion,
      },
      points: { rank, region, total: rank + region },
      community: n
        ? {
            avgTier: Math.round((tierSum / n) * 10) / 10,
            exactPct: Math.round((100 * exact) / n),
            regionCorrectPct: Math.round((100 * regionCorrect) / n),
            n,
            tierHistogram: histogram,
          }
        : null,
      duplicate,
    }),
    { headers },
  )
})
