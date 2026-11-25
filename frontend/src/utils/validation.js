import { z } from 'zod'

export const emailField = z.string().trim().min(1, 'Email is required').email('Enter a valid email address')

// Mirrors Django's validators on the client for faster feedback; the server is still the source of truth.
export const newPasswordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine((v) => !/^\d+$/.test(v), 'Password cannot be only numbers')

/** Push server-side field errors (from parseApiError) into a react-hook-form instance. */
export function applyFieldErrors(setError, fields, fieldMap = {}) {
  for (const [key, message] of Object.entries(fields)) {
    setError(fieldMap[key] ?? key, { type: 'server', message })
  }
}

// same limits as backend/transactions/fields.py
export const MAX_AMOUNT = 1_000_000_000
export const EARLIEST_DATE = '2000-01-01'

export const amountField = z
  .string()
  .trim()
  .min(1, 'Amount is required')
  .refine((v) => !isNaN(Number(v)), 'Enter a valid amount, e.g. 12.50')
  .refine((v) => Number(v) > 0, 'Amount must be greater than 0')
  .refine((v) => Number(v) <= MAX_AMOUNT, 'Amount is too large (max 1,000,000,000)')
  .refine((v) => /^\d*(\.\d{0,2})?$/.test(v), 'Use at most 2 decimal places')
