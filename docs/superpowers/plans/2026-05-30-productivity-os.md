# Productivity OS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-user, cross-device productivity web app with 9 sections, iOS-inspired design, and Supabase cloud sync.

**Architecture:** Vite + React + TypeScript SPA with React Router v6 for routing, Zustand for per-section state, and Supabase as a key-value cloud store (one JSONB row per section). All state auto-syncs to Supabase on change (debounced 500ms); on app mount all keys are fetched and stores hydrated.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS v3, React Router v6, Zustand, @supabase/supabase-js, Vitest, @testing-library/react

---

## File Map

```
src/
  main.tsx
  App.tsx
  router.tsx
  index.css
  lib/
    supabase.ts          supabase client singleton
    sync.ts              hydrate() and syncSection() helpers
    utils.ts             toDateStr, calculateStreak, debounce, generateId
  stores/
    habits.ts
    tasks.ts
    workouts.ts
    diet.ts
    water.ts
    reminders.ts
    subscriptions.ts
    books.ts
    toast.ts             global toast queue
  hooks/
    useMidnightReset.ts
    useReminderPolling.ts
  components/
    layout/
      AppLayout.tsx
      Sidebar.tsx
      BottomTabs.tsx
    shared/
      Card.tsx
      Button.tsx
      ProgressRing.tsx
      ProgressBar.tsx
      Toggle.tsx
      ToastContainer.tsx
      Modal.tsx
      Autocomplete.tsx
  pages/
    Dashboard.tsx
    Workouts.tsx
    Diet.tsx
    Habits.tsx
    Tasks.tsx
    Water.tsx
    Reminders.tsx
    Subscriptions.tsx
    Books.tsx
```

---

## Supabase Setup (do this before Task 1)

1. Go to supabase.com → New project → pick a name and region, save the password
2. Wait for provisioning (~2 min)
3. Go to **SQL Editor** → run:
```sql
create table app_data (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);
```
4. Go to **Project Settings → API** → copy **Project URL** and **anon public key**
5. Create `PRODUCTIVITY OS/.env.local`:
```
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

---

## Task 1: Scaffold + Config

**Files:**
- Create: `package.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `tsconfig.json`, `index.html`, `src/index.css`

- [ ] **Step 1: Scaffold Vite project**

Run in `PRODUCTIVITY OS/` directory:
```bash
npm create vite@latest . -- --template react-ts --yes
```

- [ ] **Step 2: Install dependencies**
```bash
npm install react-router-dom zustand @supabase/supabase-js
npm install -D tailwindcss postcss autoprefixer vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
npx tailwindcss init -p
```

- [ ] **Step 3: Configure Tailwind**

Replace `tailwind.config.js` with:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: '#30C9A0',
        background: '#F2F2F7',
        'text-primary': '#1C1C1E',
        'text-secondary': '#6C6C70',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        btn: '12px',
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 4: Write `src/index.css`**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #F2F2F7;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif;
  color: #1C1C1E;
}

.glass {
  background: rgba(255, 255, 255, 0.80);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.08);
}
```

- [ ] **Step 5: Configure Vitest in `vite.config.ts`**
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
})
```

- [ ] **Step 6: Create `src/test-setup.ts`**
```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 7: Update `index.html` title**

Change `<title>Vite + React + TS</title>` to `<title>Productivity OS</title>`

- [ ] **Step 8: Commit**
```bash
git init
git add .
git commit -m "chore: scaffold Vite + React + Tailwind project"
```

---

## Task 2: Utilities + Types + Supabase

**Files:**
- Create: `src/lib/utils.ts`, `src/lib/supabase.ts`, `src/lib/sync.ts`, `src/types/index.ts`
- Create: `src/lib/utils.test.ts`

- [ ] **Step 1: Write `src/types/index.ts`**
```ts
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
```

- [ ] **Step 2: Write `src/lib/utils.ts`**
```ts
export function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function today(): string {
  return toDateStr(new Date())
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11)
}

export function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>
  return ((...args: unknown[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }) as T
}

export function calculateStreak(log: Record<string, boolean | number>): number {
  const d = new Date()
  let streak = 0
  // If today not logged, start counting from yesterday
  if (!log[toDateStr(d)]) d.setDate(d.getDate() - 1)
  for (let i = 0; i < 1000; i++) {
    if (log[toDateStr(d)]) {
      streak++
      d.setDate(d.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

export function monthlyEquivalent(cost: number, cycle: 'monthly' | 'yearly'): number {
  return cycle === 'yearly' ? cost / 12 : cost
}

export function getLast30Days(): string[] {
  const days: string[] = []
  const d = new Date()
  for (let i = 29; i >= 0; i--) {
    const day = new Date(d)
    day.setDate(d.getDate() - i)
    days.push(toDateStr(day))
  }
  return days
}

export function getLast7Days(): string[] {
  return getLast30Days().slice(-7)
}
```

- [ ] **Step 3: Write `src/lib/utils.test.ts`**
```ts
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { calculateStreak, monthlyEquivalent, getLast7Days, toDateStr, generateId } from './utils'

describe('calculateStreak', () => {
  it('returns 0 when log is empty', () => {
    expect(calculateStreak({})).toBe(0)
  })

  it('counts consecutive days ending today', () => {
    const log: Record<string, boolean> = {}
    const d = new Date()
    for (let i = 0; i < 5; i++) {
      const day = new Date(d)
      day.setDate(d.getDate() - i)
      log[toDateStr(day)] = true
    }
    expect(calculateStreak(log)).toBe(5)
  })

  it('does not break streak when today is not yet logged', () => {
    const log: Record<string, boolean> = {}
    const d = new Date()
    // log yesterday and day before
    for (let i = 1; i <= 3; i++) {
      const day = new Date(d)
      day.setDate(d.getDate() - i)
      log[toDateStr(day)] = true
    }
    expect(calculateStreak(log)).toBe(3)
  })

  it('breaks on a missing day', () => {
    const log: Record<string, boolean> = {}
    const d = new Date()
    log[toDateStr(d)] = true
    // skip yesterday, log 2 days ago
    const twoDaysAgo = new Date(d)
    twoDaysAgo.setDate(d.getDate() - 2)
    log[toDateStr(twoDaysAgo)] = true
    expect(calculateStreak(log)).toBe(1)
  })
})

describe('monthlyEquivalent', () => {
  it('returns cost as-is for monthly', () => {
    expect(monthlyEquivalent(10, 'monthly')).toBe(10)
  })

  it('divides by 12 for yearly', () => {
    expect(monthlyEquivalent(120, 'yearly')).toBe(10)
  })
})

describe('getLast7Days', () => {
  it('returns 7 items', () => {
    expect(getLast7Days()).toHaveLength(7)
  })

  it('last item is today', () => {
    const days = getLast7Days()
    expect(days[6]).toBe(toDateStr(new Date()))
  })
})

describe('generateId', () => {
  it('returns unique values', () => {
    expect(generateId()).not.toBe(generateId())
  })
})
```

- [ ] **Step 4: Run tests — expect all pass**
```bash
npx vitest run src/lib/utils.test.ts
```
Expected: 8 tests pass.

- [ ] **Step 5: Write `src/lib/supabase.ts`**
```ts
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(url, key)
```

- [ ] **Step 6: Write `src/lib/sync.ts`**
```ts
import { supabase } from './supabase'

export async function syncSection(key: string, value: unknown): Promise<void> {
  await supabase.from('app_data').upsert({ key, value, updated_at: new Date().toISOString() })
}

export async function hydrateAll(): Promise<Record<string, unknown>> {
  const { data, error } = await supabase.from('app_data').select('key, value')
  if (error || !data) return {}
  return Object.fromEntries(data.map(row => [row.key, row.value]))
}
```

- [ ] **Step 7: Commit**
```bash
git add src/
git commit -m "feat: types, utils, Supabase client and sync helpers"
```

---

## Task 3: Zustand Stores

**Files:** `src/stores/habits.ts`, `tasks.ts`, `workouts.ts`, `diet.ts`, `water.ts`, `reminders.ts`, `subscriptions.ts`, `books.ts`, `toast.ts`

- [ ] **Step 1: Write `src/stores/toast.ts`**
```ts
import { create } from 'zustand'
import { ToastItem } from '../types'
import { generateId } from '../lib/utils'

interface ToastStore {
  toasts: ToastItem[]
  addToast: (message: string, type?: ToastItem['type']) => void
  removeToast: (id: string) => void
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (message, type = 'info') =>
    set(s => ({ toasts: [...s.toasts, { id: generateId(), message, type }] })),
  removeToast: (id) =>
    set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}))
```

- [ ] **Step 2: Write `src/stores/habits.ts`**
```ts
import { create } from 'zustand'
import { Habit } from '../types'
import { generateId, today } from '../lib/utils'
import { syncSection } from '../lib/sync'
import { debounce } from '../lib/utils'

interface HabitsStore {
  habits: Habit[]
  setFromDb: (data: { habits: Habit[] }) => void
  addHabit: (habit: Omit<Habit, 'id' | 'log'>) => void
  deleteHabit: (id: string) => void
  logHabit: (id: string, value: boolean | number) => void
}

const sync = debounce((habits: Habit[]) => syncSection('habits', { habits }), 500)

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
```

- [ ] **Step 3: Write `src/stores/tasks.ts`**
```ts
import { create } from 'zustand'
import { Task } from '../types'
import { generateId, today } from '../lib/utils'
import { syncSection } from '../lib/sync'
import { debounce } from '../lib/utils'

interface TasksStore {
  tasks: Task[]
  lastResetDate: string
  setFromDb: (data: { tasks: Task[]; lastResetDate: string }) => void
  addTask: (title: string) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  clearCompleted: () => void
  midnightReset: () => void
}

const sync = debounce((tasks: Task[], lastResetDate: string) =>
  syncSection('tasks', { tasks, lastResetDate }), 500)

export const useTasksStore = create<TasksStore>((set, get) => ({
  tasks: [],
  lastResetDate: today(),
  setFromDb: (data) => set({
    tasks: data.tasks ?? [],
    lastResetDate: data.lastResetDate ?? today(),
  }),
  addTask: (title) => {
    set(s => ({ tasks: [...s.tasks, { id: generateId(), title, done: false, createdAt: new Date().toISOString() }] }))
    sync(get().tasks, get().lastResetDate)
  },
  toggleTask: (id) => {
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t) }))
    sync(get().tasks, get().lastResetDate)
  },
  deleteTask: (id) => {
    set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }))
    sync(get().tasks, get().lastResetDate)
  },
  clearCompleted: () => {
    set(s => ({ tasks: s.tasks.filter(t => !t.done) }))
    sync(get().tasks, get().lastResetDate)
  },
  midnightReset: () => {
    set(s => ({
      tasks: s.tasks.filter(t => !t.done),
      lastResetDate: today(),
    }))
    sync(get().tasks, get().lastResetDate)
  },
}))
```

- [ ] **Step 4: Write `src/stores/workouts.ts`**
```ts
import { create } from 'zustand'
import { WorkoutSession } from '../types'
import { generateId } from '../lib/utils'
import { syncSection } from '../lib/sync'
import { debounce } from '../lib/utils'

