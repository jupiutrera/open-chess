import type { DrawShape } from '@lichess-org/chessground/draw'
import type { Key } from '@lichess-org/chessground/types'
import { parseUci } from '../chess/util'

/** An arrow on the board for a move in UCI, in one of chessground's brushes. */
export function uciArrow(uci: string, brush: string): DrawShape {
  const { from, to } = parseUci(uci)
  return { orig: from as Key, dest: to as Key, brush }
}
