import { useState } from 'react'
import { useWorkoutsStore } from '../stores/workouts'
import { Exercise } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import Autocomplete from '../components/shared/Autocomplete'

const EMPTY_EXERCISE: Exercise = { name: '', sets: 3, reps: 10, weight: 0 }

export default function Workouts() {
  const { sessions, exerciseHistory, addSession, deleteSession } = useWorkoutsStore()
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', date: new Date().toISOString().slice(0, 10), notes: '', exercises: [{ ...EMPTY_EXERCISE }] })

  function addExercise() {
    setForm(f => ({ ...f, exercises: [...f.exercises, { ...EMPTY_EXERCISE }] }))
  }

  function updateExercise(i: number, field: keyof Exercise, value: string | number) {
    setForm(f => ({
      ...f,
      exercises: f.exercises.map((e, idx) => idx === i ? { ...e, [field]: value } : e),
    }))
  }

  function removeExercise(i: number) {
    setForm(f => ({ ...f, exercises: f.exercises.filter((_, idx) => idx !== i) }))
  }

  function handleSave() {
    if (!form.name || form.exercises.length === 0) return
    addSession({ name: form.name, date: form.date, notes: form.notes, exercises: form.exercises.filter(e => e.name) })
    setForm({ name: '', date: new Date().toISOString().slice(0, 10), notes: '', exercises: [{ ...EMPTY_EXERCISE }] })
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Workouts</h1>
        <Button onClick={() => setOpen(true)}>+ Log workout</Button>
      </div>

      {sessions.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No sessions yet. Log your first workout.</p>
      )}

      {sessions.map(session => (
        <Card key={session.id} onClick={() => setExpanded(e => e === session.id ? null : session.id)}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text-primary">{session.name}</p>
              <p className="text-xs text-text-secondary">{session.date} · {session.exercises.length} exercises</p>
            </div>
            <button onClick={e => { e.stopPropagation(); deleteSession(session.id) }} className="text-xs text-text-secondary hover:text-red-400">✕</button>
          </div>
          {expanded === session.id && (
            <div className="mt-3 flex flex-col gap-2">
              {session.exercises.map((ex, i) => (
                <div key={i} className="text-sm flex justify-between">
                  <span className="text-text-primary font-medium">{ex.name}</span>
                  <span className="text-text-secondary">{ex.sets}×{ex.reps} @ {ex.weight}kg</span>
                </div>
              ))}
              {session.notes && <p className="text-xs text-text-secondary mt-1 italic">{session.notes}</p>}
            </div>
          )}
        </Card>
      ))}

      <Modal open={open} onClose={() => setOpen(false)} title="Log workout">
        <div className="flex flex-col gap-3">
          <input className="input" placeholder="Session name (e.g. Push Day)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <input type="date" className="input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />

          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-text-secondary">Exercises</p>
            {form.exercises.map((ex, i) => (
              <div key={i} className="flex flex-col gap-1 p-2 bg-black/[0.03] rounded-btn">
                <div className="flex gap-1 items-center">
                  <Autocomplete
                    value={ex.name} suggestions={exerciseHistory}
                    onChange={v => updateExercise(i, 'name', v)}
                    placeholder="Exercise name" className="flex-1"
                  />
                  <button onClick={() => removeExercise(i)} className="text-text-secondary text-xs px-1">✕</button>
                </div>
                <div className="flex gap-1">
                  <input type="number" className="input" placeholder="Sets" value={ex.sets || ''} onChange={e => updateExercise(i, 'sets', parseInt(e.target.value) || 0)} />
                  <input type="number" className="input" placeholder="Reps" value={ex.reps || ''} onChange={e => updateExercise(i, 'reps', parseInt(e.target.value) || 0)} />
                  <input type="number" className="input" placeholder="kg" value={ex.weight || ''} onChange={e => updateExercise(i, 'weight', parseFloat(e.target.value) || 0)} />
                </div>
              </div>
            ))}
            <Button variant="ghost" onClick={addExercise}>+ Add exercise</Button>
          </div>

          <textarea className="input h-20 resize-none" placeholder="Notes (optional)" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          <Button onClick={handleSave}>Save session</Button>
        </div>
      </Modal>
    </div>
  )
}
