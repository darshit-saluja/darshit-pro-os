import { useEffect } from 'react'
import { useRemindersStore } from '../stores/reminders'
import { useToastStore } from '../stores/toast'

export function useReminderPolling() {
  const reminders = useRemindersStore(s => s.reminders)
  const dismissReminder = useRemindersStore(s => s.dismissReminder)
  const addToast = useToastStore(s => s.addToast)

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().toISOString()
      reminders
        .filter(r => r.status === 'active' && r.datetime <= now)
        .forEach(r => {
          addToast(r.title, 'reminder')
          if (r.repeat === 'once') dismissReminder(r.id)
          // For daily/weekly repeats, advance datetime and leave active
        })
    }, 30_000)
    return () => clearInterval(interval)
  }, [reminders])
}
