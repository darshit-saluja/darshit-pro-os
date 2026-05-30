import { useState } from 'react'
import { useSubscriptionsStore } from '../stores/subscriptions'
import { Subscription } from '../types'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'
import Modal from '../components/shared/Modal'
import Toggle from '../components/shared/Toggle'
import { monthlyEquivalent } from '../lib/utils'

const EMPTY: Omit<Subscription, 'id'> = { name: '', cost: 0, cycle: 'monthly', renewalDate: '', active: true }

export default function Subscriptions() {
  const { subscriptions, addSubscription, deleteSubscription, toggleActive, totalMonthly } = useSubscriptionsStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)

  const active = subscriptions.filter(s => s.active).sort((a, b) => a.renewalDate.localeCompare(b.renewalDate))
  const paused = subscriptions.filter(s => !s.active)

  function handleAdd() {
    if (!form.name || !form.cost || !form.renewalDate) return
    addSubscription(form)
    setForm(EMPTY)
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Subscriptions</h1>
        <Button onClick={() => setOpen(true)}>+ Add</Button>
      </div>

      <Card className="flex flex-col items-center py-6 gap-1">
        <p className="text-text-secondary text-sm">Monthly total</p>
        <p className="text-4xl font-bold text-text-primary">${totalMonthly().toFixed(2)}</p>
      </Card>

      <div className="flex flex-col gap-2">
        {active.map(s => (
          <SubRow key={s.id} sub={s} onToggle={() => toggleActive(s.id)} onDelete={() => deleteSubscription(s.id)} />
        ))}
        {paused.map(s => (
          <SubRow key={s.id} sub={s} onToggle={() => toggleActive(s.id)} onDelete={() => deleteSubscription(s.id)} />
        ))}
      </div>

      {subscriptions.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No subscriptions yet.</p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add subscription">
        <div className="flex flex-col gap-3">
          <input className="input" placeholder="Name (e.g. Netflix)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <div className="flex gap-2">
            <input type="number" className="input flex-1" placeholder="Cost" value={form.cost || ''} onChange={e => setForm(f => ({ ...f, cost: parseFloat(e.target.value) || 0 }))} />
            <select className="input" value={form.cycle} onChange={e => setForm(f => ({ ...f, cycle: e.target.value as 'monthly' | 'yearly' }))}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <input type="date" className="input" value={form.renewalDate} onChange={e => setForm(f => ({ ...f, renewalDate: e.target.value }))} />
          <Button onClick={handleAdd}>Save</Button>
        </div>
      </Modal>
    </div>
  )
}

function SubRow({ sub, onToggle, onDelete }: { sub: Subscription; onToggle: () => void; onDelete: () => void }) {
  const monthly = monthlyEquivalent(sub.cost, sub.cycle)
  return (
    <Card className={sub.active ? '' : 'opacity-50'}>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <p className="text-sm font-medium text-text-primary">{sub.name}</p>
          <p className="text-xs text-text-secondary">
            ${monthly.toFixed(2)}/mo · renews {sub.renewalDate}
          </p>
        </div>
        <Toggle checked={sub.active} onChange={onToggle} />
        <button onClick={onDelete} className="text-text-secondary text-xs hover:text-red-500 ml-1">✕</button>
      </div>
    </Card>
  )
}
