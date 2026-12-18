/**
 * The review of a variant game: Fairy-Stockfish and the variant's rules behind the same analysis,
 * grading and screen as a standard game (src/features/review). The in-game helps run this same
 * search, so a move gets the same label during the game and after it.
 */
import type { GameEnd } from '../../chess/types'
import { fenTurn, isUciMove, parseUci } from '../../chess/util'
import type { GameRow } from '../../db/db'
import type { Score } from '../../engine/engine'
import type { Analyst, ParsedGame } from '../review/analyze'
import type { GradeRules, PositionEval } from '../review/classify'
import { PV_KEEP, REVIEW_MOVETIME, getCachedEval, putCachedEval } from '../review/positionEval'
import type { ReviewRules } from '../review/rules'
import type { ReviewSource } from '../review/source'
import type { Strength, Variant } from './catalog'
import { FairyEngine } from './fairyEngine'
import { pgnHeaders } from '../../chess/pgn'
import type { Rules, VariantGame } from './rules'

/** Two lines: the second is what tells a "great" move apart. */
const MULTIPV = 2
/** How deep a retried move is looked at: enough to tell a good move from the one played. */
const RETRY_DEPTH = 12

/** The score of the position a game ended in, from White's side, as the review scores a mate or a draw. */
export function endScore(end: GameEnd): Score {
  if (end.result === '1-0') return { mate: 0, cp: 1 }
  if (end.result === '0-1') return { mate: 0, cp: -1 }
  return { cp: 0 }
}

/** The variant's rules as the move grading asks for them; no variant has an opening book or "brilliant" sacrifices. */
export function variantGradeRules(rules: Rules, variant: Variant): GradeRules {
  return {
    legalCount: (fen) => rules.inspect(variant, fen).legalCount,
    san: (fen, uci) => rules.inspect(variant, fen, uci).san,
    isSacrifice: () => false,
  }
}

/** The review's search at full strength: the depth is the target and the time cap keeps a slow phone moving, as in chess. */
const reviewStrength = (depth: number): Strength => ({ movetime: REVIEW_MOVETIME, depth, random: 0 })

/**
 * The evaluation of the position after `moves`, searched as the review searches it and kept for the
 * session. Null when the search was cancelled (a newer one took the engine).
 */
export async function variantEval(
  engine: FairyEngine,
  variant: Variant,
  startFen: string,
  moves: string[],
  fen: string,
  depth: number,
): Promise<PositionEval | null> {
  // Fairy-Stockfish needs the moves, not a bare position: repetitions and the variants' counters
  const history = { startFen, moves }
  const cached = getCachedEval(depth, fen, history, variant.engine)
  if (cached) return cached
  const r = await engine.search(variant, startFen, moves, reviewStrength(depth), fenTurn(fen), MULTIPV)
  if (!r) return null
  if (!r.lines[0]) throw new Error('search without lines')
  // short PVs are all the review keeps
  const lines = r.lines.map((l) => ({ ...l, pv: l.pv.slice(0, PV_KEEP) }))
  const pos = { fen, lines, score: lines[0].score }
  putCachedEval(depth, pos, history, variant.engine)
  return pos
}

/** A saved variant game as the review reads a game, and how the rules ended it (null when a player did: resignation, the clock). */
export interface VariantParsed extends ParsedGame {
  over: GameEnd | null
}

/** Replays the stored moves with the variant's rules; a move they don't take ends the game there. */
export function parseVariantGame(row: Pick<GameRow, 'pgn' | 'moves' | 'startFen'>, variant: Variant, rules: Rules): VariantParsed {
  const g = row.startFen ? rules.gameAt(variant, row.startFen) : rules.newGame(variant)
  try {
    const moves: ParsedGame['moves'] = []
    for (const uci of row.moves ?? []) {
      if (!isUciMove(uci) || !g.push(uci)) break
      const { from, to } = parseUci(uci)
      moves.push({ san: g.sans[g.sans.length - 1], uci, from, to })
    }
    return { startFen: g.startFen, fens: [...g.fens], moves, headers: Object.fromEntries(pgnHeaders(row.pgn)), over: g.end() }
  } finally {
    g.dispose()
  }
}

/** The variant's rules for what the review screen plays on its own: best moves, engine lines and retries. */
export function variantReviewRules(rules: Rules, variant: Variant): ReviewRules {
  // each look is a board of its own in WebAssembly memory, freed right after
  const at = <T>(fen: string, read: (g: VariantGame) => T): T => {
    const g = rules.gameAt(variant, fen)
    try {
      return read(g)
    } finally {
      g.dispose()
    }
  }
  return {
    play: (fen, uci) =>
      at(fen, (g) => {
        if (!isUciMove(uci) || !g.push(uci)) return null
        const { from, to } = parseUci(uci)
        return { fen: g.fen, san: g.sans[0], from, to }
      }),
    terminalScore: (fen) =>
      at(fen, (g) => {
        const end = g.end()
        return end ? endScore(end) : null
      }),
    isCheckmate: (fen) => at(fen, (g) => g.end()?.reason === 'checkmate'),
    grade: variantGradeRules(rules, variant),
  }
}

/** Fairy-Stockfish over a variant game, sharing its searches with the helps given during the game. */
export function variantAnalyst(engine: FairyEngine, variant: Variant, parsed: VariantParsed, depth: number, rules: Rules): Analyst {
  const ucis = parsed.moves.map((m) => m.uci)
  const last = parsed.fens.length - 1
  return {
    grade: variantGradeRules(rules, variant),
    evaluate: async (i) => {
      const fen = parsed.fens[i]
      // where the rules ended the game there is nothing to search: the result is the score
      if (parsed.over && i === last) return { fen, lines: [], score: endScore(parsed.over) }
      return variantEval(engine, variant, parsed.startFen, ucis.slice(0, i), fen, depth)
    },
  }
}

/** A saved variant game as the review screen takes any game: its moves, its rules and an engine of its own. */
export function variantSource(row: Pick<GameRow, 'pgn' | 'moves' | 'startFen'>, variant: Variant, rules: Rules): ReviewSource {
  const parsed = parseVariantGame(row, variant, rules)
  const ucis = parsed.moves.map((m) => m.uci)
  // started by the first search: a game already reviewed may never need it
  let engine: FairyEngine | null = null
  return {
    parsed,
    rules: variantReviewRules(rules, variant),
    variant: { variant, rules },
    analyst: async (depth) => variantAnalyst((engine ??= new FairyEngine()), variant, parsed, depth, rules),
    retryScore: async (ply, uci, fenAfter) => {
      const moves = [...ucis.slice(0, ply - 1), uci]
      // the game so far decides a draw by repetition or by move count, which a bare position can't tell
      const g = rules.gameAt(variant, parsed.startFen)
      try {
        const end = moves.every((m) => g.push(m)) ? g.end() : null
        if (end) return endScore(end)
      } finally {
        g.dispose()
      }
      const r = await (engine ??= new FairyEngine()).search(variant, parsed.startFen, moves, reviewStrength(RETRY_DEPTH), fenTurn(fenAfter))
      const score = r?.lines[0]?.score ?? r?.score
      if (!score) throw new Error('search interrupted')
      return score
    },
    // a single-threaded engine is only stopped by ending its worker; the next search starts another
    stop: () => engine?.cancel(),
    dispose: () => {
      engine?.destroy()
      engine = null
    },
  }
}
