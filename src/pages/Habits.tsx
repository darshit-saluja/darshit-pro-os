import { useState } from 'react'
import { useHabitsStore } from '../stores/habits'
import { Habit, HabitType } from '../types'
import { calculateStreak, getLast7Days, getLast30Days, today } from '../lib/utils'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import Toggle from '../components/shared/Toggle'
import { FlameIcon } from '../components/shared/Icons'

const TYPE_LABELS: Record<HabitType, string> = {
  yesno: 'Yes/No',
  countable: 'Countable',
  time: 'Time-based',
  negative: 'Negative (avoid)',
}

export default function Habits() {
  const { habits, addHabit, deleteHabit, logHabit } = useHabitsStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', emoji: '', type: 'yesno' as HabitType, target: 1 })

  function handleAdd() {
    if (!form.name) return
    addHabit({ name: form.name, emoji: form.emoji, type: form.type, target: form.target })
    setForm({ name: '', emoji: '', type: 'yesno', target: 1 })
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Habits</h1>
        <Button onClick={() => setOpen(true)}>+ Add</Button>
      </div>

      <div className="flex flex-col gap-4">
        {habits.map(habit => (
          <HabitCard key={habit.id} habit={habit} onLog={logHabit} onDelete={deleteHabit} />
        ))}
      </div>

      {habits.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No habits yet. Add one to start tracking.</p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New habit">
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <input className="input w-14" placeholder="🔥" value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} maxLength={2} />
            <input className="input flex-1" placeholder="Habit name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as HabitType }))}>
            {(Object.keys(TYPE_LABELS) as HabitType[]).map(t => (
              <option key={t} value={t}>{TYPE_LABELS[t]}</option>
            ))}
          </select>
          {(form.type === 'countable' || form.type === 'time') && (
            <input
              type="number" className="input" placeholder={form.type === 'time' ? 'Target minutes' : 'Target reps'}
              value={form.target || ''} onChange={e => setForm(f => ({ ...f, target: parseInt(e.target.value) || 1 }))}
            />
          )}
          <Button onClick={handleAdd}>Add habit</Button>
        </div>
      </Modal>
    </div>
  )
}

function HabitCard({ habit, onLog, onDelete }: {
  habit: Habit
  onLog: (id: string, value: boolean | number) => void
  onDelete: (id: string) => void
}) {
  const [input, setInput] = useState('')
  const streak = calculateStreak(habit.log)
  const last7 = getLast7Days()
  const last30 = getLast30Days()
  const todayKey = today()
  const todayValue = habit.log[todayKey]

  function handleLog() {
    if (habit.type === 'yesno' || habit.type === 'negative') {
      onLog(habit.id, !todayValue)
    } else {
      const val = parseFloat(input)
      if (!isNaN(val)) { onLog(habit.id, val); setInput('') }
    }
  }

  const isCompletedToday = habit.type === 'countable' || habit.type === 'time'
    ? (todayValue as number) >= (habit.target ?? 1)
    : !!todayValue

  return (
    <Card>
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="text-base mr-1">{habit.emoji}</span>
          <span className="font-medium text-text-primary">{habit.name}</span>
          <span className="ml-2 text-xs text-text-secondary">{TYPE_LABELS[habit.type]}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-0.5 text-xs font-semibold text-accent"><FlameIcon className="w-3.5 h-3.5" />{streak}</span>
          <button onClick={() => onDelete(habit.id)} className="text-xs text-text-secondary hover:text-red-400">✕</button>
        </div>
      </div>

      <div className="flex gap-1 mb-3">
        {last7.map(d => {
          const val = habit.log[d]
          const filled = habit.type === 'countable' || habit.type === 'time'
            ? (val as number) >= (habit.target ?? 1)
            : !!val
          return (
            <div key={d} className="flex flex-col items-center gap-0.5">
              <div className={`w-6 h-6 rounded-full border-2 ${filled ? 'bg-accent border-accent' : 'border-black/[0.12]'}`} />
              <span className="text-[9px] text-text-secondary">{new Date(d + 'T12:00:00').toLocaleDateString('en', { weekday: 'narrow' })}</span>
            </div>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-0.5 mb-3">
        {last30.map(d => {
          const val = habit.log[d]
          const filled = habit.type === 'countable' || habit.type === 'time'
            ? (val as number) >= (habit.target ?? 1)
            : !!val
          return <div key={d} className={`w-4 h-4 rounded-sm ${filled ? 'bg-accent' : 'bg-black/[0.06]'}`} title={d} />
        })}
      </div>

      <div className="flex items-center gap-2">
        {habit.type === 'yesno' || habit.type === 'negative' ? (
          <Toggle checked={isCompletedToday} onChange={() => handleLog()} label="Done today" />
        ) : (
          <>
            <input
              type="number" className="input w-24"
              placeholder={habit.type === 'time' ? 'minutes' : 'reps'}
              value={input} onChange={e => setInput(e.target.value)}
            />
            <Button onClick={handleLog}>Log</Button>
            {habit.target && (
              <span className="text-xs text-text-secondary">
                {(todayValue as number) || 0} / {habit.target} {habit.type === 'time' ? 'min' : ''}
              </span>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
