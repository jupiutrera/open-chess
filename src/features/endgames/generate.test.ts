import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { generatePosition, hasBuilder, pieceCounts } from './generate'
import { PATTERNS, userRole, type EndgamePattern } from './patterns'

/** Piece multiset the pattern promises for one role, kings always present. */
function expectedCounts(pattern: EndgamePattern, role: 'attacker' | 'defender'): Record<string, number> {
  const out: Record<string, number> = { k: 1 }
  for (const p of pattern.material[role]) out[p] = (out[p] ?? 0) + 1
  return out
}

describe('procedural endgame generator', () => {
  it('every pattern has a builder', () => {
    for (const p of PATTERNS) expect(hasBuilder(p.id), p.id).toBe(true)
  })

  for (const pattern of PATTERNS) {
    it(`${pattern.id}: 200 generated positions are legal, on-material and not yet decided`, () => {
      for (let seed = 0; seed < 200; seed++) {
        const color = seed % 2 ? 'b' : 'w'
        const pos = generatePosition(pattern, seed, color)
        expect(pos.userColor).toBe(color)

        // legal per chess.js, the attacker to move, nobody already lost
        const c = new Chess(pos.fen)
        expect(c.isGameOver(), `${pattern.id} #${seed}: ${pos.fen}`).toBe(false)
        expect(c.inCheck(), `${pattern.id} #${seed} side to move in check`).toBe(false)
        expect(pos.fen.split(' ')[1]).toBe(pos.attackerColor)

        // the material balance matches the curriculum entry exactly
        expect(pieceCounts(pos.fen, pos.attackerColor), `${pattern.id} attacker #${seed}`).toEqual(expectedCounts(pattern, 'attacker'))
        const defenderColor = pos.attackerColor === 'w' ? 'b' : 'w'
        expect(pieceCounts(pos.fen, defenderColor), `${pattern.id} defender #${seed}`).toEqual(expectedCounts(pattern, 'defender'))

        // the user plays the side the goal demands
        const role = userRole(pattern)
        const expectUser = role === 'attacker' ? pos.attackerColor : defenderColor
        expect(pos.userColor).toBe(expectUser)

        // kings are never adjacent
        const kings = ([] as string[])
          .concat(...c.board().map((row) => row.filter((sq) => sq?.type === 'k').map((sq) => sq!.square)))
        expect(kings).toHaveLength(2)
        const df = Math.abs(kings[0].charCodeAt(0) - kings[1].charCodeAt(0))
        const dr = Math.abs(Number(kings[0][1]) - Number(kings[1][1]))
        expect(Math.max(df, dr), `${pattern.id} #${seed} kings adjacent`).toBeGreaterThan(1)
      }
    })
  }

  it('is reproducible: same seed and color regenerate the same position', () => {
    for (const p of PATTERNS) {
      expect(generatePosition(p, 77, 'w').fen).toBe(generatePosition(p, 77, 'w').fen)
    }
  })

  it('different seeds give different placements: the pattern is drilled, not the position', () => {
    for (const p of PATTERNS) {
      const fens = new Set(Array.from({ length: 50 }, (_, seed) => generatePosition(p, seed, 'w').fen))
      // collisions are possible in theory; in practice placements scatter widely
      expect(fens.size, p.id).toBeGreaterThan(40)
    }
  })
})
