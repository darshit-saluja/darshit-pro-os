import { create } from 'zustand'
import { WorkoutSession } from '../types'
import { generateId, debounce } from '../lib/utils'
import { syncSection } from '../lib/sync'

interface WorkoutsStore {
  sessions: WorkoutSession[]
  exerciseHistory: string[]
  setFromDb: (data: { sessions: WorkoutSession[]; exerciseHistory: string[] }) => void
  addSession: (session: Omit<WorkoutSession, 'id'>) => void
  deleteSession: (id: string) => void
}

const _syncWorkouts = (sessions: WorkoutSession[], exerciseHistory: string[]) =>
  syncSection('workouts', { sessions, exerciseHistory })
const sync = debounce(_syncWorkouts as unknown as (...args: unknown[]) => void, 500) as typeof _syncWorkouts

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
    set(s => ({ sessions: s.sessions.filter(session => session.id !== id) }))
    sync(get().sessions, get().exerciseHistory)
  },
}))
