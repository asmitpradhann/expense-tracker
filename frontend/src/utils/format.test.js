import { describe, expect, it } from 'vitest'
import { formatDate, formatMoney, formatMonth, shiftMonth } from './format'

describe('formatMoney', () => {
  it('formats strings from the API as currency', () => {
    expect(formatMoney('1234.5', 'USD')).toContain('1,234.50')
  })

  it('uses the given currency', () => {
    expect(formatMoney(10, 'EUR')).toContain('€')
  })

  it('treats bad values as 0', () => {
    expect(formatMoney(undefined, 'USD')).toContain('0.00')
  })

  it('falls back to "CODE 0.00" for unknown currency codes', () => {
    expect(formatMoney(5, 'NOT-A-CURRENCY')).toBe('NOT-A-CURRENCY 5.00')
  })
})

describe('month helpers', () => {
  it('moves back across a year boundary', () => {
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
  })

  it('moves forward across a year boundary', () => {
    expect(shiftMonth('2026-11', 2)).toBe('2027-01')
  })

  it('formats a month name', () => {
    expect(formatMonth('2026-11')).toMatch(/November/)
  })
})

describe('formatDate', () => {
  it('does not shift the day because of timezones', () => {
    // new Date("2026-11-01") would be UTC midnight and could show 31 Oct in some timezones
    expect(formatDate('2026-11-01')).toMatch(/1/)
    expect(formatDate('2026-11-01')).not.toMatch(/31/)
  })

  it('returns an empty string for empty input', () => {
    expect(formatDate('')).toBe('')
  })
})
