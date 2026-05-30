import { create } from 'zustand'
import { MealEntry, MacroGoals } from '../types'
import { generateId, today, debounce } from '../lib/utils'
import { syncSection } from '../lib/sync'

interface DietStore {
  meals: MealEntry[]
  goals: MacroGoals
  setFromDb: (data: { meals: MealEntry[]; goals: MacroGoals }) => void
  addMeal: (meal: Omit<MealEntry, 'id' | 'date'>) => void
  deleteMeal: (id: string) => void
  updateGoals: (goals: MacroGoals) => void
  todayTotals: () => MacroGoals
}

const DEFAULT_GOALS: MacroGoals = { calories: 2000, protein: 150, carbs: 250, fat: 70 }

const _syncDiet = (meals: MealEntry[], goals: MacroGoals) => syncSection('diet', { meals, goals })
const sync = debounce(_syncDiet as unknown as (...args: unknown[]) => void, 500) as typeof _syncDiet

export const useDietStore = create<DietStore>((set, get) => ({
  meals: [],
  goals: DEFAULT_GOALS,
  setFromDb: (data) => set({ meals: data.meals ?? [], goals: data.goals ?? DEFAULT_GOALS }),
  addMeal: (meal) => {
    set(s => ({ meals: [...s.meals, { ...meal, id: generateId(), date: today() }] }))
    sync(get().meals, get().goals)
  },
  deleteMeal: (id) => {
    set(s => ({ meals: s.meals.filter(m => m.id !== id) }))
    sync(get().meals, get().goals)
  },
  updateGoals: (goals) => {
    set({ goals })
    sync(get().meals, goals)
  },
  todayTotals: () => {
    const t = today()
    return get().meals.filter(m => m.date === t).reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: acc.protein + m.protein,
        carbs: acc.carbs + m.carbs,
        fat: acc.fat + m.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    )
  },
}))
