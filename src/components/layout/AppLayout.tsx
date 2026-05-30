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
