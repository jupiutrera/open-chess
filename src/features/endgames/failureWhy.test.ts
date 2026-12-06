import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import type { Engine } from '../../engine/engine'
import { playUci } from '../../chess/util'
import { analyzeEndgameFailure } from './failureWhy'

/** the exact fen after a move, counters included — the fake engine is keyed on exact strings */
function fenAfter(fen: string, uci: string): string {
  const c = new Chess(fen)
  playUci(c, uci)
  return c.fen()
}

/** KQ vs K, white to move */
const KQK = '8/8/8/4k3/8/8/3Q4/4K3 w - - 0 1'

/** an engine scripted by exact fen: anything unscripted is a quiet +30 */
function fakeEngine(script: Record<string, { cp?: number; mate?: number; pv?: string[] }>): Engine {
  return {
    search: async (fen: string) => {
      const hit = script[fen]
      const score = hit ? (hit.mate !== undefined ? { mate: hit.mate } : { cp: hit.cp ?? 30 }) : { cp: 30 }
      return { bestmove: hit?.pv?.[0] ?? null, lines: [{ multipv: 1, depth: 20, score, pv: hit?.pv ?? [] }], depth: 20 }
    },
  } as unknown as Engine
}

describe('analyzeEndgameFailure', () => {
  it('explains the move that allows a mate', async () => {
    const engine = fakeEngine({
      [KQK]: { cp: 900, pv: ['d2d8'] },
      [fenAfter(KQK, 'd2d4')]: { mate: -2 },
    })
    const why = await analyzeEndgameFailure(engine, [{ fenBefore: KQK, uci: 'd2d4', san: 'Qd4+' }], 'w')
    expect(why?.explanation.key).toBe('allowsMate')
    expect(why?.bestSan).toBe('Qd8')
    expect(why?.drop).toBeGreaterThan(30)
  })

  it('stays silent when the drop is small', async () => {
    const engine = fakeEngine({
      [KQK]: { cp: 100, pv: ['d2d8'] },
      [fenAfter(KQK, 'd2d4')]: { cp: 60 },
    })
    expect(await analyzeEndgameFailure(engine, [{ fenBefore: KQK, uci: 'd2d4', san: 'Qd4+' }], 'w')).toBeNull()
  })

  it('stays silent for a move that changes nothing', async () => {
    const engine = fakeEngine({})
    expect(await analyzeEndgameFailure(engine, [{ fenBefore: KQK, uci: 'd2d4', san: 'Qd4+' }], 'w')).toBeNull()
  })

  it('mirrors the win% for a black user', async () => {
    // black moves, white-POV scores: black winning means very negative, getting mated flips it
    const fenB = '4k3/8/8/4K3/8/8/3q4/8 b - - 0 1'
    const engine = fakeEngine({
      [fenB]: { cp: -900, pv: ['d2d4'] },
      [fenAfter(fenB, 'd2d4')]: { mate: 2 },
    })
    const why = await analyzeEndgameFailure(engine, [{ fenBefore: fenB, uci: 'd2d4', san: 'Qd4' }], 'b')
    expect(why).not.toBeNull()
    expect(why?.explanation.key).toBe('allowsMate')
  })

  it('blames the bigger drop among the last moves, not just the latest', async () => {
    // the final move is quiet, the one before it allows the mate
    const mid = '8/8/8/8/8/8/3Q4/4K2k w - - 0 1'
    const engine = fakeEngine({
      [KQK]: { cp: 900, pv: ['d2d8'] },
      [fenAfter(KQK, 'd2d4')]: { mate: -2 },
      [mid]: { cp: 850, pv: ['d2d8'] },
      [fenAfter(mid, 'e1f1')]: { cp: 820 },
    })
    const why = await analyzeEndgameFailure(
      engine,
      [
        { fenBefore: KQK, uci: 'd2d4', san: 'Qd4+' },
        { fenBefore: mid, uci: 'e1f1', san: 'Kf1' },
      ],
      'w',
    )
    expect(why?.explanation.key).toBe('allowsMate')
  })

  it('drops out when the signal dies mid-analysis', async () => {
    const engine = fakeEngine({
      [KQK]: { cp: 900, pv: ['d2d8'] },
      [fenAfter(KQK, 'd2d4')]: { mate: -2 },
    })
    let alive = true
    const promise = analyzeEndgameFailure(engine, [{ fenBefore: KQK, uci: 'd2d4', san: 'Qd4+' }], 'w', () => alive)
    alive = false
    expect(await promise).toBeNull()
  })
})
