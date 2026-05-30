# Productivity OS — Design Spec
**Date:** 2026-05-30

## Context
A single-user personal productivity web app covering 9 life areas: workouts, diet, habits, tasks, water, reminders, subscriptions, and books. Data must be identical across all the user's devices — so Supabase provides cloud sync. No login, no auth. Light mode only, iOS-inspired visual identity with teal accent.

---

## Stack
| Layer | Choice |
|---|---|
| Bundler | Vite |
| Framework | React 18 + TypeScript |
| Styling | Tailwind CSS v3 with custom design tokens |
| Routing | React Router v6 |
| State | Zustand (one store per section) |
| Backend / Sync | Supabase (Postgres, anon key, no RLS) |
| Hosting | Vercel (static deploy) |

---

## Visual Identity
- **Background:** `#F2F2F7` (warm off-white)
- **Surface / cards:** `rgba(255,255,255,0.80)` + `backdrop-filter: blur(20px)` (frosted glass)
- **Accent:** `#30C9A0` (teal/mint) — buttons, active states, progress rings, toggles
- **Text primary:** `#1C1C1E`, secondary: `#6C6C70`
- **Borders:** `1px solid rgba(0,0,0,0.08)`
- **Radius:** `16px` on cards, `12px` on inputs/buttons
- **Typography:** System font stack (`-apple-system, BlinkMacSystemFont, 'SF Pro Display'`)
- **Navigation:** Left sidebar (desktop ≥768px), bottom tab bar (mobile)

---

## Supabase Schema

One table: `app_data`

```sql
create table app_data (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);
```

Keys used:
| Key | Content |
|---|---|
| `habits` | Array of habit objects + daily log map |
| `tasks` | Array of task objects + last-reset date |
| `workouts` | Array of session objects + exercise history set |
| `diet` | Array of meal entries + macro goals |
| `water` | Daily log entries + daily goal (L) |
| `reminders` | Array of reminder objects |
| `subscriptions` | Array of subscription objects |
| `books` | Array of book objects (with status column) |

No auth. The anon key with no RLS is sufficient — it's one person's personal app.

---

## Sync Strategy
1. **On app mount:** fetch all keys from Supabase in one query → hydrate all Zustand stores
2. **On any state change:** call a debounced `sync(key)` function (500ms delay) that upserts the relevant key's JSON to Supabase
3. **Midnight reset:** a `useEffect` sets a `setTimeout` to the next midnight; when it fires it clears completed tasks and resets today's water log, then syncs both keys

---

## Routes
```
/            → Dashboard (Home)
/workouts    → Workouts log
/diet        → Diet tracker
/habits      → Habits
/tasks       → Tasks checklist
/water       → Water tracker
/reminders   → Reminders
/subscriptions → Subscriptions
/books       → Books kanban
```

---

## Section Data Shapes

### Habits
```ts
type Habit = {
  id: string
  name: string
  emoji?: string
  type: 'yesno' | 'countable' | 'time' | 'negative'
  target?: number        // reps or minutes, for countable/time types
  log: Record<string, number | boolean>  // ISO date string → value
}
```
Streak calculated on the fly from `log`. 7-day circle row + 30-day heatmap rendered from `log`.

### Tasks
```ts
type Task = {
  id: string
  title: string
  done: boolean
  createdAt: string  // ISO date
}
// store also holds: lastResetDate: string
```
At midnight: `done: true` tasks are deleted; `done: false` tasks roll over. `lastResetDate` updated to today.

### Workouts
```ts
type Exercise = { name: string; sets: number; reps: number; weight: number }
type WorkoutSession = {
  id: string
  date: string
  name: string
  exercises: Exercise[]
  notes?: string
}
// store also holds: exerciseHistory: string[]  (sorted unique exercise names for autocomplete)
```

### Diet
```ts
type MealEntry = {
  id: string
  date: string
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'
  food: string
  calories: number
  protein: number
  carbs: number
  fat: number
}
type DietGoals = { calories: number; protein: number; carbs: number; fat: number }
```

### Water
```ts
type WaterEntry = { id: string; timestamp: string; amount: number }  // amount in L
// store holds: entries: WaterEntry[], goal: number (L), today: string (ISO date)
```
On load, if stored `today` !== current date, clear entries and update `today`.

### Reminders
```ts
type Reminder = {
  id: string
  title: string
  datetime: string  // ISO
  repeat: 'once' | 'daily' | 'weekly' | string[]  // string[] = days of week
  status: 'active' | 'dismissed' | 'missed' | 'archived'
}
```
A polling interval (every 30s while app is open) checks for due reminders → shows toast. On app open, any `active` reminder with `datetime` in the past becomes `missed` → badge shown.

### Subscriptions
```ts
type Subscription = {
  id: string
  name: string
  cost: number
  cycle: 'monthly' | 'yearly'
  renewalDate: string  // ISO date
  active: boolean
}
// monthly equivalent = cycle === 'yearly' ? cost / 12 : cost
// total = sum of active subscriptions' monthly equivalents
```

### Books
```ts
type Book = {
  id: string
  title: string
  author: string
  status: 'want' | 'reading' | 'finished'
  notes?: string
}
```

---

## Component Architecture

### Shared components
- `Card` — frosted glass surface wrapper
- `Button` — primary (teal fill) / secondary (ghost)
- `ProgressRing` — SVG circle ring for water / habit progress
- `ProgressBar` — horizontal bar for macros
- `Toggle` — iOS-style switch (teal when on)
- `Toast` — slides in from top, auto-dismisses after 4s
- `Modal` — bottom sheet on mobile, centered modal on desktop
- `Autocomplete` — input with dropdown for exercise names

### Layout
- `AppLayout` — wraps all pages; renders sidebar or bottom tab bar based on viewport
- `Sidebar` — desktop left nav, icons + labels, teal active state
- `BottomTabs` — mobile bottom nav, 9 icons

### Pages
One component per route. Each page imports its Zustand store hook directly.

---

## Dashboard Cards
1. **Daily summary strip** — date, greeting, 4 quick-glance stats (habits X/Y, tasks done X/Y, water X.X/Y L, calories X/Y)
2. **Today's Tasks card** — top 5 incomplete tasks, link to full tasks page
3. **Today's Habits card** — all habits with today's completion state
4. **Water ring card** — mini version of water ring
5. **Streak nudge** — longest active habit streak + motivational line

---

## Supabase Setup Steps (for user)
1. Go to supabase.com → New project → choose a name and region
2. Wait for project to provision
3. Go to SQL Editor → run the `create table app_data` migration above
4. Go to Project Settings → API → copy **Project URL** and **anon public key**
5. Add to `.env.local`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJh...
   ```

---

## Verification
- Run `npm run dev` — all 9 routes render without errors
- Add a habit → reload page → habit still there (Supabase synced)
- Open a second browser tab → add a task → reload first tab → task appears (shared data)
- Water log resets at midnight (simulate by temporarily setting reset check to 1 minute)
- Reminder toast fires when datetime passes while app is open
- Missed reminder badge shown on Reminders page when app opened after reminder time
