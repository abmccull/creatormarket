import { clampMatchScore } from '../utils/score'


describe('match score contract', () => {
  it('clamps scores to the schema range', () => {
    expect(clampMatchScore(-1)).toBe(0)
    expect(clampMatchScore(101)).toBe(100)
  })
})
