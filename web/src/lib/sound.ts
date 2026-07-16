// Three tiny synthesized cues (spec §6.3). Off by default; header toggle.
let ctx: AudioContext | null = null
let enabled = false

export function setSoundEnabled(on: boolean): void {
  enabled = on
  if (on && !ctx) ctx = new AudioContext()
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', gain = 0.08) {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(gain, ctx.currentTime + at)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur)
  osc.connect(g).connect(ctx.destination)
  osc.start(ctx.currentTime + at)
  osc.stop(ctx.currentTime + at + dur)
}

export function playLockIn(): void {
  if (!enabled) return
  tone(880, 0, 0.08, 'square', 0.04)
  tone(1320, 0.05, 0.06, 'square', 0.03)
}

export function playBullseye(): void {
  if (!enabled) return
  tone(523, 0, 0.12)
  tone(659, 0.1, 0.12)
  tone(784, 0.2, 0.18)
  tone(1047, 0.32, 0.3)
}

export function playMiss(): void {
  if (!enabled) return
  tone(196, 0, 0.25, 'sawtooth', 0.05)
  tone(147, 0.12, 0.3, 'sawtooth', 0.05)
}
