/**
 * The PGN of a variant game, written by hand: chess.js only knows standard chess. The moves are
 * Fairy-Stockfish's SAN and the start position goes in the FEN header, as other variant tools read them.
 */

/** "1. b3 a3 2. c3 *" from the SAN moves, numbered from the start position's move number and side. */
export function variantMovetext(sans: readonly string[], startFen: string, result: string): string {
  const fields = startFen.trim().split(/\s+/)
  const blackFirst = fields[1] === 'b'
  // the move number is the last field (three-check puts its counter before it)
  let n = Number(fields[fields.length - 1]) || 1
  const out: string[] = []
  sans.forEach((san, i) => {
    const white = blackFirst ? i % 2 === 1 : i % 2 === 0
    if (white) out.push(`${n}. ${san}`)
    else {
      if (i === 0) out.push(`${n}... ${san}`)
      else out.push(san)
      n++
    }
  })
  out.push(result)
  return out.join(' ')
}

const escape = (v: string) => v.replace(/\\/g, '\\\\').replace(/"/g, '\\"')

/** The whole PGN: headers in the given order, a blank line, the movetext. */
export function variantPgn(headers: [string, string][], sans: readonly string[], startFen: string, result: string): string {
  const head = headers.map(([k, v]) => `[${k} "${escape(v)}"]`).join('\n')
  return `${head}\n\n${variantMovetext(sans, startFen, result)}\n`
}

/** A header of a PGN, if it has it: e.g. the Termination of a saved variant game. */
export function pgnHeader(pgn: string, name: string): string | undefined {
  const m = new RegExp(`^\\[${name} "((?:[^"\\\\]|\\\\.)*)"\\]`, 'm').exec(pgn)
  return m ? m[1].replace(/\\(.)/g, '$1') : undefined
}
