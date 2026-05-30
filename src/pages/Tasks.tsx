import { useState } from 'react'
import { useTasksStore } from '../stores/tasks'
import Card from '../components/shared/Card'
import Button from '../components/shared/Button'

export default function Tasks() {
  const { tasks, addTask, toggleTask, deleteTask, clearCompleted } = useTasksStore()
  const [input, setInput] = useState('')

  const active = tasks.filter(t => !t.done)
  const done = tasks.filter(t => t.done)

  function handleAdd() {
    const title = input.trim()
    if (!title) return
    addTask(title)
    setInput('')
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-text-primary">Tasks</h1>

      <Card>
        <div className="flex gap-2">
          <input
            className="flex-1 input"
            placeholder="Add a task..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <Button onClick={handleAdd}>Add</Button>
        </div>
      </Card>

      <div className="flex flex-col gap-2">
        {active.map(task => (
          <Card key={task.id}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleTask(task.id)}
                className="w-5 h-5 rounded-full border-2 border-accent flex-shrink-0"
              />
              <span className="flex-1 text-sm text-text-primary">{task.title}</span>
              <button onClick={() => deleteTask(task.id)} className="text-text-secondary text-xs hover:text-red-500">✕</button>
            </div>
          </Card>
        ))}

        {done.map(task => (
          <Card key={task.id} className="opacity-50">
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleTask(task.id)}
                className="w-5 h-5 rounded-full bg-accent flex-shrink-0 flex items-center justify-center"
              >
                <span className="text-white text-xs">✓</span>
              </button>
              <span className="flex-1 text-sm text-text-secondary line-through">{task.title}</span>
              <button onClick={() => deleteTask(task.id)} className="text-text-secondary text-xs hover:text-red-500">✕</button>
            </div>
          </Card>
        ))}
      </div>

      {done.length > 0 && (
        <Button variant="ghost" onClick={clearCompleted} className="self-start">
          Clear completed ({done.length})
        </Button>
      )}

      {tasks.length === 0 && (
        <p className="text-text-secondary text-sm text-center py-8">No tasks yet. Add one above.</p>
      )}
    </div>
  )
}
