import type { GuessRecord } from './types'

const KEY = 'ri-run-v1'

export interface SavedRun {
  date: string
  puzzleId: number
  records: GuessRecord[]
  currentIndex: number
  done: boolean
}

export function loadRun(date: string): SavedRun | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const run = JSON.parse(raw) as SavedRun
    return run.date === date ? run : null
  } catch {
    return null
  }
}

export function saveRun(run: SavedRun): void {
  localStorage.setItem(KEY, JSON.stringify(run))
}

export function loadPref(key: string, fallback = false): boolean {
  return localStorage.getItem(`ri-pref-${key}`) === '1' ? true : fallback
}

export function savePref(key: string, value: boolean): void {
  localStorage.setItem(`ri-pref-${key}`, value ? '1' : '0')
}
