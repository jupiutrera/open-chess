/** Reading a UCI engine's `info` lines: what Stockfish and Fairy-Stockfish report in the same words. */
import type { PvLine, Score, SearchOptions, SearchResult } from './engine'

export function parseInfo(line: string, whiteToMove: boolean): PvLine | null {
  const tok = line.split(' ')
  const get = (k: string) => {
    const i = tok.indexOf(k)
    return i >= 0 ? tok[i + 1] : undefined
  }
  const depth = Number(get('depth'))
  const multipv = Number(get('multipv') ?? 1)
  const scoreIdx = tok.indexOf('score')
  if (scoreIdx < 0 || !depth) return null
  // fail-high/low bounds are not real scores
  if (tok.includes('lowerbound') || tok.includes('upperbound')) return null
  const kind = tok[scoreIdx + 1]
  const val = Number(tok[scoreIdx + 2])
  const sign = whiteToMove ? 1 : -1
  const score: Score = kind === 'mate' ? { mate: val * sign } : { cp: val * sign }
  const pvIdx = tok.indexOf('pv')
  const pv = pvIdx >= 0 ? tok.slice(pvIdx + 1) : []
  return { multipv, depth, score, pv }
}

/**
 * Gathers the lines of one search as the engine prints them. `take` returns true on the line that ends the
 * search; `result` is what has been gathered so far, which is also what a search cut short answers with.
 */
export function lineCollector(whiteToMove: boolean, multipv: number, onInfo?: SearchOptions['onInfo']) {
  const lines = new Map<number, PvLine>()
  let depth = 0
  const sorted = () => [...lines.values()].sort((a, b) => a.multipv - b.multipv)
  return {
    take(l: string): boolean {
      if (l.startsWith('info') && l.includes(' pv ')) {
        const parsed = parseInfo(l, whiteToMove)
        if (!parsed) return false
        if (parsed.depth > depth && parsed.multipv === 1) depth = parsed.depth
        lines.set(parsed.multipv, parsed)
        // one update per depth: once its last line is in
        if (parsed.multipv === multipv || multipv === 1) onInfo?.(sorted(), depth)
        return false
      }
      return l.startsWith('bestmove')
    },
    /** The first move of the best line seen: what a search that never got to say `bestmove` would play. */
    topMove: (): string | null => lines.get(1)?.pv[0] ?? null,
    result: (bestmove: string | null): SearchResult => ({ bestmove, lines: sorted(), depth }),
  }
}

/** The move of a `bestmove` line, or null when the engine has none (mate, stalemate). */
export function bestmoveOf(line: string): string | null {
  const move = line.split(' ')[1]
  return move && move !== '(none)' ? move : null
}
