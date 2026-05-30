import { useEffect, useRef } from 'react'

export function useMidnightReset(onReset: () => void) {
  const cbRef = useRef(onReset)
  useEffect(() => { cbRef.current = onReset })

  useEffect(() => {
    let id: ReturnType<typeof setTimeout>

    function scheduleNext() {
      const now = new Date()
      const midnight = new Date(now)
      midnight.setHours(24, 0, 0, 0)
      const ms = midnight.getTime() - now.getTime()
      id = setTimeout(() => {
        cbRef.current()
        scheduleNext()
      }, ms)
    }

    scheduleNext()
    return () => clearTimeout(id)
  }, [])
}
