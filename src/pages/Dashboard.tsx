import { useMemo } from 'react'
import { useHabitsStore } from '../stores/habits'
import { useTasksStore } from '../stores/tasks'
import { useWaterStore } from '../stores/water'
import { useDietStore } from '../stores/diet'
import { calculateStreak, today } from '../lib/utils'
import Card from '../components/shared/Card'
import ProgressRing from '../components/shared/ProgressRing'
import { FlameIcon } from '../components/shared/Icons'
import { useNavigate } from 'react-router-dom'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const navigate = useNavigate()
  const habits = useHabitsStore(s => s.habits)
  const tasks = useTasksStore(s => s.tasks)
  const waterEntries = useWaterStore(s => s.entries)
  const waterGoal = useWaterStore(s => s.goal)
  const dietMeals = useDietStore(s => s.meals)
  const dietGoals = useDietStore(s => s.goals)

  const todayStr = today()
  const waterTotal = useMemo(
    () => waterEntries.filter(e => e.timestamp.startsWith(todayStr)).reduce((sum, e) => sum + e.amount, 0),
    [waterEntries, todayStr]
  )
  const dietTotals = useMemo(
    () => dietMeals.filter(m => m.date === todayStr).reduce(
      (acc, m) => ({ calories: acc.calories + m.calories, protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    ),
    [dietMeals, todayStr]
  )

  const habitsCompleted = habits.filter(h => {
    const val = h.log[todayStr]
    return h.type === 'countable' || h.type === 'time' ? (val as number) >= (h.target ?? 1) : !!val
  }).length

  const tasksDone = tasks.filter(t => t.done).length

  const longestStreak = habits.reduce<{ streak: number; name: string; emoji: string }>((max, h) => {
    const s = calculateStreak(h.log)
    return s > max.streak ? { streak: s, name: h.name, emoji: h.emoji ?? '' } : max
  }, { streak: 0, name: '', emoji: '' })

  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-text-secondary text-sm">{dateStr}</p>
        <h1 className="text-2xl font-bold text-text-primary">{greeting()}, Darshit</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatChip label="Habits" value={`${habitsCompleted}/${habits.length}`} />
        <StatChip label="Tasks" value={`${tasksDone}/${tasks.length}`} />
        <StatChip label="Water" value={`${waterTotal.toFixed(1)}L / ${waterGoal}L`} />
        <StatChip label="Calories" value={`${dietTotals.calories} / ${dietGoals.calories}`} />
      </div>

      <Card onClick={() => navigate('/tasks')}>
        <h2 className="text-sm font-semibold text-text-secondary mb-3">Today's Tasks</h2>
        {tasks.length === 0 && <p className="text-xs text-text-secondary">No tasks — you're all clear.</p>}
        {tasks.filter(t => !t.done).slice(0, 5).map(t => (
          <div key={t.id} className="flex items-center gap-2 py-1">
            <div className="w-4 h-4 rounded-full border-2 border-accent flex-shrink-0" />
            <span className="text-sm text-text-primary">{t.title}</span>
          </div>
        ))}
        {tasks.filter(t => !t.done).length > 5 && (
          <p className="text-xs text-text-secondary mt-1">+{tasks.filter(t => !t.done).length - 5} more</p>
        )}
      </Card>

      <Card onClick={() => navigate('/habits')}>
        <h2 className="text-sm font-semibold text-text-secondary mb-3">Habits</h2>
        {habits.length === 0 && <p className="text-xs text-text-secondary">No habits yet.</p>}
        <div className="flex flex-wrap gap-2">
          {habits.map(h => {
            const val = h.log[todayStr]
            const done = h.type === 'countable' || h.type === 'time' ? (val as number) >= (h.target ?? 1) : !!val
            return (
              <div key={h.id} className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${done ? 'bg-accent/15 text-accent' : 'bg-black/[0.06] text-text-secondary'}`}>
                <span>{h.emoji}</span>
                <span>{h.name}</span>
              </div>
            )
          })}
        </div>
      </Card>

      <Card onClick={() => navigate('/water')} className="flex items-center gap-4">
        <ProgressRing value={waterTotal} max={waterGoal} size={80} stroke={8} />
        <div>
          <p className="text-sm font-semibold text-text-primary">{waterTotal.toFixed(2)} / {waterGoal} L</p>
          <p className="text-xs text-text-secondary">Water today</p>
        </div>
      </Card>

      {longestStreak.streak > 0 && (
        <Card>
          <p className="text-sm text-text-primary flex items-center gap-1.5">
            <FlameIcon className="w-4 h-4 text-accent flex-shrink-0" />
            <strong>{longestStreak.name}</strong> — {longestStreak.streak} day streak
          </p>
          <p className="text-xs text-text-secondary mt-1">Keep it going!</p>
        </Card>
      )}
    </div>
  )
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-card px-3 py-3 flex flex-col gap-0.5">
      <p className="text-[10px] text-text-secondary uppercase tracking-wide">{label}</p>
      <p className="text-sm font-semibold text-text-primary">{value}</p>
    </div>
  )
}
