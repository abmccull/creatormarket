import { clampMatchScore, formatMatchScore } from './score'

describe('match score helpers', () => {
  it('clamps values to the 0-100 schema range', () => {
    expect(clampMatchScore(-4)).toBe(0)
    expect(clampMatchScore(140)).toBe(100)
    expect(clampMatchScore(72.126)).toBe(72.13)
  })

  it('treats NaN as zero', () => {
    expect(clampMatchScore(Number.NaN)).toBe(0)
  })

  it('formats a display score', () => {
    expect(formatMatchScore(81.4)).toBe('81 / 100')
  })
})
