import { useEffect } from 'react'

export function useMidnightReset(onReset: () => void) {
  useEffect(() => {
    function scheduleNext() {
      const now = new Date()
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      const ms = midnight.getTime() - now.getTime()
      return setTimeout(() => {
        onReset()
        scheduleNext()
      }, ms)
    }
    const t = scheduleNext()
    return () => clearTimeout(t)
  }, [])
}
