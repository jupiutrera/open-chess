import { Chess } from 'chess.js'

export interface EngineerState {
  /** Knight on f6 guards h7. */
  knightGuard: boolean
  /** Rook moved from f8 to h8 guards h7 behind the pawn. */
  rookGuard: boolean
  /** The h7 cover pawn the sacrifice strips away. */
  targetPawn: boolean
}

/** Greek Gift skeleton: Bd3 aims at h7, the e5 pawn attacks the f6 knight, king castled on g8. */
export const ENGINEER_BASE_FEN = 'r2q1rk1/pp1b1ppp/2n1pn2/4P3/8/2NB1N2/PPP2PPP/R1BQ1RK1 w - - 0 1'

export const ENGINEER_CANDIDATE = 'd3h7'

export type EngineerVerdictKind = 'brilliant' | 'great' | 'blunder' | 'noTarget'

export interface EngineerVerdict {
  kind: EngineerVerdictKind
  /** Defenders of h7 besides the king (the king always recaptures; guards decide soundness). */
  guards: number
}

export function engineerFen(state: EngineerState): string {
  const chess = new Chess(ENGINEER_BASE_FEN)
  if (!state.knightGuard) chess.remove('f6')
  if (state.rookGuard) {
    chess.remove('f8')
    chess.put({ type: 'r', color: 'b' }, 'h8')
  }
  if (!state.targetPawn) chess.remove('h7')
  return chess.fen()
}

/**
 * The recipe, as the review classifier would apply it: the sacrifice must be real
 * (a pawn on h7 to capture), sound (fewer than two guards — with two, …Rxh7 refutes it),
 * and made from a not-already-winning position (one guard holds the balance, so the
 * move is best — great — but not yet brilliant).
 */
export function engineerVerdict(state: EngineerState): EngineerVerdict {
  const guards = (state.knightGuard ? 1 : 0) + (state.rookGuard ? 1 : 0)
  if (!state.targetPawn) return { kind: 'noTarget', guards }
  if (guards >= 2) return { kind: 'blunder', guards }
  if (guards === 1) return { kind: 'great', guards }
  return { kind: 'brilliant', guards }
}
