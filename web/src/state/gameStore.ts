import { create } from 'zustand'
import type { GuessRecord, PublicPuzzle } from '../lib/types'
import { fetchPuzzle, submitGuess, todayStr } from '../lib/api'
import { loadRun, saveRun } from '../lib/persist'

export type Phase = 'loading' | 'guessing' | 'reveal' | 'results' | 'error'

interface GameState {
  phase: Phase
  error: string | null
  date: string
  puzzle: PublicPuzzle | null
  currentIndex: number
  records: GuessRecord[]
  // current inputs
  dialTier: number
  region: string | null
  submitting: boolean

  init: () => Promise<void>
  setDialTier: (t: number) => void
  setRegion: (r: string) => void
  lockIn: () => Promise<void>
  advance: () => void
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'loading',
  error: null,
  date: todayStr(),
  puzzle: null,
  currentIndex: 0,
  records: [],
  dialTier: 4,
  region: null,
  submitting: false,

  init: async () => {
    const date = todayStr()
    try {
      const puzzle = await fetchPuzzle(date)
      const saved = loadRun(date)
      if (saved && saved.puzzleId === puzzle.puzzleId) {
        // derive position from answered records so a refresh mid-reveal
        // can never replay an already-answered case
        const done = saved.records.length >= puzzle.games.length
        set({
          puzzle,
          date,
          records: saved.records,
          currentIndex: done ? puzzle.games.length - 1 : saved.records.length,
          phase: done ? 'results' : 'guessing',
          dialTier: 4,
          region: null,
        })
      } else {
        set({ puzzle, date, records: [], currentIndex: 0, phase: 'guessing' })
      }
    } catch (e) {
      set({ phase: 'error', error: (e as Error).message })
    }
  },

  setDialTier: (t) => set({ dialTier: Math.max(0, Math.min(9, t)) }),
  setRegion: (r) => set({ region: r }),

  lockIn: async () => {
    const { puzzle, currentIndex, dialTier, region, records, date, submitting } = get()
    if (!puzzle || region === null || submitting) return
    set({ submitting: true })
    try {
      const game = puzzle.games[currentIndex]
      const result = await submitGuess(date, puzzle.puzzleId, game.gameKey, dialTier, region)
      const record: GuessRecord = {
        gameKey: game.gameKey,
        guessedTier: dialTier,
        guessedRegion: region,
        result,
      }
      const newRecords = [...records, record]
      saveRun({
        date,
        puzzleId: puzzle.puzzleId,
        records: newRecords,
        currentIndex,
        done: false,
      })
      set({ records: newRecords, phase: 'reveal', submitting: false })
    } catch (e) {
      set({ submitting: false, error: (e as Error).message })
    }
  },

  advance: () => {
    const { puzzle, currentIndex, records, date } = get()
    if (!puzzle) return
    const next = currentIndex + 1
    const done = next >= puzzle.games.length
    saveRun({
      date,
      puzzleId: puzzle.puzzleId,
      records,
      currentIndex: done ? currentIndex : next,
      done,
    })
    set({
      currentIndex: done ? currentIndex : next,
      phase: done ? 'results' : 'guessing',
      dialTier: 4,
      region: null,
    })
  },
}))
