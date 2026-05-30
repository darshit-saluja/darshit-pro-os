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
  { to: '/subscriptions', label: 'Subs', Icon: SubscriptionsIcon },
  { to: '/books', label: 'Books', Icon: BooksIcon },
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
          <item.Icon className="w-5 h-5" />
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
