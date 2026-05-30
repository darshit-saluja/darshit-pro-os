import { NavLink } from 'react-router-dom'
import { useRemindersStore } from '../../stores/reminders'
import {
  HomeIcon, WorkoutsIcon, DietIcon, HabitsIcon, TasksIcon,
  WaterIcon, RemindersIcon, SubscriptionsIcon, BooksIcon,
} from '../shared/Icons'

const NAV = [
  { to: '/', label: 'Home', Icon: HomeIcon, end: true },
  { to: '/workouts', label: 'Workouts', Icon: WorkoutsIcon },
  { to: '/diet', label: 'Diet', Icon: DietIcon },
  { to: '/habits', label: 'Habits', Icon: HabitsIcon },
  { to: '/tasks', label: 'Tasks', Icon: TasksIcon },
  { to: '/water', label: 'Water', Icon: WaterIcon },
  { to: '/reminders', label: 'Reminders', Icon: RemindersIcon },
  { to: '/subscriptions', label: 'Subscriptions', Icon: SubscriptionsIcon },
  { to: '/books', label: 'Books', Icon: BooksIcon },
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
          <item.Icon className="w-4 h-4 flex-shrink-0" />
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
