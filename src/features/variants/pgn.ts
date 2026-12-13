/**
 * The PGN of a variant game, written by hand: chess.js only knows standard chess. The moves are
 * Fairy-Stockfish's SAN and the start position goes in the FEN header, as other variant tools read them.
 */

/**
 * "1. b3 a3 2. c3 *" from the SAN moves, numbered from the start position's move number and side.
 * `comments` go in braces after their move (the review's notes); the move after one repeats its number,
 * as PGN writers do.
 */
export function variantMovetext(sans: readonly string[], startFen: string, result: string, comments?: readonly (string | undefined)[]): string {
  const fields = startFen.trim().split(/\s+/)
  const blackFirst = fields[1] === 'b'
  // the move number is the last field (three-check puts its counter before it)
  let n = Number(fields[fields.length - 1]) || 1
  // a brace would end the comment early; a note with nothing else in it is no note
  const notes = comments?.map((c) => c?.replace(/[{}]/g, '').trim() || undefined)
  const out: string[] = []
  sans.forEach((san, i) => {
    const white = blackFirst ? i % 2 === 1 : i % 2 === 0
    if (white) out.push(`${n}. ${san}`)
    else {
      if (i === 0 || notes?.[i - 1]) out.push(`${n}... ${san}`)
      else out.push(san)
      n++
    }
    if (notes?.[i]) out.push(`{${notes[i]}}`)
  })
  out.push(result)
  return out.join(' ')
}

const escape = (v: string) => v.replace(/\\/g, '\\\\').replace(/"/g, '\\"')

/** The whole PGN: headers in the given order, a blank line, the movetext. */
export function variantPgn(
  headers: [string, string][],
  sans: readonly string[],
  startFen: string,
  result: string,
  comments?: readonly (string | undefined)[],
): string {
  const head = headers.map(([k, v]) => `[${k} "${escape(v)}"]`).join('\n')
  return `${head}\n\n${variantMovetext(sans, startFen, result, comments)}\n`
}

/** A header of a PGN, if it has it: e.g. the Termination of a saved variant game. */
export function pgnHeader(pgn: string, name: string): string | undefined {
  const m = new RegExp(`^\\[${name} "((?:[^"\\\\]|\\\\.)*)"\\]`, 'm').exec(pgn)
  return m ? m[1].replace(/\\(.)/g, '$1') : undefined
}

/** Every header of a PGN in the order it was written, as `variantPgn` takes them. */
export function pgnHeaders(pgn: string): [string, string][] {
  const out: [string, string][] = []
  for (const m of pgn.matchAll(/^\[(\w+) "((?:[^"\\]|\\.)*)"\]/gm)) out.push([m[1], m[2].replace(/\\(.)/g, '$1')])
  return out
}
