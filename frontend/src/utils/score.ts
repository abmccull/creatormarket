export function clampMatchScore(score: number): number {
  if (Number.isNaN(score)) {
    return 0
  }
  return Math.max(0, Math.min(100, Math.round(score * 100) / 100))
}

export function formatMatchScore(score: number): string {
  return `${clampMatchScore(score).toFixed(0)} / 100`
}
