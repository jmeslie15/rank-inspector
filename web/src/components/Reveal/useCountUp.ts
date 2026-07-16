import { useEffect, useState } from 'react'

export function useCountUp(target: number, durationMs: number, delayMs: number, skip: boolean) {
  const [value, setValue] = useState(skip ? target : 0)

  useEffect(() => {
    if (skip) {
      setValue(target)
      return
    }
    let raf = 0
    const start = performance.now() + delayMs
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / durationMs))
      const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
      setValue(Math.round(target * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, durationMs, delayMs, skip])

  return value
}
