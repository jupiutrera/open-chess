import { VARIANTS, type Variant } from './catalog'
import { parsePosition } from './fen'
import { pgnHeader } from '../../chess/pgn'
import type { Rules } from './rules'

/**
 * Variants other sites and tools export that are not standard chess and that the app does not have. Only
 * these are refused by name: tools tag standard games in many ways ("Standard chess", "Classical"…), so any
 * other name the catalog does not know is left to chess.js, as before.
 */
const FOREIGN = new Set([
  'crazyhouse',
  'bughouse',
  'giveaway',
  'suicide',
  'losers',
  'duck',
  'duckchess',
  'fogofwar',
  'seirawan',
  'schess',
  'xiangqi',
  'shogi',
  'janggi',
  'makruk',
  'shatranj',
])

/** "Three-check", "3check" and "threecheck" are one name. */
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/**
 * What a PGN's Variant header names: a variant of the catalog (by its id or by the name Fairy-Stockfish
 * gives it, which is what our own PGNs carry), one the app does not have, or standard chess (also without
 * the header). A variant game read as standard chess would be reviewed with the wrong rules.
 */
export function pgnVariant(pgn: string): Variant | 'standard' | 'unknown' {
  const header = pgnHeader(pgn, 'Variant')
  if (!header) return 'standard'
  const name = plain(header)
  return VARIANTS.find((v) => plain(v.id) === name || plain(v.engine) === name) ?? (FOREIGN.has(name) ? 'unknown' : 'standard')
}

/** A start position on the variant's own board: the rules library is not handed one it could choke on. */
function fitsBoard(fen: string, variant: Variant): boolean {
  const [board, turn] = fen.trim().split(/\s+/)
  const { width, height } = parsePosition(variant.fen)
  const rows = board.split('/')
  const squares = (row: string) => (row.match(/\d+|[a-zA-Z]/g) ?? []).reduce((n, token) => n + (/\d/.test(token) ? Number(token) : 1), 0)
  return (turn === 'w' || turn === 'b') && rows.length === height && rows.every((row) => /^[a-zA-Z\d]+$/.test(row) && squares(row) === width)
}

const RESULT = /^(1-0|0-1|1\/2-1\/2|\*)$/

/** The SAN moves of a PGN's main line: headers, comments, variations, NAGs, move numbers and the result left out. */
export function pgnMainLine(pgn: string): string[] {
  const body = pgn.replace(/\r\n?/g, '\n').replace(/^\[\w+ "(?:[^"\\]|\\.)*"\]\s*$/gm, ' ')
  let text = ''
  let depth = 0
  let comment = false
  let toLineEnd = false
  for (const ch of body) {
    if (toLineEnd) toLineEnd = ch !== '\n'
    else if (comment) comment = ch !== '}'
    else if (ch === '{') comment = true
    else if (ch === ';') toLineEnd = true
    else if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    else if (depth === 0) text += ch
    // a move is never glued to what follows a comment or a variation
    if (ch === '}' || ch === ')' || ch === '\n') text += ' '
  }
  return text
    .split(/\s+/)
    .map((token) => token.replace(/^\d+\.+/, ''))
    .filter((token) => token && !token.startsWith('$') && !RESULT.test(token))
}

/** A SAN without what writers add or leave out at will: check and mate signs, annotations. */
const bare = (san: string) => san.replace(/[+#!?]+$/, '')

export interface VariantPgn {
  startFen: string
  /** UCI, as the stored game keeps them */
  moves: string[]
  /** as the rules write them */
  sans: string[]
}

/**
 * Reads a variant game's PGN with the variant's own rules. Null when it cannot be played through: a start
 * position the rules refuse, or a move that is not legal where it is written.
 */
export function readVariantPgn(pgn: string, variant: Variant, rules: Rules): VariantPgn | null {
  const fen = pgnHeader(pgn, 'FEN')
  if (fen && !fitsBoard(fen, variant)) return null
  let game
  try {
    game = fen ? rules.gameAt(variant, fen) : rules.newGame(variant)
  } catch {
    return null
  }
  try {
    for (const token of pgnMainLine(pgn)) {
      const want = bare(token)
      const legal = game.legalMoves()
      // written as the rules write it, or as squares
      const move = legal.find((m) => bare(game.san(m.uci)) === want) ?? legal.find((m) => m.uci === token)
      if (!move || !game.push(move.uci)) return null
    }
    return { startFen: game.startFen, moves: [...game.moves], sans: [...game.sans] }
  } catch {
    return null
  } finally {
    game.dispose()
  }
}
