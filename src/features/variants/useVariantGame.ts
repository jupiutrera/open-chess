import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { play, sanSound } from '../../chess/sounds'
import type { Side } from '../../chess/types'
import { isUciMove, parseUci } from '../../chess/util'
import type { Variant } from './catalog'
import { parsePosition, type VariantMove } from './fen'
import type { Rules, VariantEnd, VariantGame } from './rules'

/** What the screen reads of the live game; replaced on every change, so React follows the mutable game. */
interface Snapshot {
  startFen: string
  moves: string[]
  sans: string[]
  fens: string[]
  /** side to move in the live position */
  turn: Side
  /** legal moves in the live position */
  legal: VariantMove[]
  /** royal pieces in check in the live position */
  checked: string[]
  /** how the game ended by its rules, or null */
  over: VariantEnd | null
}

const read = (g: VariantGame): Snapshot => ({
  startFen: g.startFen,
  moves: [...g.moves],
  sans: [...g.sans],
  fens: [...g.fens],
  turn: g.turn,
  legal: g.legalMoves(),
  checked: g.checked(),
  over: g.end(),
})

/**
 * A variant game with the shape of useGame: the moves, the ply being viewed, playing, undoing and
 * replaying. The game lives in WebAssembly memory (one per screen, freed when it goes); `initial`
 * moves are replayed when it is created, e.g. a resumed or a saved game.
 */
export function useVariantGame(rules: Rules, variant: Variant, initial?: readonly string[]) {
  const live = useRef<VariantGame | null>(null)
  const [snap, setSnap] = useState<Snapshot | null>(null)
  const [ply, setPly] = useState(0)
  // the ply reached by stepping one move forward: only then does the board slide the piece in
  const [stepped, setStepped] = useState<number | null>(null)
  const first = useRef(initial)

  useEffect(() => {
    const g = rules.newGame(variant)
    // a stored move that is no longer legal ends the replay there
    for (const uci of first.current ?? []) if (!g.push(uci)) break
    live.current = g
    setSnap(read(g))
    setPly(g.moves.length)
    setStepped(null)
    return () => {
      // the moves stay readable after this (they are plain arrays): the last autosave reads them as the screen goes
      g.dispose()
    }
  }, [rules, variant])

  const sync = useCallback((g: VariantGame, slide: boolean) => {
    setSnap(read(g))
    setPly(g.moves.length)
    setStepped(slide ? g.moves.length : null)
  }, [])

  /** Plays a legal UCI move in the live position; false when it isn't one. */
  const push = useCallback(
    (uci: string) => {
      const g = live.current
      if (!g || !g.push(uci)) return false
      play(sanSound(g.sans[g.sans.length - 1]))
      sync(g, true)
      return true
    },
    [sync],
  )

  const undo = useCallback(
    (plies = 1) => {
      const g = live.current
      if (!g) return
      g.undo(plies)
      sync(g, false)
    },
    [sync],
  )

  /** Back to the start position, then `moves` played again. */
  const reset = useCallback(
    (moves: readonly string[] = []) => {
      const g = live.current
      if (!g) return
      g.undo(g.moves.length)
      for (const uci of moves) if (!g.push(uci)) break
      sync(g, false)
    },
    [sync],
  )

  const total = snap?.moves.length ?? 0
  const goto = useCallback(
    (p: number) => {
      const to = Math.max(0, Math.min(p, total))
      setStepped(to === ply + 1 ? to : null)
      setPly(to)
    },
    [total, ply],
  )

  const fen = snap ? snap.fens[Math.min(ply, snap.fens.length - 1)] : null
  const position = useMemo(() => (fen ? parsePosition(fen) : null), [fen])
  const lastUci = snap && ply > 0 ? snap.moves[ply - 1] : null
  const lastMove = useMemo<[string, string] | null>(() => {
    if (!lastUci || !isUciMove(lastUci)) return null
    const { from, to } = parseUci(lastUci)
    return [from, to]
  }, [lastUci])

  /** The side that made the move at index `i` (every variant here alternates from the start position's side). */
  const colorAt = useCallback(
    (i: number): Side => {
      const startTurn = snap ? parsePosition(snap.startFen).turn : 'w'
      return (i % 2 === 0) === (startTurn === 'w') ? 'w' : 'b'
    },
    [snap],
  )

  return {
    /** false until the rules have made the game */
    ready: !!snap,
    startFen: snap?.startFen ?? '',
    moves: snap?.moves ?? NONE,
    sans: snap?.sans ?? NONE,
    fens: snap?.fens ?? NONE,
    /** the live position: a new one is a new turn */
    liveFen: snap ? snap.fens[snap.fens.length - 1] : '',
    turn: snap?.turn ?? 'w',
    legal: snap?.legal ?? NO_MOVES,
    checked: snap?.checked ?? NONE,
    over: snap?.over ?? null,
    ply,
    atLive: !!snap && ply === snap.moves.length,
    /** the position viewed */
    position,
    lastMove,
    /** the viewed move has just been played or stepped to: its piece slides in */
    slide: stepped === ply,
    push,
    undo,
    reset,
    goto,
    colorAt,
    /** the live game itself, for handlers that must read it after an await */
    current: () => live.current,
  }
}

const NONE: string[] = []
const NO_MOVES: VariantMove[] = []
