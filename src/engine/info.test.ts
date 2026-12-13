import { describe, expect, it, vi } from 'vitest'
import { bestmoveOf, lineCollector } from './info'

const info = (multipv: number, depth: number, cp: number, pv: string) => `info depth ${depth} seldepth ${depth} multipv ${multipv} score cp ${cp} nodes 1 pv ${pv}`

describe('lineCollector', () => {
  it('gathers the lines until the engine names its move', () => {
    const found = lineCollector(true, 2)
    expect(found.take(info(1, 5, 30, 'e2e4 e7e5'))).toBe(false)
    expect(found.take(info(2, 5, 10, 'd2d4'))).toBe(false)
    expect(found.take('info depth 6 currmove e2e4')).toBe(false)
    expect(found.take('bestmove e2e4 ponder e7e5')).toBe(true)
    expect(found.result('e2e4')).toEqual({
      bestmove: 'e2e4',
      depth: 5,
      lines: [
        { multipv: 1, depth: 5, score: { cp: 30 }, pv: ['e2e4', 'e7e5'] },
        { multipv: 2, depth: 5, score: { cp: 10 }, pv: ['d2d4'] },
      ],
    })
  })

  it('reports once per depth, when its last line is in', () => {
    const onInfo = vi.fn()
    const found = lineCollector(true, 2, onInfo)
    found.take(info(1, 5, 30, 'e2e4'))
    expect(onInfo).not.toHaveBeenCalled()
    found.take(info(2, 5, 10, 'd2d4'))
    expect(onInfo).toHaveBeenCalledTimes(1)
    expect(onInfo.mock.calls[0][1]).toBe(5)
    expect(onInfo.mock.calls[0][0]).toHaveLength(2)
  })

  it("gives scores from White's side", () => {
    const found = lineCollector(false, 1)
    found.take(info(1, 4, 50, 'e7e5'))
    expect(found.result(null).lines[0].score).toEqual({ cp: -50 })
  })

  it('knows the move of its best line, for a search cut before the engine named one', () => {
    const found = lineCollector(true, 2)
    expect(found.topMove()).toBeNull()
    found.take(info(2, 3, 0, 'd2d4'))
    expect(found.topMove()).toBeNull()
    found.take(info(1, 3, 20, 'g1f3 g8f6'))
    expect(found.topMove()).toBe('g1f3')
  })
})

describe('bestmoveOf', () => {
  it('reads the move, and none when the position has no move', () => {
    expect(bestmoveOf('bestmove e2e4 ponder e7e5')).toBe('e2e4')
    expect(bestmoveOf('bestmove a7a8q')).toBe('a7a8q')
    expect(bestmoveOf('bestmove (none)')).toBeNull()
    expect(bestmoveOf('bestmove')).toBeNull()
  })
})
