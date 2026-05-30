import { useWaterStore } from '../stores/water'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import ProgressRing from '../components/shared/ProgressRing'
import { useState } from 'react'

const QUICK_ADD = [0.25, 0.5, 1.0]

export default function Water() {
  const { entries, goal, addWater, updateGoal, todayTotal } = useWaterStore()
  const [editGoal, setEditGoal] = useState(false)
  const [goalInput, setGoalInput] = useState(String(goal))
  const total = todayTotal()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Water</h1>
        <button onClick={() => setEditGoal(v => !v)} className="text-sm text-accent">
          {editGoal ? 'Done' : 'Edit goal'}
        </button>
      </div>

      {editGoal && (
        <Card>
          <div className="flex items-center gap-2">
            <label className="text-sm text-text-secondary">Daily goal (L)</label>
            <input
              type="number" step="0.1" min="0.5" max="10"
              className="w-24 input"
              value={goalInput}
              onChange={e => setGoalInput(e.target.value)}
            />
            <Button onClick={() => { updateGoal(parseFloat(goalInput)); setEditGoal(false) }}>Save</Button>
          </div>
        </Card>
      )}

      <Card className="flex flex-col items-center gap-4 py-6">
        <ProgressRing
          value={total} max={goal} size={160} stroke={14}
          label={`${total.toFixed(2)} L`}
          sublabel={`of ${goal} L goal`}
        />
        <div className="flex gap-2">
          {QUICK_ADD.map(amt => (
            <Button key={amt} onClick={() => addWater(amt)}>+{amt} L</Button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-sm font-medium text-text-secondary mb-3">Today's log</h2>
        {entries.length === 0 && (
          <p className="text-sm text-text-secondary">Nothing logged yet.</p>
        )}
        <div className="flex flex-col gap-2">
          {[...entries].reverse().map(e => (
            <div key={e.id} className="flex justify-between text-sm">
              <span className="text-text-primary">+{e.amount} L</span>
              <span className="text-text-secondary">
                {new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
