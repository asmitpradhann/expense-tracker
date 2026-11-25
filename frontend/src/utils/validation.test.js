import { describe, expect, it } from 'vitest'
import { amountField, newPasswordField } from './validation'

const amountError = (value) => {
  const result = amountField.safeParse(value)
  return result.success ? null : result.error.issues[0].message
}

describe('amountField', () => {
  it.each(['12', '12.5', '12.50', '0.01', '1000000000'])('accepts %s', (value) => {
    expect(amountError(value)).toBeNull()
  })

  it.each([
    ['', 'Amount is required'],
    ['abc', 'Enter a valid amount, e.g. 12.50'],
    ['0', 'Amount must be greater than 0'],
    ['-5', 'Amount must be greater than 0'],
    ['1000000000.01', 'Amount is too large (max 1,000,000,000)'],
    ['12.345', 'Use at most 2 decimal places'],
  ])('rejects "%s" with "%s"', (value, message) => {
    expect(amountError(value)).toBe(message)
  })
})

describe('newPasswordField', () => {
  it('rejects short passwords', () => {
    expect(newPasswordField.safeParse('abc').success).toBe(false)
  })

  it('rejects number-only passwords', () => {
    expect(newPasswordField.safeParse('12345678').success).toBe(false)
  })

  it('accepts a normal password', () => {
    expect(newPasswordField.safeParse('my-Secret-123').success).toBe(true)
  })
})
