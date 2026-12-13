import { describe, expect, it } from 'vitest'
import { stockfishTakes } from './material'

// every case below was handed to the Stockfish build the app ships: `true` answered, `false` ended its worker
describe('stockfishTakes', () => {
  it('takes the start position and anything a game can reach', () => {
    expect(stockfishTakes('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toBe(true)
    expect(stockfishTakes('4k3/8/8/8/8/8/8/4K3 w - - 0 1')).toBe(true)
    // a pawn short, so the second queen is its promotion
    expect(stockfishTakes('4k3/8/8/8/8/8/PPPPPPP1/QQ2K3 w - - 0 1')).toBe(true)
    expect(stockfishTakes('4k3/8/8/8/8/8/PPPPPPP1/RRR1K3 w - - 0 1')).toBe(true)
    // two bishops on squares of one colour are still two bishops
    expect(stockfishTakes('4k3/8/8/8/8/8/PPPPPPPP/B1B1K3 w - - 0 1')).toBe(true)
  })

  it('refuses more than eight pawns a side', () => {
    expect(stockfishTakes('4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1')).toBe(false)
    expect(stockfishTakes('4k3/pppppppp/p7/8/8/8/8/4K3 w - - 0 1')).toBe(false)
  })

  it('refuses a piece no pawn is missing for', () => {
    expect(stockfishTakes('4k3/8/8/8/8/8/PPPPPPPP/QQ2K3 w - - 0 1')).toBe(false)
    expect(stockfishTakes('4k3/8/8/8/8/8/PPPPPPPP/NNN1K3 w - - 0 1')).toBe(false)
    expect(stockfishTakes('4k3/8/8/8/8/8/PPPPPPPP/BBB1K3 w - - 0 1')).toBe(false)
    expect(stockfishTakes('rrr1k3/pppppppp/8/8/8/8/8/4K3 w - - 0 1')).toBe(false)
    // nine queens need eight pawns gone
    expect(stockfishTakes('4k3/8/8/8/8/8/QQQQQQQQ/Q3K3 b - - 0 1')).toBe(true)
    expect(stockfishTakes('4k3/8/8/8/8/Q7/QQQQQQQQ/Q3K3 b - - 0 1')).toBe(false)
  })

  it('refuses a board filled with pawns', () => {
    const pawns = 'PPPPPPPP'
    expect(stockfishTakes(`8/${pawns}/${pawns}/${pawns}/${pawns}/${pawns}/${pawns}/K6k w - - 0 1`)).toBe(false)
  })

  it('reads only the board, whatever follows it', () => {
    expect(stockfishTakes('  4k3/8/8/8/8/P7/PPPPPPPP/4K3   b  ')).toBe(false)
    expect(stockfishTakes('4k3/8/8/8/8/8/PPPPPPPP/4K3')).toBe(true)
  })
})