interface WorkoutsStore {
  sessions: WorkoutSession[]
  exerciseHistory: string[]
  setFromDb: (data: { sessions: WorkoutSession[]; exerciseHistory: string[] }) => void
  addSession: (session: Omit<WorkoutSession, 'id'>) => void
  deleteSession: (id: string) => void
}

const sync = debounce((sessions: WorkoutSession[], exerciseHistory: string[]) =>
  syncSection('workouts', { sessions, exerciseHistory }), 500)

export const useWorkoutsStore = create<WorkoutsStore>((set, get) => ({
  sessions: [],
  exerciseHistory: [],
  setFromDb: (data) => set({
    sessions: data.sessions ?? [],
    exerciseHistory: data.exerciseHistory ?? [],
  }),
  addSession: (session) => {
    const newSession = { ...session, id: generateId() }
    const newNames = session.exercises.map(e => e.name)
    set(s => ({
      sessions: [newSession, ...s.sessions],
      exerciseHistory: Array.from(new Set([...s.exerciseHistory, ...newNames])).sort(),
    }))
    sync(get().sessions, get().exerciseHistory)
  },
  deleteSession: (id) => {
    set(s => ({ sessions: s.sessions.filter(s => s.id !== id) }))
    sync(get().sessions, get().exerciseHistory)
  },
}))
```

- [ ] **Step 5: Write `src/stores/diet.ts`**
```ts
import { create } from 'zustand'
import { MealEntry, MacroGoals } from '../types'
import { generateId, today } from '../lib/utils'
import { syncSection } from '../lib/sync'
import { debounce } from '../lib/utils'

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

const sync = debounce((meals: MealEntry[], goals: MacroGoals) =>
  syncSection('diet', { meals, goals }), 500)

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
```

- [ ] **Step 6: Write `src/stores/water.ts`**
```ts
import { create } from 'zustand'
import { WaterEntry } from '../types'
import { generateId, today } from '../lib/utils'
import { syncSection } from '../lib/sync'
import { debounce } from '../lib/utils'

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

const sync = debounce((entries: WaterEntry[], goal: number, currentDay: string) =>
  syncSection('water', { entries, goal, currentDay }), 500)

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
  todayTotal: () => get().entries.reduce((sum, e) => sum + e.amount, 0),
}))
```

- [ ] **Step 7: Write `src/stores/reminders.ts`**
```ts
import { create } from 'zustand'
import { Reminder } from '../types'
import { generateId } from '../lib/utils'
import { syncSection } from '../lib/sync'
import { debounce } from '../lib/utils'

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

const sync = debounce((reminders: Reminder[]) => syncSection('reminders', { reminders }), 500)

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
```

- [ ] **Step 8: Write `src/stores/subscriptions.ts`**
```ts
import { create } from 'zustand'
import { Subscription } from '../types'
import { generateId, monthlyEquivalent } from '../lib/utils'
import { syncSection } from '../lib/sync'
import { debounce } from '../lib/utils'

interface SubscriptionsStore {
  subscriptions: Subscription[]
  setFromDb: (data: { subscriptions: Subscription[] }) => void
  addSubscription: (s: Omit<Subscription, 'id'>) => void
  deleteSubscription: (id: string) => void
  toggleActive: (id: string) => void
  totalMonthly: () => number
}

const sync = debounce((subs: Subscription[]) => syncSection('subscriptions', { subscriptions: subs }), 500)

export const useSubscriptionsStore = create<SubscriptionsStore>((set, get) => ({
  subscriptions: [],
  setFromDb: (data) => set({ subscriptions: data.subscriptions ?? [] }),
  addSubscription: (s) => {
    set(st => ({ subscriptions: [...st.subscriptions, { ...s, id: generateId() }] }))
    sync(get().subscriptions)
  },
  deleteSubscription: (id) => {
    set(s => ({ subscriptions: s.subscriptions.filter(s => s.id !== id) }))
    sync(get().subscriptions)
  },
  toggleActive: (id) => {
    set(s => ({
      subscriptions: s.subscriptions.map(s =>
        s.id === id ? { ...s, active: !s.active } : s
      ),
    }))
    sync(get().subscriptions)
  },
  totalMonthly: () =>
    get().subscriptions
      .filter(s => s.active)
      .reduce((sum, s) => sum + monthlyEquivalent(s.cost, s.cycle), 0),
}))
```

- [ ] **Step 9: Write `src/stores/books.ts`**
```ts
import { create } from 'zustand'
import { Book, BookStatus } from '../types'
import { generateId } from '../lib/utils'
import { syncSection } from '../lib/sync'
import { debounce } from '../lib/utils'

interface BooksStore {
  books: Book[]
  setFromDb: (data: { books: Book[] }) => void
  addBook: (book: Omit<Book, 'id'>) => void
  deleteBook: (id: string) => void
  moveBook: (id: string, status: BookStatus) => void
  updateNotes: (id: string, notes: string) => void
}

const sync = debounce((books: Book[]) => syncSection('books', { books }), 500)

