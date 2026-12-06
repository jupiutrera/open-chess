import { describe, expect, it } from 'vitest'
import { endgameHandoffs, matchPatterns } from './endgameHandoff'
import type { MoveReview } from './classify'

/** KQ vs K, white to move — white is completely winning */
const KQK_WINNING = '8/8/8/4k3/8/8/3Q4/4K3 w - - 0 1'
/** KQ vs K after the queen was blundered away — bare kings, dead draw */
const KVSK_DRAW = '8/8/8/4k3/8/8/8/4K3 b - - 0 1'
/** R+P vs R (Lucena/Philidor material), white to move */
const RPR_WINNING = '8/8/8/4k3/8/8/R2P4/4K2r w - - 0 1'

function move(ply: number, color: 'w' | 'b'): MoveReview {
  return { ply, san: 'x', uci: 'a1a1', color, quality: 'blunder', loss: 40, accuracy: 0, bestUci: null, bestSan: null, scoreAfter: { cp: 0 } }
}

describe('matchPatterns', () => {
  it('matches exact tablebase material to its patterns', () => {
    const hits = matchPatterns(KQK_WINNING)
    expect(hits).toHaveLength(1)
    expect(hits[0].pattern.id).toBe('kqk')
    expect(hits[0].attacker).toBe('w')
  })

  it('returns every technique sharing the material', () => {
    const ids = matchPatterns(RPR_WINNING).map((h) => h.pattern.id)
    expect(ids).toContain('lucena')
    expect(ids).toContain('philidor')
  })

  it('ignores richer or different material', () => {
    // queen against a lone pawn is its own trainable pattern, not bare KQ vs K
    expect(matchPatterns('8/8/8/4k3/8/7p/3Q4/4K3 w - - 0 1').map((h) => h.pattern.id)).toEqual(['q-vs-pawn'])
    // queen against a knight trains nothing
    expect(matchPatterns('8/8/8/4k3/8/7n/3Q4/4K3 w - - 0 1')).toHaveLength(0)
    // middlegame material matches nothing
    expect(matchPatterns('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toHaveLength(0)
  })

  it('assigns the attacker by material, not by side to move', () => {
    // black holds the two bishops
    const hits = matchPatterns('8/8/8/4k3/8/8/8/3bb1K1 w - - 0 1')
    expect(hits[0]?.pattern.id).toBe('kbbk')
    expect(hits[0]?.attacker).toBe('b')
  })
})

describe('endgameHandoffs', () => {
  it('hands off a win the user threw away', () => {
    // white (user) to move in KQ vs K, completely winning, and the position after is a dead draw
    const hits = endgameHandoffs([KQK_WINNING, KVSK_DRAW], [97, 50], [move(1, 'w')], 'w')
    expect(hits).toEqual([{ patternId: 'kqk', ply: 1 }])
  })

  it('stays silent when the attacker keeps the win', () => {
    expect(endgameHandoffs([KQK_WINNING, KQK_WINNING], [97, 95], [move(1, 'w')], 'w')).toEqual([])
  })

  it('stays silent for the defender in a win-goal pattern', () => {
    expect(endgameHandoffs([KQK_WINNING, KVSK_DRAW], [97, 50], [move(1, 'w')], 'b')).toEqual([])
  })

  it("stays silent on the opponent's collapse", () => {
    // the mover is black, not the user
    expect(endgameHandoffs([KQK_WINNING, KVSK_DRAW], [97, 50], [move(1, 'b')], 'w')).toEqual([])
  })

  it('mirrors win% for a black attacker', () => {
    // black holds the two bishops and is winning; white's POV score is negative
    const fenB = '8/8/8/4k3/8/8/8/3bb1K1 b - - 0 1'
    // curve is White POV: black winning means a low value
    const hits = endgameHandoffs([fenB, KVSK_DRAW], [3, 50], [move(1, 'b')], 'b')
    expect(hits).toEqual([{ patternId: 'kbbk', ply: 1 }])
  })

  it('hands off a collapsed hold to the defending user', () => {
    // user defends the lone rook: before, the attacker is only mildly better (drawish);
    // after the user's move, the attacker is clearly winning
    // the user attacking: 57% is not the winning zone, so no win-goal handoff either
    expect(endgameHandoffs([RPR_WINNING, RPR_WINNING], [57, 90], [move(1, 'w')], 'w')).toEqual([])
    // black rook defends: the defender is black in this material layout — the hold collapses
    const hits2 = endgameHandoffs([RPR_WINNING, RPR_WINNING], [57, 90], [move(1, 'b')], 'b')
    expect(hits2).toEqual([{ patternId: 'philidor', ply: 1 }])
  })

  it('treats a terminal win as completely winning', () => {
    expect(endgameHandoffs([KQK_WINNING, KVSK_DRAW], [100, 50], [move(1, 'w')], 'w')).toEqual([{ patternId: 'kqk', ply: 1 }])
  })

  it('deduplicates repeated failures of the same pattern', () => {
    const hits = endgameHandoffs([KQK_WINNING, KQK_WINNING, KQK_WINNING, KVSK_DRAW], [97, 59, 97, 50], [move(1, 'w'), move(3, 'w')], 'w')
    // ply1: 900→100 crossing, but the position after ply1 still has the queen — first crossing counts once
    expect(hits.filter((h) => h.patternId === 'kqk')).toHaveLength(1)
  })
})
