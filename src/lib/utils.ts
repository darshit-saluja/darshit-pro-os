export function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function today(): string {
  return toDateStr(new Date())
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11)
}

export function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>
  return ((...args: unknown[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }) as T
}

export function calculateStreak(log: Record<string, boolean | number>): number {
  const d = new Date()
  let streak = 0
  // If today not logged, start counting from yesterday
  if (!log[toDateStr(d)]) d.setDate(d.getDate() - 1)
  for (let i = 0; i < 1000; i++) {
    if (log[toDateStr(d)]) {
      streak++
      d.setDate(d.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

export function monthlyEquivalent(cost: number, cycle: 'monthly' | 'yearly'): number {
  return cycle === 'yearly' ? cost / 12 : cost
}

export function getLast30Days(): string[] {
  const days: string[] = []
  const d = new Date()
  for (let i = 29; i >= 0; i--) {
    const day = new Date(d)
    day.setDate(d.getDate() - i)
    days.push(toDateStr(day))
  }
  return days
}

export function getLast7Days(): string[] {
  return getLast30Days().slice(-7)
}
