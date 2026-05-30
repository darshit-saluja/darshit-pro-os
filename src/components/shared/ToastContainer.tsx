import { useEffect } from 'react'
import { useToastStore } from '../../stores/toast'

export default function ToastContainer() {
  const toasts = useToastStore(s => s.toasts)
  const removeToast = useToastStore(s => s.removeToast)

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-80">
      {toasts.map(t => (
        <Toast key={t.id} message={t.message} onDismiss={() => removeToast(t.id)} />
      ))}
    </div>
  )
}

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      onClick={onDismiss}
      className="glass rounded-card px-4 py-3 text-sm text-text-primary shadow-lg cursor-pointer flex items-center gap-2"
    >
      <span className="text-base">🔔</span>
      {message}
    </div>
  )
}
