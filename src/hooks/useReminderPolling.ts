import { useEffect, useRef } from 'react'
import { useRemindersStore } from '../stores/reminders'
import { useToastStore } from '../stores/toast'

export function useReminderPolling() {
  const reminders = useRemindersStore(s => s.reminders)
  const dismissReminder = useRemindersStore(s => s.dismissReminder)
  const addToast = useToastStore(s => s.addToast)

  const remindersRef = useRef(reminders)
  useEffect(() => { remindersRef.current = reminders })

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().toISOString()
      remindersRef.current
        .filter(r => r.status === 'active' && r.datetime <= now)
        .forEach(r => {
          addToast(r.title, 'reminder')
          if (r.repeat === 'once') dismissReminder(r.id)
        })
    }, 30_000)
    return () => clearInterval(interval)
  }, [])
}
