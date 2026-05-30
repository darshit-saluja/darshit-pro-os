import { create } from 'zustand'
import { Reminder } from '../types'
import { generateId, debounce } from '../lib/utils'
import { syncSection } from '../lib/sync'

interface RemindersStore {
  reminders: Reminder[]
  setFromDb: (data: { reminders: Reminder[] }) => void
  addReminder: (r: Omit<Reminder, 'id' | 'status'>) => void
  deleteReminder: (id: string) => void
  dismissReminder: (id: string) => void
  markMissed: (id: string) => void
  archivePast: () => void
  missedCount: () => number
}

const _syncReminders = (reminders: Reminder[]) => syncSection('reminders', { reminders })
const sync = debounce(_syncReminders as unknown as (...args: unknown[]) => void, 500) as typeof _syncReminders

export const useRemindersStore = create<RemindersStore>((set, get) => ({
  reminders: [],
  setFromDb: (data) => set({ reminders: data.reminders ?? [] }),
  addReminder: (r) => {
    set(s => ({ reminders: [...s.reminders, { ...r, id: generateId(), status: 'active' }] }))
    sync(get().reminders)
  },
  deleteReminder: (id) => {
    set(s => ({ reminders: s.reminders.filter(r => r.id !== id) }))
    sync(get().reminders)
  },
  dismissReminder: (id) => {
    set(s => ({
      reminders: s.reminders.map(r => r.id === id ? { ...r, status: 'dismissed' as const } : r),
    }))
    sync(get().reminders)
  },
  markMissed: (id) => {
    set(s => ({
      reminders: s.reminders.map(r => r.id === id ? { ...r, status: 'missed' as const } : r),
    }))
    sync(get().reminders)
  },
  archivePast: () => {
    const now = new Date().toISOString()
    set(s => ({
      reminders: s.reminders.map(r =>
        r.status === 'dismissed' && r.datetime < now ? { ...r, status: 'archived' as const } : r
      ),
    }))
    sync(get().reminders)
  },
  missedCount: () => get().reminders.filter(r => r.status === 'missed').length,
}))
