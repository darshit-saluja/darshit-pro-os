import { useState } from 'react'
import { useRemindersStore } from '../stores/reminders'
import { Reminder, RepeatOption } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'

const REPEAT_OPTIONS = ['once', 'daily', 'weekly'] as const

export default function Reminders() {
  const { reminders, addReminder, deleteReminder, dismissReminder } = useRemindersStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', datetime: '', repeat: 'once' as RepeatOption })

  const now = new Date().toISOString()
  const missed = reminders.filter(r => r.status === 'missed')
  const upcoming = reminders
    .filter(r => r.status === 'active' && r.datetime >= now)
    .sort((a, b) => a.datetime.localeCompare(b.datetime))

  function handleAdd() {
    if (!form.title || !form.datetime) return
    addReminder({ title: form.title, datetime: form.datetime, repeat: form.repeat })
    setForm({ title: '', datetime: '', repeat: 'once' })
    setOpen(false)
  }

  function formatDt(dt: string) {
    return new Date(dt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Reminders</h1>
        <Button onClick={() => setOpen(true)}>+ Add</Button>
      </div>

      {missed.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-red-500 uppercase tracking-wide px-1 mb-2">Missed ({missed.length})</h2>
          {missed.map(r => (
            <ReminderRow key={r.id} r={r} onDismiss={() => dismissReminder(r.id)} onDelete={() => deleteReminder(r.id)} formatDt={formatDt} />
          ))}
        </div>
      )}

      {upcoming.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wide px-1 mb-2">Upcoming</h2>
          {upcoming.map(r => (
            <ReminderRow key={r.id} r={r} onDismiss={() => dismissReminder(r.id)} onDelete={() => deleteReminder(r.id)} formatDt={formatDt} />
          ))}
        </div>
      )}

      {upcoming.length === 0 && missed.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No reminders. Add one above.</p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New reminder">
        <div className="flex flex-col gap-3">
          <input className="input" placeholder="Reminder title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <input type="datetime-local" className="input" value={form.datetime} onChange={e => setForm(f => ({ ...f, datetime: e.target.value }))} />
          <select className="input" value={form.repeat as string} onChange={e => setForm(f => ({ ...f, repeat: e.target.value as RepeatOption }))}>
            {REPEAT_OPTIONS.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>
          <Button onClick={handleAdd}>Save</Button>
        </div>
      </Modal>
    </div>
  )
}

function ReminderRow({ r, onDismiss, onDelete, formatDt }: {
  r: Reminder; onDismiss: () => void; onDelete: () => void; formatDt: (s: string) => string
}) {
  return (
    <Card className="mb-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-text-primary">{r.title}</p>
          <p className="text-xs text-text-secondary">{formatDt(r.datetime)} · {r.repeat}</p>
        </div>
        <div className="flex gap-2">
          {r.status === 'missed' && (
            <button onClick={onDismiss} className="text-xs text-accent">Dismiss</button>
          )}
          <button onClick={onDelete} className="text-xs text-text-secondary hover:text-red-400">✕</button>
        </div>
      </div>
    </Card>
  )
}
