import { useState, useRef, useEffect } from 'react'

interface AutocompleteProps {
  value: string
  onChange: (v: string) => void
  suggestions: string[]
  placeholder?: string
  className?: string
}

export default function Autocomplete({ value, onChange, suggestions, placeholder, className = '' }: AutocompleteProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const filtered = value.length > 0
    ? suggestions.filter(s => s.toLowerCase().startsWith(value.toLowerCase()) && s !== value)
    : []

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <input
        className={`w-full px-3 py-2 rounded-btn border border-black/[0.08] bg-white/60 text-sm text-text-primary outline-none focus:ring-2 focus:ring-accent/30 ${className}`}
        value={value}
        onChange={e => { onChange(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-10 top-full left-0 right-0 mt-1 glass rounded-btn overflow-hidden shadow-lg">
          {filtered.slice(0, 6).map(s => (
            <li
              key={s}
              className="px-3 py-2 text-sm text-text-primary hover:bg-accent/10 cursor-pointer"
              onMouseDown={() => { onChange(s); setOpen(false) }}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
