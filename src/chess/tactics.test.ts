import { describe, expect, it } from 'vitest'
import { backRankMate, discoveredAfter, forkAfter, pinAfter, trappedAfter, tradeIntoEndgame , shelterLoss, structureDamage } from './tactics'

describe('forkAfter', () => {
  it('finds a knight hitting king and rook', () => {
    expect(forkAfter('r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', 'd5c7')).toEqual({
      square: 'c7',
      targets: [
        { piece: 'r', square: 'a8' },
        { piece: 'k', square: 'e8' },
      ],
    })
  })
  it('is no fork when the forking piece is simply taken', () => {
    expect(forkAfter('rb2k3/8/8/3N4/8/8/8/4K3 w - - 0 1', 'd5c7')).toBeNull()
  })
  it('ignores pawns and defended pieces of the same value', () => {
    // the knight on c3 hits a pawn and a knight that the c6 pawn defends: nothing to win
    expect(forkAfter('4k3/8/2p5/1n6/4p3/8/8/3NK3 w - - 0 1', 'd1c3')).toBeNull()
  })
})

describe('pinAfter', () => {
  it('finds a bishop pinning a knight to the king', () => {
    expect(pinAfter('4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1', 'f1b5')).toEqual({
      pinned: { piece: 'n', square: 'c6' },
      behind: { piece: 'k', square: 'e8' },
    })
  })
  it('a rook that can take back along the file is no pin', () => {
    expect(pinAfter('4k3/4r3/8/8/8/8/8/3K3R w - - 0 1', 'h1e1')).toBeNull()
  })
  it('needs something worth more behind', () => {
    // a knight in front of a bishop: the same value, so nothing is pinned
    expect(pinAfter('4b1k1/8/8/4n3/8/8/8/R5K1 w - - 0 1', 'a1e1')).toBeNull()
  })
})

describe('backRankMate', () => {
  it('spots a rook mate on the first rank', () => {
    expect(backRankMate('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', ['a1a8'])).toBe(true)
  })
  it('is not one when the king has air', () => {
    expect(backRankMate('6k1/5pp1/7p/8/8/8/8/R5K1 w - - 0 1', ['a1a8'])).toBe(false)
    // rook mate on the back rank without a pawn shield is not a back-rank mate
    expect(backRankMate('5k2/6R1/7P/8/8/8/8/R3K3 w - - 0 1', ['a1a8'])).toBe(false)
  })
})

describe('trappedAfter', () => {
  it('finds a bishop shut in on a7', () => {
    expect(trappedAfter('r2rk3/Bpp5/8/8/8/8/8/4K3 b - - 0 1', 'b7b6')).toEqual({ piece: 'b', square: 'a7' })
  })
  it('is not trapped when another piece can deal with the attacker', () => {
    // b6 opens the long diagonal: the queen takes the a8 rook and the bishop is safe
    expect(trappedAfter('r2rk3/Bpp5/8/8/8/8/8/4K2Q b - - 0 1', 'b7b6')).toBeNull()
  })
  it('is not trapped when it can take its way out', () => {
    expect(trappedAfter('r3k3/Bp6/8/8/8/8/8/4K3 b - - 0 1', 'b7b6')).toBeNull()
  })
})

describe('structureDamage', () => {
  it('spots pawns doubled by a capture', () => {
    // bxc3 stacks the b-pawn onto the c-file, next to the c2 pawn
    const r = structureDamage('q3k3/8/8/8/8/2n5/1PPP4/4K2Q w - - 0 1', 'b2c3')
    expect(r?.kind).toBe('doubled')
    expect(r?.square[0]).toBe('c')
  })
  it('spots a pawn left isolated', () => {
    // dxe3 strands the c2 pawn with no neighbor
    const r = structureDamage('q3k3/8/8/8/8/4p3/2PP4/4K2Q w - - 0 1', 'd2e3')
    expect(r?.kind).toBe('isolated')
  })
  it('stays silent on a healthy center push', () => {
    expect(structureDamage('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'e2e4')).toBeNull()
  })
  it('does not count a pawn advancing while already isolated as new damage', () => {
    // the a-pawn is isolated already; pushing it changes nothing
    expect(structureDamage('q3k3/8/8/8/8/8/P7/4K2Q w - - 0 1', 'a2a4')).toBeNull()
  })
})

describe('shelterLoss', () => {
  it('fires when a shelter pawn storms forward', () => {
    expect(shelterLoss('r3k2q/8/8/8/8/8/5PPP/R4QK1 w - - 0 1', 'g2g4')).toBe(true)
  })
  it('does not fire on a modest one-step push', () => {
    expect(shelterLoss('r3k2q/8/8/8/8/8/5PPP/R4QK1 w - - 0 1', 'h2h3')).toBe(false)
  })
  it('does not fire on castling', () => {
    expect(shelterLoss('r3k2q/8/8/8/8/8/5PPP/4K2R w K - 0 1', 'e1g1')).toBe(false)
  })
  it('fires when an advanced shelter pawn captures out of the cover zone', () => {
    // fxg4: the f3 pawn leaves the two ranks in front of the king for good
    expect(shelterLoss('r3k2q/8/8/8/6n1/5P2/6PP/R4QK1 w - - 0 1', 'f3g4')).toBe(true)
  })
})

describe('tradeIntoEndgame', () => {
  it('sees a rook trade into an ending', () => {
    expect(tradeIntoEndgame('3rk3/8/8/3r4/8/8/3R4/4K3 w - - 0 1', 'd2d5', 'd8d5')).toBe(true)
  })
  it('needs a recapture on the same square', () => {
    expect(tradeIntoEndgame('3rk3/8/8/3r4/8/8/3R4/4K3 w - - 0 1', 'd2d5', 'e8e7')).toBe(false)
  })
})

describe('discoveredAfter', () => {
  it('names a discovered check: the knight steps off the bishop\u2019s diagonal', () => {
    // bishop b2 looks down the long diagonal at the king on h8, knight e5 in the way; Nc4 opens it
    expect(discoveredAfter('7k/p7/8/4N3/8/8/1B4K1/8 w - - 0 1', 'e5c4')).toEqual({
      sniper: { piece: 'b', square: 'b2' },
      target: { piece: 'k', square: 'h8' },
    })
  })

  it('names a discovery on a heavy piece: the rook behind the knight hits the queen', () => {
    expect(discoveredAfter('4q1k1/8/8/8/4N3/8/8/4R1K1 w - - 0 1', 'e4g5')).toEqual({
      sniper: { piece: 'r', square: 'e1' },
      target: { piece: 'q', square: 'e8' },
    })
  })

  it('is null when the blocker never moves', () => {
    // the knight moves along the diagonal instead of off it — e5f7 stays off the line but... check geometry
    expect(discoveredAfter('4q1k1/8/8/8/4N3/8/8/4R1K1 w - - 0 1', 'e1e5')).toBeNull()
  })

  it('is null when a second piece also blocks the line', () => {
    // a white pawn on e3 also blocks the rook — moving the knight opens nothing
    expect(discoveredAfter('4q1k1/8/8/8/4N3/4P3/8/4R1K1 w - - 0 1', 'e4g5')).toBeNull()
  })

  it('is null when the moved piece lands on the same line and keeps it closed', () => {
    // bishop e3 steps up the same diagonal to g5 — the line to the queen on h6 stays shut
    expect(discoveredAfter('7k/8/p7/7q/8/4B3/8/2B3K1 w - - 0 1', 'e3g5')).toBeNull()
  })
})
