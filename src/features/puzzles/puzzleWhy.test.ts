import { describe, expect, it } from 'vitest'
import { puzzleWhy } from './puzzleWhy'
import type { Puzzle } from './puzzlesData'

function pz(fen: string, moves: string, themes = ''): Puzzle {
  return { id: 'x', fen, moves: moves.split(' '), rating: 1000, themes: themes.split(' ').filter(Boolean) }
}

describe('puzzleWhy', () => {
  it('names a back-rank mate', () => {
    // black knight shuffles where it cannot interfere, Ra8 lands the back-rank mate
    const w = puzzleWhy(pz('6k1/5ppp/7n/8/8/8/8/R5K1 b - - 0 1', 'h6f5 a1a8'))
    expect(w).toEqual({ key: 'backRank' })
  })
  it('names a plain mate that is not back-rank', () => {
    // queen takes the h7 pawn mating on h7 — defended by the king on g6; a mate, but not back-rank
    const w = puzzleWhy(pz('1n5k/7p/6K1/7Q/8/8/8/8 b - - 0 1', 'b8a6 h5h7'))
    expect(w?.key).toBe('mate')
    if (w?.key === 'mate') {
      expect(w.san).toBe('Qxh7#')
      expect(w.coverers.map((c) => c.square)).toContain('h7')
    }
  })

  it('does not call a rook mate smothered when no pawn shield seals the king', () => {
    // Ra8 mates on the back rank, but flight squares are covered by Rg7, not own pawns
    const w = puzzleWhy(pz('5k2/6R1/7P/1p6/8/8/8/R3K3 b - - 0 1', 'b5b4 a1a8'))
    expect(w?.key).toBe('mate')
    if (w?.key === 'mate') {
      expect(w.san).toBe('Ra8#')
      expect(w.coverers.map((c) => c.square)).toContain('g7')
    }
  })

  it('names a smothered mate', () => {
    // Ng6 mates the h8 king, boxed in by his own rook and pawns; the h7 pawn is pinned by Rh1
    const w = puzzleWhy(pz('r5rk/4N1pp/8/8/8/8/8/6KR b - - 0 1', 'a8a7 e7g6'))
    expect(w).toEqual({ key: 'smothered', san: 'Ng6#' })
  })

  it('names a knight fork with its targets', () => {
    // black pawn shuffles; Nf7+ forks the king on h8 and the queen on d8
    const w = puzzleWhy(pz('3q3k/p7/8/4N3/8/8/8/6K1 b - - 0 1', 'a7a6 e5f7'))
    expect(w?.key).toBe('fork')
    if (w?.key === 'fork') {
      expect(w.san).toContain('Nf7')
      const squares = w.targets.map((t) => t.square).sort()
      expect(squares).toEqual(['d8', 'h8'])
    }
  })

  it('returns null for a quiet positional solution', () => {
    // black shuffles a rook, white just improves a rook — no tactic to name
    const w = puzzleWhy(pz('4r1k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1', 'e8e7 a1e1'))
    expect(w).toBeNull()
  })

  it('names the mate when it lands on a later solver move, not the first', () => {
    // the rook must first capture the blocker on a5 — the mate comes two solver moves in
    const w = puzzleWhy(pz('6k1/5ppp/7n/r7/8/8/8/R5K1 b - - 0 1', 'h6f5 a1a5 f5h6 a5a8'))
    expect(w).toEqual({ key: 'backRank' })
  })
})
