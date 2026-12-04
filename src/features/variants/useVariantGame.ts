import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { Side } from '../../chess/types'
import { useRulesGame, type GameState } from '../../chess/useGame'
import { parsePosition, type VariantMove } from './fen'
import type { Variant } from './catalog'
import type { Rules, VariantGame } from './rules'

/** What a variant screen reads on top of the shared game state, all of the live position. */
interface VariantExtra {
  legal: VariantMove[]
  /** royal pieces in check */
  checked: string[]
}

const readExtra = (g: VariantGame): VariantExtra => ({ legal: g.legalMoves(), checked: g.checked() })

/**
 * A variant game on the shared useRulesGame (VariantGame is its rules adapter), so playing, undoing,
 * replaying and browsing work as in chess. The game lives in WebAssembly memory (one per screen,
 * freed when it goes); `initial` moves are replayed when it is created, e.g. a resumed or a saved game.
 */
export function useVariantGame(rules: Rules, variant: Variant, initial?: readonly string[]) {
  const core = useRulesGame<VariantGame, VariantExtra>({ extra: readExtra })
  const { load, live, replay } = core
  const first = useRef(initial)

  useEffect(() => {
    const g = rules.newGame(variant)
    load(g, first.current)
    return () => {
      // the moves stay readable after this (they are plain arrays): the last autosave reads them as the screen goes
      g.dispose()
    }
  }, [rules, variant, load])

  const position = useMemo(() => (core.fen ? parsePosition(core.fen) : null), [core.fen])

  /** The side that made the move at index `i` (every variant here alternates from the start position's side). */
  const { startFen } = core
  const colorAt = useCallback(
    (i: number): Side => {
      const startTurn = startFen ? parsePosition(startFen).turn : 'w'
      return (i % 2 === 0) === (startTurn === 'w') ? 'w' : 'b'
    },
    [startFen],
  )

  const state = {
    /** false until the rules have made the game */
    ready: core.ready,
    startFen,
    moves: core.uciMoves,
    sans: core.sans,
    fens: core.fens,
    liveFen: core.liveFen,
    turn: core.turn,
    legal: core.extra?.legal ?? NO_MOVES,
    checked: core.extra?.checked ?? NONE,
    over: core.over,
    ply: core.ply,
    atLive: core.atLive,
    /** the position viewed */
    position,
    lastMove: core.lastMove,
    slide: core.slide,
    push: core.push,
    undo: core.undo,
    /** back to the start position, then `moves` played again */
    reset: replay,
    goto: core.goto,
    colorAt,
    /** the live game itself, for handlers that must read it after an await */
    current: () => live.current,
  }
  return state satisfies GameState & Record<string, unknown>
}

const NONE: string[] = []
const NO_MOVES: VariantMove[] = []
