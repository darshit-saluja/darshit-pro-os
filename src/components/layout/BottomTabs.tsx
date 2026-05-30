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