export const useBooksStore = create<BooksStore>((set, get) => ({
  books: [],
  setFromDb: (data) => set({ books: data.books ?? [] }),
  addBook: (book) => {
    set(s => ({ books: [...s.books, { ...book, id: generateId() }] }))
    sync(get().books)
  },
  deleteBook: (id) => {
    set(s => ({ books: s.books.filter(b => b.id !== id) }))
    sync(get().books)
  },
  moveBook: (id, status) => {
    set(s => ({ books: s.books.map(b => b.id === id ? { ...b, status } : b) }))
    sync(get().books)
  },
  updateNotes: (id, notes) => {
    set(s => ({ books: s.books.map(b => b.id === id ? { ...b, notes } : b) }))
    sync(get().books)
  },
}))
```

- [ ] **Step 10: Commit**
```bash
git add src/stores/ src/types/
git commit -m "feat: all Zustand stores with Supabase sync"
```

---

## Task 4: Layout + Routing

**Files:** `src/App.tsx`, `src/router.tsx`, `src/main.tsx`, `src/components/layout/AppLayout.tsx`, `src/components/layout/Sidebar.tsx`, `src/components/layout/BottomTabs.tsx`

- [ ] **Step 1: Write `src/router.tsx`**
```tsx
import { createBrowserRouter } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import Workouts from './pages/Workouts'
import Diet from './pages/Diet'
import Habits from './pages/Habits'
import Tasks from './pages/Tasks'
import Water from './pages/Water'
import Reminders from './pages/Reminders'
import Subscriptions from './pages/Subscriptions'
import Books from './pages/Books'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'workouts', element: <Workouts /> },
      { path: 'diet', element: <Diet /> },
      { path: 'habits', element: <Habits /> },
      { path: 'tasks', element: <Tasks /> },
      { path: 'water', element: <Water /> },
      { path: 'reminders', element: <Reminders /> },
      { path: 'subscriptions', element: <Subscriptions /> },
      { path: 'books', element: <Books /> },
    ],
  },
])
```

- [ ] **Step 2: Write `src/main.tsx`**
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
```

- [ ] **Step 3: Write `src/components/layout/Sidebar.tsx`**

Nav items array drives both Sidebar and BottomTabs. Icons use Unicode emoji as placeholders — replace with an icon library (e.g. lucide-react) if desired.

```tsx
import { NavLink } from 'react-router-dom'
import { useRemindersStore } from '../../stores/reminders'

const NAV = [
  { to: '/', label: 'Home', icon: '🏠', end: true },
  { to: '/workouts', label: 'Workouts', icon: '💪' },
  { to: '/diet', label: 'Diet', icon: '🥗' },
  { to: '/habits', label: 'Habits', icon: '🔥' },
  { to: '/tasks', label: 'Tasks', icon: '✅' },
  { to: '/water', label: 'Water', icon: '💧' },
  { to: '/reminders', label: 'Reminders', icon: '🔔' },
  { to: '/subscriptions', label: 'Subscriptions', icon: '💳' },
  { to: '/books', label: 'Books', icon: '📚' },
]

export default function Sidebar() {
  const missedCount = useRemindersStore(s => s.missedCount())

  return (
    <aside className="hidden md:flex flex-col w-56 min-h-screen bg-white/80 backdrop-blur-xl border-r border-black/[0.06] px-3 py-6 gap-1">
      <div className="px-3 mb-6">
        <h1 className="text-lg font-semibold text-text-primary">Productivity OS</h1>
      </div>
      {NAV.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm transition-colors ${
              isActive
                ? 'bg-accent/15 text-accent font-medium'
                : 'text-text-secondary hover:bg-black/[0.04]'
            }`
          }
        >
          <span className="text-base">{item.icon}</span>
          <span>{item.label}</span>
          {item.to === '/reminders' && missedCount > 0 && (
            <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {missedCount}
            </span>
          )}
        </NavLink>
      ))}
    </aside>
  )
}
```

- [ ] **Step 4: Write `src/components/layout/BottomTabs.tsx`**
```tsx
import { NavLink } from 'react-router-dom'
import { useRemindersStore } from '../../stores/reminders'

const NAV = [
  { to: '/', label: 'Home', icon: '🏠', end: true },
  { to: '/workouts', label: 'Workouts', icon: '💪' },
  { to: '/diet', label: 'Diet', icon: '🥗' },
  { to: '/habits', label: 'Habits', icon: '🔥' },
  { to: '/tasks', label: 'Tasks', icon: '✅' },
  { to: '/water', label: 'Water', icon: '💧' },
  { to: '/reminders', label: 'Reminders', icon: '🔔' },
  { to: '/subscriptions', label: 'Subs', icon: '💳' },
  { to: '/books', label: 'Books', icon: '📚' },
]

