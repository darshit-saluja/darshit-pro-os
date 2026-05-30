import { create } from 'zustand'
import { Task } from '../types'
import { generateId, today, debounce } from '../lib/utils'
import { syncSection } from '../lib/sync'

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

const _syncTasks = (tasks: Task[], lastResetDate: string) => syncSection('tasks', { tasks, lastResetDate })
const sync = debounce(_syncTasks as unknown as (...args: unknown[]) => void, 500) as typeof _syncTasks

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
