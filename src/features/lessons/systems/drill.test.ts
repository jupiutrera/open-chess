import { describe, expect, it } from 'vitest'
import { partEpds, partTrained } from './drill'

const repsAt = (epds: string[], n: number) => Object.fromEntries(epds.map((e) => [e, n]))

describe('drill part completion from reps', () => {
  it('counts a part only when every position has been recalled twice', () => {
    const epds = [...partEpds('london', '1')]
    expect(epds.length).toBeGreaterThan(0)
    expect(partTrained('london', '1', {})).toBe(false)
    expect(partTrained('london', '1', repsAt(epds, 1))).toBe(false)
    expect(partTrained('london', '1', repsAt(epds, 2))).toBe(true)
    expect(partTrained('london', '1', { ...repsAt(epds, 2), [epds[0]]: 1 })).toBe(false)
  })

  it('keeps parts disjoint by the split and partitioning the full set', () => {
    const p1 = partEpds('london', '1')
    const p2 = partEpds('london', '2')
    const full = partEpds('london', 'full')
    expect([...p1].some((e) => p2.has(e))).toBe(false)
    expect(full.size).toBe(p1.size + p2.size)
  })
})
