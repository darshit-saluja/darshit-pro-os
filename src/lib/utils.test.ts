import { describe, it, expect } from 'vitest'
import { calculateStreak, monthlyEquivalent, getLast7Days, toDateStr, generateId } from './utils'

describe('calculateStreak', () => {
  it('returns 0 when log is empty', () => {
    expect(calculateStreak({})).toBe(0)
  })

  it('counts consecutive days ending today', () => {
    const log: Record<string, boolean> = {}
    const d = new Date()
    for (let i = 0; i < 5; i++) {
      const day = new Date(d)
      day.setDate(d.getDate() - i)
      log[toDateStr(day)] = true
    }
    expect(calculateStreak(log)).toBe(5)
  })

  it('does not break streak when today is not yet logged', () => {
    const log: Record<string, boolean> = {}
    const d = new Date()
    // log yesterday and day before
    for (let i = 1; i <= 3; i++) {
      const day = new Date(d)
      day.setDate(d.getDate() - i)
      log[toDateStr(day)] = true
    }
    expect(calculateStreak(log)).toBe(3)
  })

  it('breaks on a missing day', () => {
    const log: Record<string, boolean> = {}
    const d = new Date()
    log[toDateStr(d)] = true
    // skip yesterday, log 2 days ago
    const twoDaysAgo = new Date(d)
    twoDaysAgo.setDate(d.getDate() - 2)
    log[toDateStr(twoDaysAgo)] = true
    expect(calculateStreak(log)).toBe(1)
  })
})

describe('monthlyEquivalent', () => {
  it('returns cost as-is for monthly', () => {
    expect(monthlyEquivalent(10, 'monthly')).toBe(10)
  })

  it('divides by 12 for yearly', () => {
    expect(monthlyEquivalent(120, 'yearly')).toBe(10)
  })
})

describe('getLast7Days', () => {
  it('returns 7 items', () => {
    expect(getLast7Days()).toHaveLength(7)
  })

  it('last item is today', () => {
    const days = getLast7Days()
    expect(days[6]).toBe(toDateStr(new Date()))
  })
})

describe('generateId', () => {
  it('returns unique values', () => {
    expect(generateId()).not.toBe(generateId())
  })
})
