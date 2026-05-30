interface ProgressBarProps {
  label: string
  value: number
  max: number
  unit?: string
}

export default function ProgressBar({ label, value, max, unit = '' }: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs text-text-secondary">
        <span>{label}</span>
        <span>{value.toFixed(0)}{unit} / {max}{unit}</span>
      </div>
      <div className="h-2 bg-black/[0.06] rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
