import { Chess, type Square } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { FIND_PUZZLES, JUDGE_CASES, applyUci, lineFens, lineSans } from './data'
import { ENGINEER_BASE_FEN, ENGINEER_CANDIDATE, engineerFen, engineerVerdict } from './engineer'

describe('engineerVerdict', () => {
  it('is great with the default one-guard setup', () => {
    const state = { knightGuard: true, rookGuard: false, targetPawn: true }
    expect(engineerVerdict(state)).toEqual({ kind: 'great', guards: 1 })
  })

  it('is brilliant with no guards on h7', () => {
    const state = { knightGuard: false, rookGuard: false, targetPawn: true }
    expect(engineerVerdict(state).kind).toBe('brilliant')
  })

  it('is refuted with two guards on h7', () => {
    const state = { knightGuard: true, rookGuard: true, targetPawn: true }
    expect(engineerVerdict(state)).toEqual({ kind: 'blunder', guards: 2 })
  })

  it('has no sacrifice target without the h7 pawn', () => {
    const state = { knightGuard: false, rookGuard: false, targetPawn: false }
    expect(engineerVerdict(state).kind).toBe('noTarget')
  })

  it('builds the toggled position and keeps Bxh7 legal while the pawn stands', () => {
    const fen = engineerFen({ knightGuard: false, rookGuard: true, targetPawn: true })
    expect(fen.startsWith('r2q2kr/')).toBe(true)
    const chess = new Chess(fen)
    expect(chess.moves({ square: 'd3' as Square, verbose: true }).map((m) => m.to)).toContain('h7')
    expect(engineerVerdict({ knightGuard: false, rookGuard: true, targetPawn: true }).kind).toBe('great')
  })

  it('counts the guards the way chess.js attacks h7 (king excluded)', () => {
    const at = (s: Parameters<typeof engineerFen>[0]) => {
      const chess = new Chess(engineerFen(s))
      return chess.attackers('h7', 'b').filter((sq) => sq !== 'g8').length
    }
    expect(at({ knightGuard: true, rookGuard: false, targetPawn: true })).toBe(1)
    expect(at({ knightGuard: true, rookGuard: true, targetPawn: true })).toBe(2)
    expect(at({ knightGuard: false, rookGuard: false, targetPawn: true })).toBe(0)
    // the candidate really is the sacrifice under construction in the base position
    expect(new Chess(ENGINEER_BASE_FEN).moves({ square: 'd3' as Square, verbose: true }).map((m) => m.to)).toContain('h7')
    expect(ENGINEER_CANDIDATE).toBe('d3h7')
  })
})

describe('drill data', () => {
  it('every judge line and find line is legal from its position', () => {
    for (const c of JUDGE_CASES) {
      expect(lineSans(c.fen, c.line)).toHaveLength(c.line.length)
      expect(lineFens(c.fen, c.line)).toHaveLength(c.line.length)
      const chess = new Chess(c.fen)
      expect(chess.moves({ square: c.candidate.slice(0, 2) as Square, verbose: true }).map((m) => m.to)).toContain(c.candidate.slice(2, 4))
    }
    for (const p of FIND_PUZZLES) {
      expect(lineSans(p.fen, p.line)).toHaveLength(p.line.length)
      expect(p.line[0]).toBe(p.solution)
    }
  })

  it('the brilliant judge line ends in mate', () => {
    const gift = JUDGE_CASES.find((c) => c.id === 'gift')!
    const chess = new Chess(gift.fen)
    for (const uci of gift.line) applyUci(chess, uci)
    expect(chess.isCheckmate()).toBe(true)
  })
})
