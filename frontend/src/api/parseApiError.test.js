import { describe, expect, it } from 'vitest'
import { parseApiError } from './client'

const httpError = (status, data) => ({ response: { status, data } })

describe('parseApiError', () => {
  it('splits DRF field errors from the general message', () => {
    const result = parseApiError(httpError(400, { amount: ['Use at most 2 decimal places.'], date: ['Bad date.'] }))
    expect(result.message).toBeNull()
    expect(result.fields).toEqual({ amount: 'Use at most 2 decimal places.', date: 'Bad date.' })
  })

  it('uses "detail" as the message', () => {
    expect(parseApiError(httpError(429, { detail: 'Too many attempts.' })).message).toBe('Too many attempts.')
  })

  it('uses non_field_errors as the message', () => {
    expect(parseApiError(httpError(400, { non_field_errors: ['Nope.'] })).message).toBe('Nope.')
  })

  it('explains when the server cannot be reached', () => {
    expect(parseApiError({ message: 'Network Error' }).message).toMatch(/Cannot reach the server/)
  })

  it('explains timeouts', () => {
    expect(parseApiError({ code: 'ECONNABORTED' }).message).toMatch(/taking too long/)
  })

  it('handles HTML error pages from the server', () => {
    expect(parseApiError(httpError(502, '<html>Bad gateway</html>')).message).toMatch(/server had a problem/)
  })

  it('has a message for 403 without details', () => {
    expect(parseApiError(httpError(403, {})).message).toMatch(/permission/)
  })
})