export default function BottomTabs() {
  const missedCount = useRemindersStore(s => s.missedCount())

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-black/[0.06] flex justify-around px-2 pb-safe-area-inset-bottom z-50">
      {NAV.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-0.5 py-2 px-1 min-w-0 flex-1 ${
              isActive ? 'text-accent' : 'text-text-secondary'
            }`
          }
        >
          <span className="text-xl leading-none">{item.icon}</span>
          <span className="text-[10px]">{item.label}</span>
          {item.to === '/reminders' && missedCount > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white text-[8px] rounded-full w-4 h-4 flex items-center justify-center">
              {missedCount}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
```

- [ ] **Step 5: Write `src/components/layout/AppLayout.tsx`**
```tsx
import { Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import Sidebar from './Sidebar'
import BottomTabs from './BottomTabs'
import ToastContainer from '../shared/ToastContainer'
import { hydrateAll } from '../../lib/sync'
import { useHabitsStore } from '../../stores/habits'
import { useTasksStore } from '../../stores/tasks'
import { useWorkoutsStore } from '../../stores/workouts'
import { useDietStore } from '../../stores/diet'
import { useWaterStore } from '../../stores/water'
import { useRemindersStore } from '../../stores/reminders'
import { useSubscriptionsStore } from '../../stores/subscriptions'
import { useBooksStore } from '../../stores/books'
import { useMidnightReset } from '../../hooks/useMidnightReset'
import { useReminderPolling } from '../../hooks/useReminderPolling'
import { today } from '../../lib/utils'

export default function AppLayout() {
  const setHabits = useHabitsStore(s => s.setFromDb)
  const setTasks = useTasksStore(s => s.setFromDb)
  const setWorkouts = useWorkoutsStore(s => s.setFromDb)
  const setDiet = useDietStore(s => s.setFromDb)
  const setWater = useWaterStore(s => s.setFromDb)
  const setReminders = useRemindersStore(s => s.setFromDb)
  const setSubscriptions = useSubscriptionsStore(s => s.setFromDb)
  const setBooks = useBooksStore(s => s.setFromDb)
  const markMissed = useRemindersStore(s => s.markMissed)
  const reminders = useRemindersStore(s => s.reminders)
  const taskReset = useTasksStore(s => s.midnightReset)
  const waterReset = useWaterStore(s => s.midnightReset)

  useEffect(() => {
    hydrateAll().then(data => {
      if (data.habits) setHabits(data.habits as never)
      if (data.tasks) setTasks(data.tasks as never)
      if (data.workouts) setWorkouts(data.workouts as never)
      if (data.diet) setDiet(data.diet as never)
      if (data.water) setWater(data.water as never)
      if (data.reminders) setReminders(data.reminders as never)
      if (data.subscriptions) setSubscriptions(data.subscriptions as never)
      if (data.books) setBooks(data.books as never)
    })
  }, [])

  // Mark missed reminders on open
  useEffect(() => {
    const now = new Date().toISOString()
    reminders
      .filter(r => r.status === 'active' && r.datetime < now)
      .forEach(r => markMissed(r.id))
  }, [reminders.length])

  useMidnightReset(() => {
    taskReset()
    waterReset()
  })
  useReminderPolling()

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Outlet />
        </div>
      </main>
      <BottomTabs />
      <ToastContainer />
    </div>
  )
}
```

- [ ] **Step 6: Create placeholder page files** (so the router doesn't error on first run)

Create each of these with just a named export returning a `<div>` with the page name. Example for `src/pages/Dashboard.tsx`:
```tsx
export default function Dashboard() {
  return <div>Dashboard</div>
}
```

Repeat for: `Workouts`, `Diet`, `Habits`, `Tasks`, `Water`, `Reminders`, `Subscriptions`, `Books`.

- [ ] **Step 7: Write `src/hooks/useMidnightReset.ts`**
```ts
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
```

- [ ] **Step 8: Write `src/hooks/useReminderPolling.ts`**
```ts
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
```

- [ ] **Step 9: Run dev server — verify no errors**
```bash
npm run dev
```
Expected: App opens, sidebar visible on desktop, bottom tabs on mobile, all 9 routes reachable.

- [ ] **Step 10: Commit**
```bash
git add src/
git commit -m "feat: layout, routing, hydration, midnight reset, reminder polling"
```

---

## Task 5: Shared Components

**Files:** `src/components/shared/Card.tsx`, `Button.tsx`, `ProgressRing.tsx`, `ProgressBar.tsx`, `Toggle.tsx`, `ToastContainer.tsx`, `Modal.tsx`, `Autocomplete.tsx`

- [ ] **Step 1: Write `src/components/shared/Card.tsx`**
```tsx
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
}

export default function Card({ children, className = '', onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`glass rounded-card p-4 ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
```

- [ ] **Step 2: Write `src/components/shared/Button.tsx`**
```tsx
import { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger'
  children: ReactNode
}

export default function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
  const base = 'px-4 py-2 rounded-btn text-sm font-medium transition-all active:scale-95 disabled:opacity-50'
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent/90',
    ghost: 'bg-black/[0.06] text-text-primary hover:bg-black/[0.10]',
    danger: 'bg-red-500 text-white hover:bg-red-600',
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
```

- [ ] **Step 3: Write `src/components/shared/Toggle.tsx`**
```tsx
interface ToggleProps {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
}

export default function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      {label && <span className="text-sm text-text-primary">{label}</span>}
      <div
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-black/20'}`}
      >
        <div
          className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            checked ? 'translate-x-5.5' : 'translate-x-0.5'
          }`}
        />
      </div>
    </label>
  )
}
```

- [ ] **Step 4: Write `src/components/shared/ProgressRing.tsx`**
```tsx
interface ProgressRingProps {
  value: number    // current
  max: number      // goal
  size?: number    // px, default 120
  stroke?: number  // default 10
  label?: string
  sublabel?: string
}

export default function ProgressRing({ value, max, size = 120, stroke = 10, label, sublabel }: ProgressRingProps) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(value / max, 1)
  const offset = circ * (1 - pct)

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="#30C9A0" strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.4s ease' }}
        />
      </svg>
      {label && <span className="text-sm font-semibold text-text-primary">{label}</span>}
      {sublabel && <span className="text-xs text-text-secondary">{sublabel}</span>}
    </div>
  )
}
```

- [ ] **Step 5: Write `src/components/shared/ProgressBar.tsx`**
```tsx
interface ProgressBarProps {
  label: string
  value: number
  max: number
  unit?: string
}

export default function ProgressBar({ label, value, max, unit = '' }: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs text-text-secondary">
        <span>{label}</span>
        <span>{value.toFixed(0)}{unit} / {max}{unit}</span>
      </div>
      <div className="h-2 bg-black/[0.06] rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Write `src/components/shared/ToastContainer.tsx`**
```tsx
import { useEffect } from 'react'
import { useToastStore } from '../../stores/toast'

export default function ToastContainer() {
  const toasts = useToastStore(s => s.toasts)
  const removeToast = useToastStore(s => s.removeToast)

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-80">
      {toasts.map(t => (
        <Toast key={t.id} message={t.message} onDismiss={() => removeToast(t.id)} />
      ))}
    </div>
  )
}

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      onClick={onDismiss}
      className="glass rounded-card px-4 py-3 text-sm text-text-primary shadow-lg cursor-pointer flex items-center gap-2 animate-in slide-in-from-top-2"
    >
      <span className="text-base">🔔</span>
      {message}
    </div>
  )
}
```

- [ ] **Step 7: Write `src/components/shared/Modal.tsx`**
```tsx
import { ReactNode, useEffect } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-t-card md:rounded-card w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4">
        {title && <h2 className="text-base font-semibold text-text-primary">{title}</h2>}
        {children}
      </div>
    </div>
  )
}
```

- [ ] **Step 8: Write `src/components/shared/Autocomplete.tsx`**
```tsx
import { useState, useRef, useEffect } from 'react'

interface AutocompleteProps {
  value: string
  onChange: (v: string) => void
  suggestions: string[]
  placeholder?: string
  className?: string
}

