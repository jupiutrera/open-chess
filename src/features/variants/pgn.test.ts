import { describe, expect, it } from 'vitest'
import { pgnHeader, pgnHeaders, variantMovetext, variantPgn } from './pgn'
import { variantGameUrl } from './links'

describe('variantMovetext', () => {
  it('numbers the moves from the start position', () => {
    expect(variantMovetext(['b3', 'a3', 'c3'], 'rnbqk/ppppp/5/PPPPP/RNBQK w - - 0 1', '*')).toBe('1. b3 a3 2. c3 *')
    expect(variantMovetext([], 'rnbqk/ppppp/5/PPPPP/RNBQK w - - 0 1', '1-0')).toBe('1-0')
  })

  it('reads the move number past the three-check counter, and Black to move first', () => {
    expect(variantMovetext(['e4', 'e5'], 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 3+3 0 7', '1/2-1/2')).toBe('7. e4 e5 1/2-1/2')
    expect(variantMovetext(['e5', 'Nf3'], '8/8/8/8/8/8/8/8 b - - 0 4', '0-1')).toBe('4... e5 5. Nf3 0-1')
  })

  it('writes the notes after their moves, and numbers the move after one again', () => {
    const start = 'rnbqk/ppppp/5/PPPPP/RNBQK w - - 0 1'
    expect(variantMovetext(['b3', 'a3', 'c3'], start, '*', ['[%eval 0.2]', undefined, '?? Blunder. {d3}!'])).toBe(
      '1. b3 {[%eval 0.2]} 1... a3 2. c3 {?? Blunder. d3!} *',
    )
    // a note that is only braces is no note: the next move is not numbered again
    expect(variantMovetext(['b3', 'a3'], start, '*', ['{}'])).toBe('1. b3 a3 *')
  })
})

describe('variantPgn', () => {
  it('writes the headers and reads them back', () => {
    const pgn = variantPgn(
      [
        ['White', 'You'],
        ['Black', 'Lola "the bot"'],
        ['Termination', 'resign'],
      ],
      ['b3'],
      'rnbqk/ppppp/5/PPPPP/RNBQK w - - 0 1',
      '0-1',
    )
    expect(pgn).toBe('[White "You"]\n[Black "Lola \\"the bot\\""]\n[Termination "resign"]\n\n1. b3 0-1\n')
    expect(pgnHeader(pgn, 'Termination')).toBe('resign')
    expect(pgnHeader(pgn, 'Black')).toBe('Lola "the bot"')
    expect(pgnHeader(pgn, 'FEN')).toBeUndefined()
    expect(pgnHeaders(pgn)).toEqual([
      ['White', 'You'],
      ['Black', 'Lola "the bot"'],
      ['Termination', 'resign'],
    ])
  })
})

describe('variant links', () => {
  it('names the seats and the clock', () => {
    expect(variantGameUrl('gardner', { bot: 'lola', color: 'w', tc: 'none' })).toBe('/variants/gardner/play?bot=lola&color=w&tc=none')
    expect(variantGameUrl('gardner', { tc: '5+0', twoPlayers: true, autoFlip: true, resume: true })).toBe('/variants/gardner/play?vs=human&tc=5%2B0&flip=1&resume=1')
  })
})
