interface ProgressRingProps {
  value: number
  max: number
  size?: number
  stroke?: number
  label?: string
  sublabel?: string
}

export default function ProgressRing({ value, max, size = 120, stroke = 10, label, sublabel }: ProgressRingProps) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const pct = Math.min(value / max, 1)
  const offset = circ * (1 - pct)

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="#30C9A0" strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.4s ease' }}
        />
      </svg>
      {label && <span className="text-sm font-semibold text-text-primary">{label}</span>}
      {sublabel && <span className="text-xs text-text-secondary">{sublabel}</span>}
    </div>
  )
}
