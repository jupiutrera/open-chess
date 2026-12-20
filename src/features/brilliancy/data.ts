import { Chess } from 'chess.js'

export type JudgeVerdict = 'brilliant' | 'great' | 'blunder'

export interface JudgeCase {
  id: string
  fen: string
  candidate: string
  candidateSan: string
  verdict: JudgeVerdict
  line: string[]
}

export interface FindPuzzle {
  id: string
  fen: string
  solution: string
  bodyKey: 'gift' | 'fork'
  line: string[]
}

/** The Greek Gift position: Bd3 ready to take on h7, Black's king cover still intact. */
export const GIFT_FEN = 'r2q1rk1/pp1b1ppp/2n1p3/4P3/8/2NB1N2/PPP2PPP/R1BQ1RK1 w - - 0 1'
/** The same sacrifice with two guards on h7 (Nf6 and Rh8): the gift is refused by force. */
export const GUARDED_FEN = 'r2q2kr/pp1b1ppp/2n1pn2/4P3/8/2NB1N2/PPP2PPP/R1BQ1RK1 w - - 0 1'
/** The same sacrifice, but White is already completely winning (Black's queen is gone). */
export const WINNING_FEN = 'r4rk1/pp1b1ppp/2n1p3/4P3/8/2NB1N2/PPP2PPP/R1BQ1RK1 w - - 0 1'
/** After 1. Bxh7+ Kxh7: the king is on h7 and Ng5+ decides which flight squares remain. */
export const GIFT_FOLLOWUP_FEN = 'r2q1r2/pp1b1ppk/2n1p3/4P3/8/2N2N2/PPP2PPP/R1BQ1RK1 w - - 0 2'
/** Knight sacrifice on f7: Kxf7 walks into Qf3+, declining (…Ke8) also loses. */
export const FORK_FEN = '4k3/5p1p/8/4N3/8/8/8/3QK2R w - - 0 1'

const GIFT_LINE = [
  'd3h7', 'g8h7', 'f3g5', 'h7g8', 'd1h5', 'f8e8', 'h5f7', 'g8h8',
  'f7h5', 'h8g8', 'h5h7', 'g8f8', 'h7h8', 'f8e7', 'h8g7',
]

export const JUDGE_CASES: JudgeCase[] = [
  { id: 'gift', fen: GIFT_FEN, candidate: 'd3h7', candidateSan: 'Bxh7+', verdict: 'brilliant', line: GIFT_LINE },
  { id: 'guarded', fen: GUARDED_FEN, candidate: 'd3h7', candidateSan: 'Bxh7+', verdict: 'blunder', line: ['d3h7', 'h8h7', 'f3g5', 'g8h8', 'g5h7', 'h8h7'] },
  { id: 'winning', fen: WINNING_FEN, candidate: 'd3h7', candidateSan: 'Bxh7+', verdict: 'great', line: GIFT_LINE.slice(0, 5) },
]

export const FIND_PUZZLES: FindPuzzle[] = [
  { id: 'gift-followup', fen: GIFT_FOLLOWUP_FEN, solution: 'f3g5', bodyKey: 'gift', line: GIFT_LINE.slice(2, 7) },
  { id: 'fork', fen: FORK_FEN, solution: 'e5f7', bodyKey: 'fork', line: ['e5f7', 'e8f7', 'd1f3', 'f7e6'] },
]

export function applyUci(chess: Chess, uci: string) {
  return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
}

export function lineSans(fen: string, ucis: string[]): string[] {
  const chess = new Chess(fen)
  return ucis.map((uci) => applyUci(chess, uci).san)
}

/** The FEN after each ply of the line, for stepping through it on the board. */
export function lineFens(fen: string, ucis: string[]): string[] {
  const chess = new Chess(fen)
  return ucis.map((uci) => {
    applyUci(chess, uci)
    return chess.fen()
  })
}

/** SAN text with move numbers, e.g. "1. Bxh7+ Kxh7 2. Ng5+". */
export function formatLine(fen: string, ucis: string[]): string {
  const parts = fen.split(' ')
  let moveNo = Number(parts[5] ?? 1)
  let white = parts[1] !== 'b'
  return lineSans(fen, ucis)
    .map((san) => {
      if (white) {
        white = false
        return `${moveNo}. ${san}`
      }
      white = true
      return `${moveNo}… ${san}`
    })
    .join(' ')
}
