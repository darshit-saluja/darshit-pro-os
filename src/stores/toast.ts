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
