import { Chess } from 'chess.js'
import type { Engine } from '../../engine/engine'
import { playUci } from '../../chess/util'
import { terminalScore, winPercent } from '../review/classify'
import type { Score } from '../../engine/engine'
import { explainMove, type Explanation } from '../review/explain'

/**
 * Why an endgame try failed, move-level: the user's last moves are re-scored at full strength and
 * the biggest win% drop is explained with the review's tactical/positional detectors. Endgame
 * failure is usually decided in the final sequence — a hung piece, a mate allowed, the winning
 * move missed — so the last two moves cover the common cases; when the biggest drop is small the
 * failure was cumulative and the honest answer is silence (the technique steps carry it).
 */

/** below this win% drop there is no single move to blame */
const MIN_DROP = 12
/** how many of the try's final user moves are reconsidered */
const MOVES_BACK = 2
/** full-strength but quick: the feedback lands while the user still looks at the board */
const SEARCH_MOVETIME = 200

export interface FailureWhy {
  explanation: Explanation
  /** what the engine would have played, in SAN */
  bestSan: string | null
  drop: number
}

export interface TryMove {
  fenBefore: string
  uci: string
  san: string
}

async function probe(
  engine: Engine,
  fen: string,
  signal: () => boolean,
): Promise<{ score: Score; pv: string[] } | null> {
  const terminal = terminalScore(fen)
  if (terminal) return { score: terminal, pv: [] }
  const r = await engine.search(fen, { movetime: SEARCH_MOVETIME, multipv: 1 })
  if (!signal()) return null
  const line = r.lines[0]
  return line ? { score: line.score, pv: line.pv } : null
}

/** The biggest-drop explanation among the try's last user moves, or null when nothing concrete is to blame. */
export async function analyzeEndgameFailure(
  engine: Engine,
  moves: TryMove[],
  userColor: 'w' | 'b',
  signal: () => boolean = () => true,
): Promise<FailureWhy | null> {
  let best: FailureWhy | null = null
  for (const m of moves.slice(-MOVES_BACK)) {
    const beforeProbe = await probe(engine, m.fenBefore, signal)
    if (!signal()) return null
    if (!beforeProbe) continue
    const before = beforeProbe.score
    const c = new Chess(m.fenBefore)
    if (!playUci(c, m.uci)) continue
    const fenAfter = c.fen()
    const afterProbe = await probe(engine, fenAfter, signal)
    if (!signal()) return null
    if (!afterProbe) continue
    const after = afterProbe.score
    const pov = (s: Score) => {
      const w = winPercent(s)
      return userColor === 'w' ? w : 100 - w
    }
    const drop = pov(before) - pov(after)
    if (drop < MIN_DROP || (best && drop <= best.drop)) continue
    const bestUci = beforeProbe.pv[0] ?? null
    let bestSan: string | null = null
    if (bestUci) {
      const bc = new Chess(m.fenBefore)
      bestSan = playUci(bc, bestUci)?.san ?? null
    }
    const explanation = explainMove(
      { ply: 0, san: m.san, uci: m.uci, color: userColor, quality: 'blunder', loss: drop, accuracy: 0, bestUci, bestSan, scoreAfter: after },
      m.fenBefore,
      before,
      afterProbe.pv.length ? afterProbe.pv : undefined,
    )
    if (!explanation) continue
    best = { explanation, bestSan, drop }
  }
  return best
}
