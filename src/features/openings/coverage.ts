import type { DrillTree } from './drill'

/**
 * Repertoire coverage: at every position where the opponent is to move inside the tree, how much
 * of what humans actually play does the repertoire answer? A gap is a heavily-played reply the
 * user has no line for — the holes an opponent will find before the drill ever shows them.
 */
export interface CoverageGap {
  /** EPD of the opponent-to-move position */
  epd: string
  /** the uncovered reply humans play most, UCI */
  uci: string
  san: string
  /** share of master games playing it here, 0..1 */
  share: number
}

export interface Coverage {
  /** 0..1: frequency-weighted share of human replies the repertoire answers */
  share: number
  gaps: CoverageGap[]
  /** positions with frequency data found; coverage is only measured over these */
  measured: number
  total: number
}

/**
 * Measures coverage of a tree against book frequencies (uci -> games per position). Positions
 * without frequency data are skipped — no data is not a gap. Gaps are the three most-played
 * uncovered replies anywhere in the tree.
 */
export function measureCoverage(tree: DrillTree, freq: (epd: string) => Record<string, number> | null): Coverage {
  let coveredGames = 0
  let totalGames = 0
  let measured = 0
  const gaps: CoverageGap[] = []
  for (const [epdKey, choices] of tree.oppMoves) {
    const book = freq(epdKey)
    if (!book) continue
    measured++
    const total = Object.values(book).reduce((s, n) => s + n, 0)
    if (!total) continue
    for (const [uci, games] of Object.entries(book)) {
      totalGames += games
      if (choices.has(uci)) coveredGames += games
      else gaps.push({ epd: epdKey, uci, san: '', share: games / total })
    }
  }
  gaps.sort((a, b) => b.share - a.share)
  return { share: totalGames ? coveredGames / totalGames : 1, gaps: gaps.slice(0, 8), measured, total: tree.oppMoves.size }
}
