export type HabitType = 'yesno' | 'countable' | 'time' | 'negative'

export interface Habit {
  id: string
  name: string
  emoji?: string
  type: HabitType
  target?: number
  log: Record<string, number | boolean>
}

export interface Task {
  id: string
  title: string
  done: boolean
  createdAt: string
}

export interface Exercise {
  name: string
  sets: number
  reps: number
  weight: number
}

export interface WorkoutSession {
  id: string
  date: string
  name: string
  exercises: Exercise[]
  notes?: string
}

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'

export interface MealEntry {
  id: string
  date: string
  mealType: MealType
  food: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface MacroGoals {
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface WaterEntry {
  id: string
  timestamp: string
  amount: number
}

export type RepeatOption = 'once' | 'daily' | 'weekly' | string[]

export type ReminderStatus = 'active' | 'dismissed' | 'missed' | 'archived'

export interface Reminder {
  id: string
  title: string
  datetime: string
  repeat: RepeatOption
  status: ReminderStatus
}

export type BillingCycle = 'monthly' | 'yearly'

export interface Subscription {
  id: string
  name: string
  cost: number
  cycle: BillingCycle
  renewalDate: string
  active: boolean
}

export type BookStatus = 'want' | 'reading' | 'finished'

export interface Book {
  id: string
  title: string
  author: string
  status: BookStatus
  notes?: string
}

export interface ToastItem {
  id: string
  message: string
  type?: 'info' | 'reminder'
}
