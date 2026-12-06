import { Chess } from 'chess.js'
import { addLine } from './repertoire'

/**
 * PGN import of repertoire lines: every game in the paste becomes one line (its mainline;
 * variations are study material, not lines to drill). chess.js parses comments and NAGs away;
 * games are split on their tag sections so a lichess study or a Chessable export paste works.
 */

/** Splits a multi-game PGN text into single-game chunks; headerless text is one chunk. */
export function splitPgnGames(text: string): string[] {
  const chunks: string[] = []
  let current: string[] = []
  for (const raw of text.split('\n')) {
    if (/^\s*\[Event\s/.test(raw) && current.length) {
      chunks.push(current.join('\n'))
      current = []
    }
    current.push(raw)
  }
  if (current.some((l) => l.trim())) chunks.push(current.join('\n'))
  return chunks
}

/** The mainline SANs of one parseable game, null when nothing legal parses. */
export function mainlineOf(pgn: string): string[] | null {
  const chess = new Chess()
  try {
    chess.loadPgn(pgn, { strict: false })
  } catch {
    return null
  }
  const moves = chess.history()
  return moves.length ? moves : null
}

export interface PgnImportResult {
  games: number
  linesAdded: number
  cardsNew: number
  skipped: number
}

/** Imports every game in the text as a line for `color`; returns what happened for the toast. */
export async function importPgn(text: string, color: 'w' | 'b'): Promise<PgnImportResult> {
  const chunks = splitPgnGames(text)
  let linesAdded = 0
  let cardsNew = 0
  let skipped = 0
  for (const chunk of chunks) {
    const moves = mainlineOf(chunk)
    if (!moves || moves.length < 2) {
      skipped++
      continue
    }
    cardsNew += await addLine(moves, color)
    linesAdded++
  }
  return { games: chunks.length, linesAdded, cardsNew, skipped }
}
