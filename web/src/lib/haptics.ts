// Tactile feedback on devices that support it (mobile). Silently no-ops
// elsewhere. Patterns are short — a tick, a stamp, a celebration roll.
function vibrate(pattern: number | number[]): void {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* ignore */
  }
}

export const haptics = {
  tick: () => vibrate(4), // dial notch / region select
  lockIn: () => vibrate(12), // case stamped
  perfect: () => vibrate([10, 40, 10, 40, 30]), // exact-rank read
  miss: () => vibrate(60), // deceived
}
