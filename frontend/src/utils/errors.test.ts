import { getUnknownErrorMessage } from './errors'

describe('getUnknownErrorMessage', () => {
  it('returns the Error message when present', () => {
    expect(getUnknownErrorMessage(new Error('Signup failed'))).toBe('Signup failed')
  })

  it('falls back for unknown values', () => {
    expect(getUnknownErrorMessage('nope')).toBe('An unexpected error occurred')
    expect(getUnknownErrorMessage(null)).toBe('An unexpected error occurred')
  })
})
