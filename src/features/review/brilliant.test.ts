import { describe, expect, it } from 'vitest'
import { explainBrilliant } from './explain'
import type { MoveReview } from './classify'
import type { PvLine } from '../../engine/engine'

const mv = (over: Partial<MoveReview>): MoveReview => ({
  ply: 1,
  san: 'x',
  uci: 'a2a3',
  color: 'w',
  quality: 'brilliant',
  loss: 0,
  accuracy: 100,
  bestUci: null,
  bestSan: null,
  scoreAfter: { cp: 150 },
  ...over,
})

const line = (pv: string[], multipv = 1): PvLine => ({ multipv, depth: 14, score: { cp: 150 }, pv })

/** White knight sacrifice on f7, stripping the f7 pawn from in front of the black king. */
const FEN_A = '4k3/5p1p/8/4N3/8/8/8/3QK2R w - - 0 1'

describe('explainBrilliant', () => {
  it('names the sacrifice, the stripped king cover, and the checking follow-up', () => {
    const detail = explainBrilliant(mv({ uci: 'e5f7', san: 'Nxf7' }), FEN_A, [
      line(['e8f7', 'd1f3', 'f7e6']),
      line(['e8f8', 'd1f3'], 2),
    ])
    expect(detail?.sacrifice).toEqual({ piece: 'n', square: 'f7', captured: 'p', netLoss: 2 })
    expect(detail?.kingCoverStripped).toBe(true)
    expect(detail?.main?.text).toBe('1… Kxf7 2. Qf3+ Ke6')
    // per-ply labels drive the clickable line in the panel: first ply and white moves carry the number
    expect(detail?.main?.plies.map((p) => p.label)).toEqual(['1…', '2.', ''])
    expect(detail?.followUps).toEqual([{ san: 'Qf3+', motif: { key: 'check' } }])
    // the runner-up defence declines the gift with a different first reply
    expect(detail?.alt?.plies[0].san).toBe('Kf8')
    expect(detail?.alt?.text).toBe('1… Kf8 2. Qf3')
  })

  it('spots a fork among the follow-ups — another brilliancy the line contains', () => {
    // Rxa7 offers the rook; after the recapture Nc7+ (defended by the d6 pawn) forks king and bishop
    const fen = 'r3k3/p7/3Pb3/3N4/8/8/8/R3K3 w - - 0 1'
    const detail = explainBrilliant(mv({ uci: 'a1a7', san: 'Rxa7', scoreAfter: { cp: 100 } }), fen, [
      line(['a8a7', 'd5c7', 'e8d7']),
      line(['e6f7', 'd5c7'], 2),
    ])
    expect(detail?.sacrifice).toEqual({ piece: 'r', square: 'a7', captured: 'p', netLoss: 4 })
    expect(detail?.kingCoverStripped).toBe(false)
    expect(detail?.main?.text).toBe('1… Rxa7 2. Nc7+ Kd7')
    expect(detail?.followUps).toHaveLength(1)
    expect(detail?.followUps[0].san).toBe('Nc7+')
    expect(detail?.followUps[0].motif.key).toBe('fork')
    if (detail?.followUps[0].motif.key === 'fork') {
      expect(detail.followUps[0].motif.targets).toHaveLength(2)
      expect(detail.followUps[0].motif.targets).toContainEqual({ piece: 'k', square: 'e8' })
      expect(detail.followUps[0].motif.targets).toContainEqual({ piece: 'b', square: 'e6' })
    }
    expect(detail?.alt?.plies[0].san).toBe('Bf7')
  })

  it('suppresses an alternate line that starts with the same reply as the main line', () => {
    const detail = explainBrilliant(mv({ uci: 'e5f7', san: 'Nxf7' }), FEN_A, [line(['e8f7', 'd1f3']), line(['e8f7', 'd1a4'], 2)])
    expect(detail?.main?.plies[0].san).toBe('Kxf7')
    expect(detail?.alt).toBeUndefined()
  })

  it('still explains the sacrifice when an older review stored no lines', () => {
    const detail = explainBrilliant(mv({ uci: 'e5f7', san: 'Nxf7' }), FEN_A)
    expect(detail?.sacrifice).toEqual({ piece: 'n', square: 'f7', captured: 'p', netLoss: 2 })
    expect(detail?.kingCoverStripped).toBe(true)
    expect(detail?.main).toBeUndefined()
    expect(detail?.followUps).toEqual([])
  })

  it('reports a forced mate for the mover, from either side', () => {
    const white = explainBrilliant(mv({ uci: 'e5f7', san: 'Nxf7', scoreAfter: { mate: 3 } }), FEN_A)
    expect(white?.mateIn).toBe(3)
    const black = explainBrilliant(
      mv({ uci: 'e4f2', san: 'Nxf2', color: 'b', scoreAfter: { mate: -2 } }),
      '4k3/8/8/8/4n3/8/5P2/4K3 b - - 0 1',
    )
    expect(black?.mateIn).toBe(2)
    expect(black?.sacrifice).toEqual({ piece: 'n', square: 'f2', captured: 'p', netLoss: 2 })
  })

  it('explains great moves with the same panel, flagged for its title', () => {
    const detail = explainBrilliant(mv({ uci: 'e5f7', san: 'Nxf7', quality: 'great' }), FEN_A, [line(['e8f7', 'd1f3', 'f7e6'])])
    expect(detail?.great).toBe(true)
    expect(detail?.sacrifice).toEqual({ piece: 'n', square: 'f7', captured: 'p', netLoss: 2 })
    expect(detail?.main?.text).toBe('1… Kxf7 2. Qf3+ Ke6')
    expect(explainBrilliant(mv({ uci: 'e5f7', san: 'Nxf7' }), FEN_A)?.great).toBe(false)
  })

  it('explains nothing for a move that was not brilliant', () => {
    expect(explainBrilliant(mv({ uci: 'e5f7', san: 'Nxf7', quality: 'best' }), FEN_A, [line(['e8f7'])])).toBeNull()
  })
})
