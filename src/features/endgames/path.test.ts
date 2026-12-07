import { describe, expect, it } from 'vitest'
import type { EndgameRow } from '../../db/db'
import { PATTERNS } from './patterns'
import { freshEndgameRow } from './schedule'
import { buildPath, pathKey, PATH_ORDER, BELT_MASTERED, BELT_PASSED } from './path'

function rows(spec: Record<string, { reps?: number; interval?: number }>): Map<string, EndgameRow | null> {
  const list: EndgameRow[] = []
  for (const [key, v] of Object.entries(spec)) {
    const [patternId, color] = key.split(':') as [string, 'w' | 'b']
    const row = { ...freshEndgameRow(patternId, color), reps: v.reps ?? 0, interval: v.interval ?? 0 }
    list.push(row)
  }
  return pathKey(list)
}

describe('path order', () => {
  it('covers every pattern exactly once', () => {
    expect(new Set(PATH_ORDER).size).toBe(PATH_ORDER.length)
    expect([...PATH_ORDER].sort()).toEqual(PATTERNS.map((p) => p.id).sort())
  })
})

describe('buildPath', () => {
  it('starts everything locked behind the first node, which is the frontier', () => {
    const path = buildPath(new Map())
    expect(path[0].state).toBe('frontier')
    expect(path[0].pattern.id).toBe(PATH_ORDER[0])
    // everything past the frontier is locked: nothing passed yet
    expect(path[1].state).toBe('locked')
    expect(path[1].missingPasses).toBe(1)
    expect(path[2].missingPasses).toBe(2)
  })

  it('one successful rep on the first node opens the second, but the frontier stays until mastery', () => {
    const path = buildPath(rows({ 'kqk:w': { reps: 1 } }))
    // passed but not mastered: the first node is still the frontier — the walk ends at mastery
    expect(path[0].state).toBe('frontier')
    expect(path[1].state).toBe('open')
    expect(path[2].state).toBe('locked')
  })

  it('mastered nodes stay mastered even out of order, and free practice can skip ahead', () => {
    // belt 3 needs 4+ reps: node 3 mastered while node 1 barely started
    const spec: Record<string, { reps: number }> = { 'two-rooks:w': { reps: 5 } }
    const path = buildPath(rows(spec))
    const twoRooks = path.find((n) => n.pattern.id === 'two-rooks')!
    expect(twoRooks.belt).toBeGreaterThanOrEqual(BELT_MASTERED)
    expect(twoRooks.state).toBe('mastered')
    // the frontier is still the very first node — it has nothing
    expect(path[0].state).toBe('frontier')
  })

  it('the frontier is the first unmastered node', () => {
    // master the first two (belt via long interval), frontier moves to the third
    const path = buildPath(rows({ 'kqk:w': { reps: 5, interval: 30 }, 'krk:w': { reps: 4 } }))
    expect(path[0].state).toBe('mastered')
    expect(path[1].state).toBe('mastered')
    expect(path[2].state).toBe('frontier')
  })

  it('a node opens only when every node before it has a pass', () => {
    // kqk passed (belt 1+), krk not: square-rule stays locked even though it is far along
    const path = buildPath(rows({ 'kqk:w': { reps: 1 } }))
    const squareRule = path.find((n) => n.pattern.id === 'square-rule')!
    expect(squareRule.state).toBe('locked')
    expect(squareRule.missingPasses).toBeGreaterThanOrEqual(1)
  })

  it('passed-but-unmastered nodes ahead of the frontier report open, not locked', () => {
    // everything up to index 2 passed once; index 1 is the frontier (belt < 3); index 2 also belt 1
    const path = buildPath(rows({ 'kqk:w': { reps: 1 }, 'krk:w': { reps: 1 }, 'two-rooks:w': { reps: 1 } }))
    expect(path[0].state).toBe('frontier')
    expect(path[1].state).toBe('open')
    expect(path[2].belt).toBe(BELT_PASSED)
    expect(path[2].state).toBe('open')
  })
})
