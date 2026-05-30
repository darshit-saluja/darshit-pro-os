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
