import { useState } from 'react'
import { useDietStore } from '../stores/diet'
import { MealType } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import ProgressBar from '../components/shared/ProgressBar'
import { today } from '../lib/utils'

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack']
const EMPTY = { mealType: 'Breakfast' as MealType, food: '', calories: 0, protein: 0, carbs: 0, fat: 0 }

export default function Diet() {
  const { meals, goals, addMeal, deleteMeal, updateGoals, todayTotals } = useDietStore()
  const [open, setOpen] = useState(false)
  const [goalsOpen, setGoalsOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [goalsForm, setGoalsForm] = useState(goals)
  const totals = todayTotals()
  const todayMeals = meals.filter(m => m.date === today())

  function handleAdd() {
    if (!form.food || !form.calories) return
    addMeal(form)
    setForm(EMPTY)
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Diet</h1>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => { setGoalsForm(goals); setGoalsOpen(true) }}>Goals</Button>
          <Button onClick={() => setOpen(true)}>+ Add meal</Button>
        </div>
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-text-secondary">Today's totals</h2>
        <ProgressBar label="Calories" value={totals.calories} max={goals.calories} unit=" kcal" />
        <ProgressBar label="Protein" value={totals.protein} max={goals.protein} unit="g" />
        <ProgressBar label="Carbs" value={totals.carbs} max={goals.carbs} unit="g" />
        <ProgressBar label="Fat" value={totals.fat} max={goals.fat} unit="g" />
      </Card>

      {MEAL_TYPES.map(type => {
        const typeMeals = todayMeals.filter(m => m.mealType === type)
        if (typeMeals.length === 0) return null
        return (
          <div key={type}>
            <h2 className="text-xs font-semibold text-text-secondary uppercase tracking-wide px-1 mb-2">{type}</h2>
            <div className="flex flex-col gap-2">
              {typeMeals.map(m => (
                <Card key={m.id}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-text-primary">{m.food}</p>
                      <p className="text-xs text-text-secondary">{m.calories} kcal · P {m.protein}g · C {m.carbs}g · F {m.fat}g</p>
                    </div>
                    <button onClick={() => deleteMeal(m.id)} className="text-xs text-text-secondary hover:text-red-400">✕</button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )
      })}

      {todayMeals.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No meals logged today.</p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add meal">
        <div className="flex flex-col gap-3">
          <select className="input" value={form.mealType} onChange={e => setForm(f => ({ ...f, mealType: e.target.value as MealType }))}>
            {MEAL_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <input className="input" placeholder="Food name" value={form.food} onChange={e => setForm(f => ({ ...f, food: e.target.value }))} />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" className="input" placeholder="Calories" value={form.calories || ''} onChange={e => setForm(f => ({ ...f, calories: parseFloat(e.target.value) || 0 }))} />
            <input type="number" className="input" placeholder="Protein (g)" value={form.protein || ''} onChange={e => setForm(f => ({ ...f, protein: parseFloat(e.target.value) || 0 }))} />
            <input type="number" className="input" placeholder="Carbs (g)" value={form.carbs || ''} onChange={e => setForm(f => ({ ...f, carbs: parseFloat(e.target.value) || 0 }))} />
            <input type="number" className="input" placeholder="Fat (g)" value={form.fat || ''} onChange={e => setForm(f => ({ ...f, fat: parseFloat(e.target.value) || 0 }))} />
          </div>
          <Button onClick={handleAdd}>Save meal</Button>
        </div>
      </Modal>

      <Modal open={goalsOpen} onClose={() => setGoalsOpen(false)} title="Daily goals">
        <div className="flex flex-col gap-3">
          {(['calories', 'protein', 'carbs', 'fat'] as const).map(field => (
            <div key={field} className="flex items-center gap-2">
              <label className="text-sm text-text-secondary w-20 capitalize">{field}</label>
              <input type="number" className="input" value={goalsForm[field] || ''} onChange={e => setGoalsForm(g => ({ ...g, [field]: parseFloat(e.target.value) || 0 }))} />
            </div>
          ))}
          <Button onClick={() => { updateGoals(goalsForm); setGoalsOpen(false) }}>Save goals</Button>
        </div>
      </Modal>
    </div>
  )
}
