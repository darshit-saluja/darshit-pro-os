import { create } from 'zustand'
import { WaterEntry } from '../types'
import { generateId, today, debounce } from '../lib/utils'
import { syncSection } from '../lib/sync'

interface WaterStore {
  entries: WaterEntry[]
  goal: number
  currentDay: string
  setFromDb: (data: { entries: WaterEntry[]; goal: number; currentDay: string }) => void
  addWater: (amount: number) => void
  updateGoal: (goal: number) => void
  midnightReset: () => void
  todayTotal: () => number
}

const _syncWater = (entries: WaterEntry[], goal: number, currentDay: string) =>
  syncSection('water', { entries, goal, currentDay })
const sync = debounce(_syncWater as unknown as (...args: unknown[]) => void, 500) as typeof _syncWater

export const useWaterStore = create<WaterStore>((set, get) => ({
  entries: [],
  goal: 2.5,
  currentDay: today(),
  setFromDb: (data) => set({
    entries: data.entries ?? [],
    goal: data.goal ?? 2.5,
    currentDay: data.currentDay ?? today(),
  }),
  addWater: (amount) => {
    set(s => ({
      entries: [...s.entries, { id: generateId(), timestamp: new Date().toISOString(), amount }],
    }))
    sync(get().entries, get().goal, get().currentDay)
  },
  updateGoal: (goal) => {
    set({ goal })
    sync(get().entries, goal, get().currentDay)
  },
  midnightReset: () => {
    set({ entries: [], currentDay: today() })
    sync([], get().goal, today())
  },
  todayTotal: () => {
    const t = today()
    return get().entries
      .filter(e => e.timestamp.startsWith(t))
      .reduce((sum, e) => sum + e.amount, 0)
  },
}))
