import { describe, expect, it } from 'vitest'
import { measureCoverage } from './coverage'
import type { DrillTree } from './drill'

function tree(oppMoves: [string, string[]][]): DrillTree {
  return {
    userMoves: new Map(),
    oppMoves: new Map(oppMoves.map(([epd, ucis]) => [epd, new Map(ucis.map((u) => [u, { san: u, count: 1 }]))])),
    lines: [],
  }
}

describe('measureCoverage', () => {
  it('full coverage when every human reply is in the tree', () => {
    const t = tree([['pos1', ['e7e5', 'c7c5']]])
    const cov = measureCoverage(t, () => ({ e7e5: 100, c7c5: 50 }))
    expect(cov.share).toBe(1)
    expect(cov.gaps).toHaveLength(0)
  })

  it('uncovered human replies are gaps weighted by frequency', () => {
    const t = tree([['pos1', ['e7e5']]])
    const cov = measureCoverage(t, () => ({ e7e5: 100, c7c5: 90, g8f6: 10 }))
    expect(cov.share).toBeCloseTo(100 / 200)
    expect(cov.gaps[0].uci).toBe('c7c5')
    expect(cov.gaps[0].share).toBeCloseTo(90 / 200)
  })

  it('positions without frequency data are skipped, not counted as gaps', () => {
    const t = tree([['pos1', ['e7e5']]])
    const cov = measureCoverage(t, () => null)
    expect(cov.share).toBe(1)
    expect(cov.measured).toBe(0)
    expect(cov.gaps).toHaveLength(0)
  })
})
