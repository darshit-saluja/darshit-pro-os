import { create } from 'zustand'
import { Subscription } from '../types'
import { generateId, monthlyEquivalent, debounce } from '../lib/utils'
import { syncSection } from '../lib/sync'

interface SubscriptionsStore {
  subscriptions: Subscription[]
  setFromDb: (data: { subscriptions: Subscription[] }) => void
  addSubscription: (s: Omit<Subscription, 'id'>) => void
  deleteSubscription: (id: string) => void
  toggleActive: (id: string) => void
  totalMonthly: () => number
}

const _syncSubs = (subs: Subscription[]) => syncSection('subscriptions', { subscriptions: subs })
const sync = debounce(_syncSubs as unknown as (...args: unknown[]) => void, 500) as typeof _syncSubs

export const useSubscriptionsStore = create<SubscriptionsStore>((set, get) => ({
  subscriptions: [],
  setFromDb: (data) => set({ subscriptions: data.subscriptions ?? [] }),
  addSubscription: (s) => {
    set(st => ({ subscriptions: [...st.subscriptions, { ...s, id: generateId() }] }))
    sync(get().subscriptions)
  },
  deleteSubscription: (id) => {
    set(s => ({ subscriptions: s.subscriptions.filter(sub => sub.id !== id) }))
    sync(get().subscriptions)
  },
  toggleActive: (id) => {
    set(s => ({
      subscriptions: s.subscriptions.map(sub =>
        sub.id === id ? { ...sub, active: !sub.active } : sub
      ),
    }))
    sync(get().subscriptions)
  },
  totalMonthly: () =>
    get().subscriptions
      .filter(s => s.active)
      .reduce((sum, s) => sum + monthlyEquivalent(s.cost, s.cycle), 0),
}))
