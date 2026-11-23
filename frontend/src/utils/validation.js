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
