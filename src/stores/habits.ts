import { create } from 'zustand'
import { Habit } from '../types'
import { generateId, today, debounce } from '../lib/utils'
import { syncSection } from '../lib/sync'

interface HabitsStore {
  habits: Habit[]
  setFromDb: (data: { habits: Habit[] }) => void
  addHabit: (habit: Omit<Habit, 'id' | 'log'>) => void
  deleteHabit: (id: string) => void
  logHabit: (id: string, value: boolean | number) => void
}

const _syncHabits = (habits: Habit[]) => syncSection('habits', { habits })
const sync = debounce(_syncHabits as unknown as (...args: unknown[]) => void, 500) as typeof _syncHabits

export const useHabitsStore = create<HabitsStore>((set, get) => ({
  habits: [],
  setFromDb: (data) => set({ habits: data.habits ?? [] }),
  addHabit: (habit) => {
    set(s => ({ habits: [...s.habits, { ...habit, id: generateId(), log: {} }] }))
    sync(get().habits)
  },
  deleteHabit: (id) => {
    set(s => ({ habits: s.habits.filter(h => h.id !== id) }))
    sync(get().habits)
  },
  logHabit: (id, value) => {
    set(s => ({
      habits: s.habits.map(h =>
        h.id === id ? { ...h, log: { ...h.log, [today()]: value } } : h
      ),
    }))
    sync(get().habits)
  },
}))