export default function Autocomplete({ value, onChange, suggestions, placeholder, className = '' }: AutocompleteProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const filtered = value.length > 0
    ? suggestions.filter(s => s.toLowerCase().startsWith(value.toLowerCase()) && s !== value)
    : []

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <input
        className={`w-full px-3 py-2 rounded-btn border border-black/[0.08] bg-white/60 text-sm text-text-primary outline-none focus:ring-2 focus:ring-accent/30 ${className}`}
        value={value}
        onChange={e => { onChange(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-10 top-full left-0 right-0 mt-1 glass rounded-btn overflow-hidden shadow-lg">
          {filtered.slice(0, 6).map(s => (
            <li
              key={s}
              className="px-3 py-2 text-sm text-text-primary hover:bg-accent/10 cursor-pointer"
              onMouseDown={() => { onChange(s); setOpen(false) }}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
```

- [ ] **Step 9: Commit**
```bash
git add src/components/
git commit -m "feat: shared components (Card, Button, Toggle, ProgressRing, ProgressBar, Toast, Modal, Autocomplete)"
```

---

## Task 6: Tasks Page

**Files:** `src/pages/Tasks.tsx`

- [ ] **Step 1: Replace placeholder with full implementation**

```tsx
import { useState } from 'react'
import { useTasksStore } from '../stores/tasks'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'

export default function Tasks() {
  const { tasks, addTask, toggleTask, deleteTask, clearCompleted } = useTasksStore()
  const [input, setInput] = useState('')

  const active = tasks.filter(t => !t.done)
  const done = tasks.filter(t => t.done)

  function handleAdd() {
    const title = input.trim()
    if (!title) return
    addTask(title)
    setInput('')
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-text-primary">Tasks</h1>

      <Card>
        <div className="flex gap-2">
          <input
            className="flex-1 px-3 py-2 rounded-btn border border-black/[0.08] bg-white/60 text-sm outline-none focus:ring-2 focus:ring-accent/30"
            placeholder="Add a task..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <Button onClick={handleAdd}>Add</Button>
        </div>
      </Card>

      <div className="flex flex-col gap-2">
        {active.map(task => (
          <Card key={task.id}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleTask(task.id)}
                className="w-5 h-5 rounded-full border-2 border-accent flex-shrink-0"
              />
              <span className="flex-1 text-sm text-text-primary">{task.title}</span>
              <button onClick={() => deleteTask(task.id)} className="text-text-secondary text-xs hover:text-red-500">✕</button>
            </div>
          </Card>
        ))}

        {done.map(task => (
          <Card key={task.id} className="opacity-50">
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleTask(task.id)}
                className="w-5 h-5 rounded-full bg-accent flex-shrink-0 flex items-center justify-center"
              >
                <span className="text-white text-xs">✓</span>
              </button>
              <span className="flex-1 text-sm text-text-secondary line-through">{task.title}</span>
              <button onClick={() => deleteTask(task.id)} className="text-text-secondary text-xs hover:text-red-500">✕</button>
            </div>
          </Card>
        ))}
      </div>

      {done.length > 0 && (
        <Button variant="ghost" onClick={clearCompleted} className="self-start">
          Clear completed ({done.length})
        </Button>
      )}

      {tasks.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No tasks yet. Add one above.</p>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/pages/Tasks.tsx
git commit -m "feat: Tasks page with daily midnight reset"
```

---

## Task 7: Water Page

**Files:** `src/pages/Water.tsx`

- [ ] **Step 1: Replace placeholder**
```tsx
import { useWaterStore } from '../stores/water'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import ProgressRing from '../components/shared/ProgressRing'
import { useState } from 'react'

const QUICK_ADD = [0.25, 0.5, 1.0]

export default function Water() {
  const { entries, goal, addWater, updateGoal, todayTotal } = useWaterStore()
  const [editGoal, setEditGoal] = useState(false)
  const [goalInput, setGoalInput] = useState(String(goal))
  const total = todayTotal()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Water</h1>
        <button onClick={() => setEditGoal(v => !v)} className="text-sm text-accent">
          {editGoal ? 'Done' : 'Edit goal'}
        </button>
      </div>

      {editGoal && (
        <Card>
          <div className="flex items-center gap-2">
            <label className="text-sm text-text-secondary">Daily goal (L)</label>
            <input
              type="number" step="0.1" min="0.5" max="10"
              className="w-24 px-2 py-1 rounded-btn border border-black/[0.08] bg-white/60 text-sm outline-none"
              value={goalInput}
              onChange={e => setGoalInput(e.target.value)}
            />
            <Button onClick={() => { updateGoal(parseFloat(goalInput)); setEditGoal(false) }}>Save</Button>
          </div>
        </Card>
      )}

      <Card className="flex flex-col items-center gap-4 py-6">
        <ProgressRing
          value={total} max={goal} size={160} stroke={14}
          label={`${total.toFixed(2)} L`}
          sublabel={`of ${goal} L goal`}
        />
        <div className="flex gap-2">
          {QUICK_ADD.map(amt => (
            <Button key={amt} onClick={() => addWater(amt)}>+{amt} L</Button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-sm font-medium text-text-secondary mb-3">Today's log</h2>
        {entries.length === 0 && (
          <p className="text-sm text-text-secondary">Nothing logged yet.</p>
        )}
        <div className="flex flex-col gap-2">
          {[...entries].reverse().map(e => (
            <div key={e.id} className="flex justify-between text-sm">
              <span className="text-text-primary">+{e.amount} L</span>
              <span className="text-text-secondary">
                {new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/pages/Water.tsx
git commit -m "feat: Water page with progress ring and quick-add"
```

---

## Task 8: Subscriptions Page

**Files:** `src/pages/Subscriptions.tsx`

- [ ] **Step 1: Replace placeholder**
```tsx
import { useState } from 'react'
import { useSubscriptionsStore } from '../stores/subscriptions'
import { Subscription } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import Toggle from '../components/shared/Toggle'
import { monthlyEquivalent } from '../lib/utils'

const EMPTY: Omit<Subscription, 'id'> = { name: '', cost: 0, cycle: 'monthly', renewalDate: '', active: true }

export default function Subscriptions() {
  const { subscriptions, addSubscription, deleteSubscription, toggleActive, totalMonthly } = useSubscriptionsStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)

  const active = subscriptions.filter(s => s.active).sort((a, b) => a.renewalDate.localeCompare(b.renewalDate))
  const paused = subscriptions.filter(s => !s.active)

  function handleAdd() {
    if (!form.name || !form.cost || !form.renewalDate) return
    addSubscription(form)
    setForm(EMPTY)
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Subscriptions</h1>
        <Button onClick={() => setOpen(true)}>+ Add</Button>
      </div>

      <Card className="flex flex-col items-center py-6 gap-1">
        <p className="text-text-secondary text-sm">Monthly total</p>
        <p className="text-4xl font-bold text-text-primary">${totalMonthly().toFixed(2)}</p>
      </Card>

      <div className="flex flex-col gap-2">
        {active.map(s => (
          <SubRow key={s.id} sub={s} onToggle={() => toggleActive(s.id)} onDelete={() => deleteSubscription(s.id)} />
        ))}
        {paused.map(s => (
          <SubRow key={s.id} sub={s} onToggle={() => toggleActive(s.id)} onDelete={() => deleteSubscription(s.id)} />
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add subscription">
        <div className="flex flex-col gap-3">
          <input className="input" placeholder="Name (e.g. Netflix)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <div className="flex gap-2">
            <input type="number" className="input flex-1" placeholder="Cost" value={form.cost || ''} onChange={e => setForm(f => ({ ...f, cost: parseFloat(e.target.value) || 0 }))} />
            <select className="input" value={form.cycle} onChange={e => setForm(f => ({ ...f, cycle: e.target.value as 'monthly' | 'yearly' }))}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <input type="date" className="input" value={form.renewalDate} onChange={e => setForm(f => ({ ...f, renewalDate: e.target.value }))} />
          <Button onClick={handleAdd}>Save</Button>
        </div>
      </Modal>
    </div>
  )
}

function SubRow({ sub, onToggle, onDelete }: { sub: Subscription; onToggle: () => void; onDelete: () => void }) {
  const monthly = monthlyEquivalent(sub.cost, sub.cycle)
  return (
    <Card className={sub.active ? '' : 'opacity-50'}>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <p className="text-sm font-medium text-text-primary">{sub.name}</p>
          <p className="text-xs text-text-secondary">
            ${monthly.toFixed(2)}/mo · renews {sub.renewalDate}
          </p>
        </div>
        <Toggle checked={sub.active} onChange={onToggle} />
        <button onClick={onDelete} className="text-text-secondary text-xs hover:text-red-500 ml-1">✕</button>
      </div>
    </Card>
  )
}
```

- [ ] **Step 2: Add the `input` class to `src/index.css`** (shared input style used throughout)
```css
@layer components {
  .input {
    @apply px-3 py-2 rounded-btn border border-black/[0.08] bg-white/60 text-sm text-text-primary outline-none focus:ring-2 focus:ring-accent/30 w-full;
  }
}
```

- [ ] **Step 3: Commit**
```bash
git add src/pages/Subscriptions.tsx src/index.css
git commit -m "feat: Subscriptions page with monthly total"
```

---

## Task 9: Books Page

**Files:** `src/pages/Books.tsx`

- [ ] **Step 1: Replace placeholder**
```tsx
import { useState } from 'react'
import { useBooksStore } from '../stores/books'
import { Book, BookStatus } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'

const COLUMNS: { status: BookStatus; label: string }[] = [
  { status: 'want', label: 'Want to Read' },
  { status: 'reading', label: 'Currently Reading' },
  { status: 'finished', label: 'Finished' },
]

const NEXT_STATUS: Record<BookStatus, BookStatus | null> = {
  want: 'reading',
  reading: 'finished',
  finished: null,
}

export default function Books() {
  const { books, addBook, deleteBook, moveBook, updateNotes } = useBooksStore()
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ title: '', author: '', status: 'want' as BookStatus })
  const [notesId, setNotesId] = useState<string | null>(null)
  const [notesText, setNotesText] = useState('')

  function handleAdd() {
    if (!form.title || !form.author) return
    addBook({ ...form, notes: '' })
    setForm({ title: '', author: '', status: 'want' })
    setAddOpen(false)
  }

  function openNotes(book: Book) {
    setNotesId(book.id)
    setNotesText(book.notes ?? '')
  }

  function saveNotes() {
    if (notesId) updateNotes(notesId, notesText)
    setNotesId(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Books</h1>
        <Button onClick={() => setAddOpen(true)}>+ Add</Button>
      </div>

      {/* Kanban columns — horizontal scroll on mobile, side-by-side on desktop */}
      <div className="flex gap-4 overflow-x-auto pb-2">
        {COLUMNS.map(col => {
          const colBooks = books.filter(b => b.status === col.status)
          return (
            <div key={col.status} className="flex-shrink-0 w-64 md:flex-1 md:w-auto flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wide">{col.label}</h2>
                <span className="text-xs text-text-secondary">{colBooks.length}</span>
              </div>
              {colBooks.map(book => (
                <Card key={book.id}>
                  <p className="text-sm font-medium text-text-primary">{book.title}</p>
                  <p className="text-xs text-text-secondary mb-2">{book.author}</p>
                  <div className="flex gap-2 flex-wrap">
                    {NEXT_STATUS[book.status] && (
                      <button
                        className="text-xs text-accent"
                        onClick={() => moveBook(book.id, NEXT_STATUS[book.status]!)}
                      >
                        Move to {COLUMNS.find(c => c.status === NEXT_STATUS[book.status])?.label} →
                      </button>
                    )}
                    <button className="text-xs text-text-secondary" onClick={() => openNotes(book)}>Notes</button>
                    <button className="text-xs text-red-400 ml-auto" onClick={() => deleteBook(book.id)}>Delete</button>
                  </div>
                </Card>
              ))}
            </div>
          )
        })}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add book">
        <div className="flex flex-col gap-3">
          <input className="input" placeholder="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <input className="input" placeholder="Author" value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} />
          <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as BookStatus }))}>
            {COLUMNS.map(c => <option key={c.status} value={c.status}>{c.label}</option>)}
          </select>
          <Button onClick={handleAdd}>Add</Button>
        </div>
      </Modal>

      <Modal open={notesId !== null} onClose={saveNotes} title="Notes">
        <textarea
          className="input h-32 resize-none"
          value={notesText}
          onChange={e => setNotesText(e.target.value)}
          placeholder="Your notes or review..."
        />
        <Button onClick={saveNotes}>Save</Button>
      </Modal>
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/pages/Books.tsx
git commit -m "feat: Books kanban page with move button and notes"
```

---

## Task 10: Habits Page

**Files:** `src/pages/Habits.tsx`

- [ ] **Step 1: Replace placeholder**
```tsx
import { useState } from 'react'
import { useHabitsStore } from '../stores/habits'
import { Habit, HabitType } from '../types'
import { calculateStreak, getLast7Days, getLast30Days, today } from '../lib/utils'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import Toggle from '../components/shared/Toggle'

const TYPE_LABELS: Record<HabitType, string> = {
  yesno: 'Yes/No',
  countable: 'Countable',
  time: 'Time-based',
  negative: 'Negative (avoid)',
}

export default function Habits() {
  const { habits, addHabit, deleteHabit, logHabit } = useHabitsStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', emoji: '', type: 'yesno' as HabitType, target: 1 })

  function handleAdd() {
    if (!form.name) return
    addHabit({ name: form.name, emoji: form.emoji, type: form.type, target: form.target })
    setForm({ name: '', emoji: '', type: 'yesno', target: 1 })
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Habits</h1>
        <Button onClick={() => setOpen(true)}>+ Add</Button>
      </div>

      <div className="flex flex-col gap-4">
        {habits.map(habit => (
          <HabitCard key={habit.id} habit={habit} onLog={logHabit} onDelete={deleteHabit} />
        ))}
      </div>

      {habits.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No habits yet. Add one to start tracking.</p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New habit">
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <input className="input w-14" placeholder="🔥" value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} maxLength={2} />
            <input className="input flex-1" placeholder="Habit name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as HabitType }))}>
            {(Object.keys(TYPE_LABELS) as HabitType[]).map(t => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
          {(form.type === 'countable' || form.type === 'time') && (
            <input
              type="number" className="input" placeholder={form.type === 'time' ? 'Target minutes' : 'Target reps'}
              value={form.target || ''} onChange={e => setForm(f => ({ ...f, target: parseInt(e.target.value) || 1 }))}
            />
          )}
          <Button onClick={handleAdd}>Add habit</Button>
        </div>
      </Modal>
    </div>
  )
}

function HabitCard({ habit, onLog, onDelete }: {
  habit: Habit
  onLog: (id: string, value: boolean | number) => void
  onDelete: (id: string) => void
}) {
  const [input, setInput] = useState('')
  const streak = calculateStreak(habit.log)
  const last7 = getLast7Days()
  const last30 = getLast30Days()
  const todayKey = today()
  const todayValue = habit.log[todayKey]

  function handleLog() {
    if (habit.type === 'yesno' || habit.type === 'negative') {
      onLog(habit.id, !todayValue)
    } else {
      const val = parseFloat(input)
      if (!isNaN(val)) { onLog(habit.id, val); setInput('') }
    }
  }

  const isCompletedToday = habit.type === 'countable' || habit.type === 'time'
    ? (todayValue as number) >= (habit.target ?? 1)
    : !!todayValue

  return (
    <Card>
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="text-base mr-1">{habit.emoji}</span>
          <span className="font-medium text-text-primary">{habit.name}</span>
          <span className="ml-2 text-xs text-text-secondary">{TYPE_LABELS[habit.type]}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-accent">{streak}🔥</span>
          <button onClick={() => onDelete(habit.id)} className="text-xs text-text-secondary hover:text-red-400">✕</button>
        </div>
      </div>

      {/* 7-day circles */}
      <div className="flex gap-1 mb-3">
        {last7.map(d => {
          const val = habit.log[d]
          const filled = habit.type === 'countable' || habit.type === 'time'
            ? (val as number) >= (habit.target ?? 1)
            : !!val
          return (
            <div key={d} className="flex flex-col items-center gap-0.5">
              <div className={`w-6 h-6 rounded-full border-2 ${filled ? 'bg-accent border-accent' : 'border-black/[0.12]'}`} />
              <span className="text-[9px] text-text-secondary">{new Date(d).toLocaleDateString('en', { weekday: 'narrow' })}</span>
            </div>
          )
        })}
      </div>

      {/* 30-day heatmap */}
      <div className="flex flex-wrap gap-0.5 mb-3">
        {last30.map(d => {
          const val = habit.log[d]
          const filled = habit.type === 'countable' || habit.type === 'time'
            ? (val as number) >= (habit.target ?? 1)
            : !!val
          return <div key={d} className={`w-4 h-4 rounded-sm ${filled ? 'bg-accent' : 'bg-black/[0.06]'}`} title={d} />
        })}
      </div>

      {/* Log today */}
      <div className="flex items-center gap-2">
        {habit.type === 'yesno' || habit.type === 'negative' ? (
          <Toggle checked={isCompletedToday} onChange={() => handleLog()} label="Done today" />
        ) : (
          <>
            <input
              type="number" className="input w-24"
              placeholder={habit.type === 'time' ? 'minutes' : 'reps'}
              value={input} onChange={e => setInput(e.target.value)}
            />
            <Button onClick={handleLog}>Log</Button>
            {habit.target && (
              <span className="text-xs text-text-secondary">
                {(todayValue as number) || 0} / {habit.target} {habit.type === 'time' ? 'min' : ''}
              </span>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/pages/Habits.tsx
git commit -m "feat: Habits page with all 4 types, 7-day circles, 30-day heatmap, streaks"
```

---

## Task 11: Workouts Page

**Files:** `src/pages/Workouts.tsx`

- [ ] **Step 1: Replace placeholder**
```tsx
import { useState } from 'react'
import { useWorkoutsStore } from '../stores/workouts'
import { Exercise, WorkoutSession } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import Autocomplete from '../components/shared/Autocomplete'
import { generateId } from '../lib/utils'

const EMPTY_EXERCISE: Exercise = { name: '', sets: 3, reps: 10, weight: 0 }

export default function Workouts() {
  const { sessions, exerciseHistory, addSession, deleteSession } = useWorkoutsStore()
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', date: new Date().toISOString().slice(0, 10), notes: '', exercises: [{ ...EMPTY_EXERCISE }] })

  function addExercise() {
    setForm(f => ({ ...f, exercises: [...f.exercises, { ...EMPTY_EXERCISE }] }))
  }

  function updateExercise(i: number, field: keyof Exercise, value: string | number) {
    setForm(f => ({
      ...f,
      exercises: f.exercises.map((e, idx) => idx === i ? { ...e, [field]: value } : e),
    }))
  }

  function removeExercise(i: number) {
    setForm(f => ({ ...f, exercises: f.exercises.filter((_, idx) => idx !== i) }))
  }

  function handleSave() {
    if (!form.name || form.exercises.length === 0) return
    addSession({ name: form.name, date: form.date, notes: form.notes, exercises: form.exercises.filter(e => e.name) })
    setForm({ name: '', date: new Date().toISOString().slice(0, 10), notes: '', exercises: [{ ...EMPTY_EXERCISE }] })
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Workouts</h1>
        <Button onClick={() => setOpen(true)}>+ Log workout</Button>
      </div>

      {sessions.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No sessions yet. Log your first workout.</p>
      )}

      {sessions.map(session => (
        <Card key={session.id} onClick={() => setExpanded(e => e === session.id ? null : session.id)}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text-primary">{session.name}</p>
              <p className="text-xs text-text-secondary">{session.date} · {session.exercises.length} exercises</p>
            </div>
            <button onClick={e => { e.stopPropagation(); deleteSession(session.id) }} className="text-xs text-text-secondary hover:text-red-400">✕</button>
          </div>
          {expanded === session.id && (
            <div className="mt-3 flex flex-col gap-2">
              {session.exercises.map((ex, i) => (
                <div key={i} className="text-sm flex justify-between">
                  <span className="text-text-primary font-medium">{ex.name}</span>
                  <span className="text-text-secondary">{ex.sets}×{ex.reps} @ {ex.weight}kg</span>
                </div>
              ))}
              {session.notes && <p className="text-xs text-text-secondary mt-1 italic">{session.notes}</p>}
            </div>
          )}
        </Card>
      ))}

      <Modal open={open} onClose={() => setOpen(false)} title="Log workout">
        <div className="flex flex-col gap-3">
          <input className="input" placeholder="Session name (e.g. Push Day)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <input type="date" className="input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />

          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-text-secondary">Exercises</p>
            {form.exercises.map((ex, i) => (
              <div key={i} className="flex flex-col gap-1 p-2 bg-black/[0.03] rounded-btn">
                <div className="flex gap-1 items-center">
                  <Autocomplete
                    value={ex.name} suggestions={exerciseHistory}
                    onChange={v => updateExercise(i, 'name', v)}
                    placeholder="Exercise name" className="flex-1"
                  />
                  <button onClick={() => removeExercise(i)} className="text-text-secondary text-xs px-1">✕</button>
                </div>
                <div className="flex gap-1">
                  <input type="number" className="input" placeholder="Sets" value={ex.sets || ''} onChange={e => updateExercise(i, 'sets', parseInt(e.target.value) || 0)} />
                  <input type="number" className="input" placeholder="Reps" value={ex.reps || ''} onChange={e => updateExercise(i, 'reps', parseInt(e.target.value) || 0)} />
                  <input type="number" className="input" placeholder="kg" value={ex.weight || ''} onChange={e => updateExercise(i, 'weight', parseFloat(e.target.value) || 0)} />
                </div>
              </div>
            ))}
            <Button variant="ghost" onClick={addExercise}>+ Add exercise</Button>
          </div>

          <textarea className="input h-20 resize-none" placeholder="Notes (optional)" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          <Button onClick={handleSave}>Save session</Button>
        </div>
      </Modal>
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/pages/Workouts.tsx
git commit -m "feat: Workouts page with session log and exercise autocomplete"
```

---

## Task 12: Diet Page

**Files:** `src/pages/Diet.tsx`

- [ ] **Step 1: Replace placeholder**
```tsx
import { useState } from 'react'
import { useDietStore } from '../stores/diet'
import { MealEntry, MealType } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import ProgressBar from '../components/shared/ProgressBar'
import { today } from '../lib/utils'

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack']
const EMPTY = { mealType: 'Breakfast' as MealType, food: '', calories: 0, protein: 0, carbs: 0, fat: 0 }

export default function Diet() {
  const { meals, goals, addMeal, deleteMeal, updateGoals, todayTotals } = useDietStore()
  const [open, setOpen] = useState(false)
  const [goalsOpen, setGoalsOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [goalsForm, setGoalsForm] = useState(goals)
  const totals = todayTotals()
  const todayMeals = meals.filter(m => m.date === today())

  function handleAdd() {
    if (!form.food || !form.calories) return
    addMeal(form)
    setForm(EMPTY)
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Diet</h1>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => { setGoalsForm(goals); setGoalsOpen(true) }}>Goals</Button>
          <Button onClick={() => setOpen(true)}>+ Add meal</Button>
        </div>
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-text-secondary">Today's totals</h2>
        <ProgressBar label="Calories" value={totals.calories} max={goals.calories} unit=" kcal" />
        <ProgressBar label="Protein" value={totals.protein} max={goals.protein} unit="g" />
        <ProgressBar label="Carbs" value={totals.carbs} max={goals.carbs} unit="g" />
        <ProgressBar label="Fat" value={totals.fat} max={goals.fat} unit="g" />
      </Card>

      {MEAL_TYPES.map(type => {
        const meals = todayMeals.filter(m => m.mealType === type)
        if (meals.length === 0) return null
        return (
          <div key={type}>
            <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wide px-1 mb-2">{type}</h2>
            <div className="flex flex-col gap-2">
              {meals.map(m => (
                <Card key={m.id}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-text-primary">{m.food}</p>
                      <p className="text-xs text-text-secondary">{m.calories} kcal · P {m.protein}g · C {m.carbs}g · F {m.fat}g</p>
                    </div>
                    <button onClick={() => deleteMeal(m.id)} className="text-xs text-text-secondary hover:text-red-400">✕</button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )
      })}

      {todayMeals.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No meals logged today.</p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add meal">
        <div className="flex flex-col gap-3">
          <select className="input" value={form.mealType} onChange={e => setForm(f => ({ ...f, mealType: e.target.value as MealType }))}>
            {MEAL_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <input className="input" placeholder="Food name" value={form.food} onChange={e => setForm(f => ({ ...f, food: e.target.value }))} />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" className="input" placeholder="Calories" value={form.calories || ''} onChange={e => setForm(f => ({ ...f, calories: parseFloat(e.target.value) || 0 }))} />
            <input type="number" className="input" placeholder="Protein (g)" value={form.protein || ''} onChange={e => setForm(f => ({ ...f, protein: parseFloat(e.target.value) || 0 }))} />
            <input type="number" className="input" placeholder="Carbs (g)" value={form.carbs || ''} onChange={e => setForm(f => ({ ...f, carbs: parseFloat(e.target.value) || 0 }))} />
            <input type="number" className="input" placeholder="Fat (g)" value={form.fat || ''} onChange={e => setForm(f => ({ ...f, fat: parseFloat(e.target.value) || 0 }))} />
          </div>
          <Button onClick={handleAdd}>Save meal</Button>
        </div>
      </Modal>

      <Modal open={goalsOpen} onClose={() => setGoalsOpen(false)} title="Daily goals">
        <div className="flex flex-col gap-3">
          {(['calories', 'protein', 'carbs', 'fat'] as const).map(field => (
            <div key={field} className="flex items-center gap-2">
              <label className="text-sm text-text-secondary w-20 capitalize">{field}</label>
              <input type="number" className="input" value={goalsForm[field] || ''} onChange={e => setGoalsForm(g => ({ ...g, [field]: parseFloat(e.target.value) || 0 }))} />
            </div>
          ))}
          <Button onClick={() => { updateGoals(goalsForm); setGoalsOpen(false) }}>Save goals</Button>
        </div>
      </Modal>
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/pages/Diet.tsx
git commit -m "feat: Diet page with meal log, macro progress bars, and custom goals"
```

---

## Task 13: Reminders Page

**Files:** `src/pages/Reminders.tsx`

- [ ] **Step 1: Replace placeholder**
```tsx
import { useState } from 'react'
import { useRemindersStore } from '../stores/reminders'
import { Reminder, RepeatOption } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'

const REPEAT_OPTIONS = ['once', 'daily', 'weekly'] as const

export default function Reminders() {
  const { reminders, addReminder, deleteReminder, dismissReminder, missedCount } = useRemindersStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', datetime: '', repeat: 'once' as RepeatOption })

  const now = new Date().toISOString()
  const missed = reminders.filter(r => r.status === 'missed')
  const upcoming = reminders
    .filter(r => r.status === 'active' && r.datetime >= now)
    .sort((a, b) => a.datetime.localeCompare(b.datetime))
  const archived = reminders.filter(r => r.status === 'archived' || r.status === 'dismissed')

  function handleAdd() {
    if (!form.title || !form.datetime) return
    addReminder({ title: form.title, datetime: form.datetime, repeat: form.repeat })
    setForm({ title: '', datetime: '', repeat: 'once' })
    setOpen(false)
  }

  function formatDt(dt: string) {
    return new Date(dt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Reminders</h1>
        <Button onClick={() => setOpen(true)}>+ Add</Button>
      </div>

      {missed.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-red-500 uppercase tracking-wide px-1 mb-2">Missed ({missed.length})</h2>
          {missed.map(r => (
            <ReminderRow key={r.id} r={r} onDismiss={() => dismissReminder(r.id)} onDelete={() => deleteReminder(r.id)} formatDt={formatDt} />
          ))}
        </div>
      )}

      {upcoming.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wide px-1 mb-2">Upcoming</h2>
          {upcoming.map(r => (
            <ReminderRow key={r.id} r={r} onDismiss={() => dismissReminder(r.id)} onDelete={() => deleteReminder(r.id)} formatDt={formatDt} />
          ))}
        </div>
      )}

      {upcoming.length === 0 && missed.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No reminders. Add one above.</p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New reminder">
        <div className="flex flex-col gap-3">
          <input className="input" placeholder="Reminder title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <input type="datetime-local" className="input" value={form.datetime} onChange={e => setForm(f => ({ ...f, datetime: e.target.value }))} />
          <select className="input" value={form.repeat as string} onChange={e => setForm(f => ({ ...f, repeat: e.target.value as RepeatOption }))}>
            {REPEAT_OPTIONS.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>
          <Button onClick={handleAdd}>Save</Button>
        </div>
      </Modal>
    </div>
  )
}

function ReminderRow({ r, onDismiss, onDelete, formatDt }: {
  r: Reminder; onDismiss: () => void; onDelete: () => void; formatDt: (s: string) => string
}) {
  return (
    <Card className="mb-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-text-primary">{r.title}</p>
          <p className="text-xs text-text-secondary">{formatDt(r.datetime)} · {r.repeat}</p>
        </div>
        <div className="flex gap-2">
          {r.status === 'missed' && (
            <button onClick={onDismiss} className="text-xs text-accent">Dismiss</button>
          )}
          <button onClick={onDelete} className="text-xs text-text-secondary hover:text-red-400">✕</button>
        </div>
      </div>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/pages/Reminders.tsx
git commit -m "feat: Reminders page with missed badge and upcoming list"
```

---

## Task 14: Dashboard

**Files:** `src/pages/Dashboard.tsx`

- [ ] **Step 1: Replace placeholder**
```tsx
import { useHabitsStore } from '../stores/habits'
import { useTasksStore } from '../stores/tasks'
import { useWaterStore } from '../stores/water'
import { useDietStore } from '../stores/diet'
import { calculateStreak, today } from '../lib/utils'
import Card from '../components/shared/Card'
import ProgressRing from '../components/shared/ProgressRing'
import { useNavigate } from 'react-router-dom'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const navigate = useNavigate()
  const habits = useHabitsStore(s => s.habits)
  const tasks = useTasksStore(s => s.tasks)
  const waterTotal = useWaterStore(s => s.todayTotal())
  const waterGoal = useWaterStore(s => s.goal)
  const dietTotals = useDietStore(s => s.todayTotals())
  const dietGoals = useDietStore(s => s.goals)

  const todayKey = today()
  const habitsCompleted = habits.filter(h => {
    const val = h.log[todayKey]
    return h.type === 'countable' || h.type === 'time' ? (val as number) >= (h.target ?? 1) : !!val
  }).length

  const tasksDone = tasks.filter(t => t.done).length

  const longestStreak = habits.reduce((max, h) => {
    const s = calculateStreak(h.log)
    return s > max.streak ? { streak: s, name: h.name, emoji: h.emoji } : max
  }, { streak: 0, name: '', emoji: '' })

  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <p className="text-text-secondary text-sm">{dateStr}</p>
        <h1 className="text-2xl font-bold text-text-primary">{greeting()} 👋</h1>
      </div>

      {/* Quick-glance strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatChip label="Habits" value={`${habitsCompleted}/${habits.length}`} />
        <StatChip label="Tasks" value={`${tasksDone}/${tasks.length}`} />
        <StatChip label="Water" value={`${waterTotal.toFixed(1)}L / ${waterGoal}L`} />
        <StatChip label="Calories" value={`${dietTotals.calories} / ${dietGoals.calories}`} />
      </div>

      {/* Today's tasks */}
      <Card onClick={() => navigate('/tasks')}>
        <h2 className="text-sm font-semibold text-text-secondary mb-3">Today's Tasks</h2>
        {tasks.length === 0 && <p className="text-xs text-text-secondary">No tasks — you're all clear.</p>}
        {tasks.filter(t => !t.done).slice(0, 5).map(t => (
          <div key={t.id} className="flex items-center gap-2 py-1">
            <div className="w-4 h-4 rounded-full border-2 border-accent flex-shrink-0" />
            <span className="text-sm text-text-primary">{t.title}</span>
          </div>
        ))}
        {tasks.filter(t => !t.done).length > 5 && (
          <p className="text-xs text-text-secondary mt-1">+{tasks.filter(t => !t.done).length - 5} more</p>
        )}
      </Card>

      {/* Today's habits */}
      <Card onClick={() => navigate('/habits')}>
        <h2 className="text-sm font-semibold text-text-secondary mb-3">Habits</h2>
        {habits.length === 0 && <p className="text-xs text-text-secondary">No habits yet.</p>}
        <div className="flex flex-wrap gap-2">
          {habits.map(h => {
            const val = h.log[todayKey]
            const done = h.type === 'countable' || h.type === 'time' ? (val as number) >= (h.target ?? 1) : !!val
            return (
              <div key={h.id} className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${done ? 'bg-accent/15 text-accent' : 'bg-black/[0.06] text-text-secondary'}`}>
                <span>{h.emoji}</span>
                <span>{h.name}</span>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Water ring */}
      <Card onClick={() => navigate('/water')} className="flex items-center gap-4">
        <ProgressRing value={waterTotal} max={waterGoal} size={80} stroke={8} />
        <div>
          <p className="text-sm font-semibold text-text-primary">{waterTotal.toFixed(2)} / {waterGoal} L</p>
          <p className="text-xs text-text-secondary">Water today</p>
        </div>
      </Card>

      {/* Streak nudge */}
      {longestStreak.streak > 0 && (
        <Card>
          <p className="text-sm text-text-primary">
            {longestStreak.emoji} <strong>{longestStreak.name}</strong> — {longestStreak.streak} day streak 🔥
          </p>
          <p className="text-xs text-text-secondary mt-1">Keep it going!</p>
        </Card>
      )}
    </div>
  )
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-card px-3 py-3 flex flex-col gap-0.5">
      <p className="text-[10px] text-text-secondary uppercase tracking-wide">{label}</p>
      <p className="text-sm font-semibold text-text-primary">{value}</p>
    </div>
  )
}
```

- [ ] **Step 2: Commit**
```bash
git add src/pages/Dashboard.tsx
git commit -m "feat: Dashboard with greeting, quick-glance strip, and section cards"
```

---

## Task 15: Final wiring + verification

**Files:** `src/App.tsx` (clean up), `.env.local` (confirm present)

- [ ] **Step 1: Clean up `src/App.tsx`** — delete all Vite default content, replace with:
```tsx
import { RouterProvider } from 'react-router-dom'
import { router } from './router'

export default function App() {
  return <RouterProvider router={router} />
}
```

- [ ] **Step 2: Confirm `.env.local` exists** with both Supabase vars. Run:
```bash
npm run dev
```
Open browser. Confirm: app loads, all 9 routes navigate without errors, sidebar on desktop, bottom tabs on mobile.

- [ ] **Step 3: End-to-end smoke test**
  1. Add a habit → reload → habit still present (Supabase synced)
  2. Add a task → open incognito tab → same task visible (cross-device confirmed)
  3. Add a workout with exercises starting with "B" → log a second workout → type "b" → autocomplete shows first exercise
  4. Add a subscription (yearly) → verify monthly total = yearly cost ÷ 12
  5. Add a reminder with datetime 1 minute from now → wait → toast slides in from top
  6. Add a book → move it to "Currently Reading" using the Move button

- [ ] **Step 4: Run all tests**
```bash
npx vitest run
```
Expected: all utils tests pass.

- [ ] **Step 5: Final commit**
```bash
git add .
git commit -m "feat: complete Productivity OS — all 9 sections, Supabase sync, iOS design"
```

---

## Spec Coverage Checklist
- [x] Home/Dashboard with greeting, quick-glance strip, 4 section cards
- [x] Workouts: session log, exercise autocomplete from history
- [x] Diet: meal log, macro progress bars, editable goals
- [x] Habits: 4 types, 7-day circles, 30-day heatmap, streak counter
- [x] Tasks: daily midnight reset (completed wiped, uncompleted roll over)
- [x] Water: progress ring, quick-add (+0.25/0.5/1.0 L), midnight reset
- [x] Reminders: in-app toast polling, missed badge on re-open
- [x] Subscriptions: monthly total, yearly→monthly conversion, active/paused toggle
- [x] Books: 3-column kanban, move button, notes modal
- [x] Supabase cross-device sync (no login required)
- [x] Light mode only, frosted glass surfaces, teal accent
- [x] Left sidebar (desktop) / bottom tab bar (mobile)
