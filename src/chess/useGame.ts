import { useCallback, useMemo, useRef, useState, type RefObject } from 'react'
import { Chess, type Move } from 'chess.js'
import { START_FEN, gameResultText, isUciMove, parseUci } from './util'
import { play, playMoveSound, sanSound } from './sounds'
import type { GameEnd, Side } from './types'

/** The recorded move after `ply` when it is exactly from→to(+promotion), so a branch can just step forward. */
export function nextRecordedMove(history: Move[], ply: number, from: string, to: string, promotion?: string): Move | null {
  const next = history[ply]
  return next && next.from === from && next.to === to && next.promotion === promotion ? next : null
}

/**
 * The rules a game screen plays by: `ChessRules` (below) for chess, `VariantGame` (src/features/variants/rules.ts)
 * for the variants. Moves are UCI; the game mutates in place, so useRulesGame copies what React must follow.
 */
export interface GameRules<M = unknown> {
  readonly startFen: string
  /** the live position */
  readonly fen: string
  readonly turn: Side
  /** UCI moves played so far */
  readonly moves: readonly string[]
  readonly sans: readonly string[]
  /** positions after each ply; fens[0] is the start */
  readonly fens: readonly string[]
  /** plays a legal UCI move; false (and nothing changes) when it isn't one */
  push(uci: string): boolean
  undo(plies?: number): void
  /** how the game ended by its rules, or null */
  end(): GameEnd | null
  legalMoves(): readonly M[]
}

/** chess.js as GameRules. It keeps chess.js's verbose moves too, which the chess screens read. */
export class ChessRules implements GameRules<Move> {
  readonly startFen: string
  readonly history: Move[]
  readonly moves: string[]
  readonly sans: string[]
  readonly fens: string[]

  /** `startFen` keeps the position as it was asked for; chess.js may write it slightly differently */
  constructor(
    readonly chess: Chess = new Chess(),
    startFen?: string,
  ) {
    this.history = chess.history({ verbose: true })
    this.startFen = startFen ?? this.history[0]?.before ?? chess.fen()
    this.moves = this.history.map((m) => m.lan)
    this.sans = this.history.map((m) => m.san)
    this.fens = [this.startFen, ...this.history.map((m) => m.after)]
  }

  static from(fen: string = START_FEN) {
    return new ChessRules(new Chess(fen), fen)
  }

  get fen(): string {
    return this.fens[this.fens.length - 1]
  }

  get turn(): Side {
    return this.chess.turn()
  }

  private record(m: Move) {
    this.history.push(m)
    this.moves.push(m.lan)
    this.sans.push(m.san)
    this.fens.push(m.after)
    return m
  }

  /** Plays from→to(+promotion); null when it isn't legal. */
  play(from: string, to: string, promotion?: string): Move | null {
    try {
      return this.record(this.chess.move({ from, to, promotion }))
    } catch {
      return null
    }
  }

  push(uci: string): boolean {
    const { from, to, promotion } = parseUci(uci)
    return !!this.play(from, to, promotion)
  }

  pushSan(san: string): boolean {
    try {
      this.record(this.chess.move(san))
      return true
    } catch {
      return false
    }
  }

  undo(plies = 1) {
    for (let i = 0; i < plies && this.history.length; i++) {
      this.chess.undo()
      this.history.pop()
      this.moves.pop()
      this.sans.pop()
      this.fens.pop()
    }
  }

  end(): GameEnd | null {
    return gameResultText(this.chess)
  }

  legalMoves(): Move[] {
    return this.chess.moves({ verbose: true })
  }
}

/**
 * What every game screen reads of its game, whatever the rules: useGame (chess) and useVariantGame
 * (variants) both return this shape, so the panel, the move list and the board keys are wired once.
 */
export interface GameState {
  startFen: string
  sans: readonly string[]
  /** positions after each ply; fens[0] is the start */
  fens: readonly string[]
  /** the live position: a new one is a new turn */
  liveFen: string
  /** side to move in the live position */
  turn: Side
  /** how the game ended by its rules, or null */
  over: GameEnd | null
  /** the ply being viewed */
  ply: number
  atLive: boolean
  lastMove: [string, string] | null
  /** the viewed move has just been played or stepped to: its piece slides in */
  slide: boolean
  push: (uci: string) => boolean
  undo: (plies?: number) => void
  goto: (ply: number) => void
}

/**
 * Which ply of a game is on the board: the live one, or one browsed back to. `size` reads the live
 * game's length, so a jump right after a move is clamped against the game as it is now.
 */
function usePlyCursor(size: () => number) {
  const [ply, setPly] = useState(0)
  // the ply reached by stepping one move forward: only then does the piece slide in
  const [stepped, setStepped] = useState<number | null>(null)
  const plyRef = useRef(0)
  plyRef.current = ply
  const sizeRef = useRef(size)
  sizeRef.current = size

  /** Shows ply `p` after the game changed; `slide` when a move was just played to reach it. */
  const show = useCallback((p: number, slide = false) => {
    plyRef.current = p
    setPly(p)
    setStepped(slide ? p : null)
  }, [])

  const goto = useCallback((p: number) => {
    const to = Math.max(0, Math.min(p, sizeRef.current()))
    setStepped(to === plyRef.current + 1 ? to : null)
    plyRef.current = to
    setPly(to)
  }, [])

  return { ply, plyRef, slide: stepped === ply, show, goto }
}

/** What the screen reads of the live game; replaced on every change, so React follows the mutable game. */
interface Snapshot<X> {
  startFen: string
  moves: string[]
  sans: string[]
  fens: string[]
  turn: Side
  over: GameEnd | null
  /** what the rules add on top (chess.js's verbose moves, a variant's legal moves) */
  extra: X
}

const NONE: string[] = []

/**
 * A game under any GameRules, with history browsing: the one place that plays, undoes, replays and
 * keeps the ply being viewed, so a fix here reaches chess and the variants alike. Moves are only
 * accepted at the live position. `init` makes the first game; without it there is none until `load`.
 */
export function useRulesGame<G extends GameRules, X = undefined>(options: { init?: () => G; extra?: (g: G) => X } = {}) {
  const latest = useRef(options)
  latest.current = options
  const read = useCallback(
    (g: G): Snapshot<X> => ({
      startFen: g.startFen,
      moves: [...g.moves],
      sans: [...g.sans],
      fens: [...g.fens],
      turn: g.turn,
      over: g.end(),
      extra: latest.current.extra?.(g) as X,
    }),
    [],
  )
  const [first] = useState(() => options.init?.() ?? null)
  const live: RefObject<G | null> = useRef(first)
  const [snap, setSnap] = useState<Snapshot<X> | null>(() => (first ? read(first) : null))
  const cursor = usePlyCursor(() => live.current?.moves.length ?? 0)
  const { ply, show } = cursor

  const sync = useCallback(
    (g: G, slide = false) => {
      setSnap(read(g))
      show(g.moves.length, slide)
    },
    [read, show],
  )

  /** Makes `g` the game, with `moves` (UCI) played on it; a move that is no longer legal ends the replay there. */
  const load = useCallback(
    (g: G, moves: readonly string[] = []) => {
      for (const uci of moves) if (!g.push(uci)) break
      live.current = g
      sync(g)
    },
    [sync],
  )

  /** Plays a legal UCI move in the live position; false when it isn't one. */
  const push = useCallback(
    (uci: string, sound = true) => {
      const g = live.current
      if (!g || !g.push(uci)) return false
      if (sound) play(sanSound(g.sans[g.sans.length - 1]))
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
      sync(g)
    },
    [sync],
  )

  /** Back to the start position, then `moves` (UCI) played again. */
  const replay = useCallback(
    (moves: readonly string[] = []) => {
      const g = live.current
      if (!g) return
      g.undo(g.moves.length)
      load(g, moves)
    },
    [load],
  )

  const fens = snap?.fens ?? NONE
  const lastUci = snap && ply > 0 ? snap.moves[ply - 1] : null
  // stable identity, so the board isn't reconfigured on unrelated renders (clock ticks)
  const lastMove = useMemo<[string, string] | null>(() => {
    if (!lastUci || !isUciMove(lastUci)) return null
    const { from, to } = parseUci(lastUci)
    return [from, to]
  }, [lastUci])

  return {
    /** false until there is a game */
    ready: !!snap,
    startFen: snap?.startFen ?? '',
    /** UCI moves of the live game */
    uciMoves: snap?.moves ?? NONE,
    sans: snap?.sans ?? NONE,
    fens,
    /** the position viewed; '' until there is a game */
    fen: snap ? (fens[ply] ?? fens[fens.length - 1]) : '',
    liveFen: snap ? fens[fens.length - 1] : '',
    turn: snap?.turn ?? 'w',
    over: snap?.over ?? null,
    extra: snap?.extra,
    ply,
    atLive: !!snap && ply === snap.moves.length,
    lastMove,
    slide: cursor.slide,
    push,
    undo,
    replay,
    load,
    goto: cursor.goto,
    /** the live game, for handlers that must read it after an await */
    live,
    plyRef: cursor.plyRef,
    show,
  } satisfies GameState & Record<string, unknown>
}

const NO_HISTORY: Move[] = []

/**
 * Chess (chess.js) on useRulesGame, plus what the chess screens need on top: chess.js's verbose
 * moves, playing by from/to (and from a browsed ply), loading a PGN and the chess.js game itself.
 */
export function useGame(initialFen: string = START_FEN) {
  const core = useRulesGame<ChessRules, Move[]>({ init: () => ChessRules.from(initialFen), extra: (g) => [...g.history] })
  const { live, load, show, plyRef, push } = core
  const moves = core.extra ?? NO_HISTORY

  /** Plays a move at the live position; with `branch`, from the viewed ply (dropping later moves). */
  const move = useCallback(
    (from: string, to: string, promotion?: string, sound = true, branch = false): Move | null => {
      const g = live.current
      if (!g) return null
      if (branch) {
        const extra = g.moves.length - plyRef.current
        if (extra > 0) {
          // replaying the game's own next move is navigation, not a new branch: keep the rest
          const same = nextRecordedMove(g.history, plyRef.current, from, to, promotion)
          if (same) {
            if (sound) playMoveSound(same)
            show(plyRef.current + 1, true)
            return same
          }
          const trial = new Chess(g.history[plyRef.current].before)
          try {
            trial.move({ from, to, promotion })
          } catch {
            return null
          }
          g.undo(extra)
        }
      }
      return push(`${from}${to}${promotion ?? ''}`, sound) ? g.history[g.history.length - 1] : null
    },
    [live, plyRef, show, push],
  )

  const reset = useCallback((fen: string = START_FEN) => load(ChessRules.from(fen)), [load])

  const loadPgn = useCallback(
    (pgn: string) => {
      const c = new Chess()
      c.loadPgn(pgn)
      load(new ChessRules(c))
      return c
    },
    [load],
  )

  /** Rebuilds a game from its SAN moves (a saved game in progress); stops at the first illegal one. */
  const replay = useCallback(
    (sanMoves: string[], fen: string = START_FEN) => {
      const g = ChessRules.from(fen)
      for (const san of sanMoves) if (!g.pushSan(san)) break
      load(g)
    },
    [load],
  )

  return {
    /** the live game; a getter, so it is current even right after replay/reset/loadPgn */
    get chess() {
      return (live.current as ChessRules).chess
    },
    startFen: core.startFen,
    moves,
    sans: core.sans,
    fens: core.fens,
    fen: core.fen,
    liveFen: core.liveFen,
    turn: core.turn,
    over: core.over,
    ply: core.ply,
    atLive: core.atLive,
    lastMove: core.lastMove,
    slide: core.slide,
    move,
    push,
    undo: core.undo,
    reset,
    loadPgn,
    replay,
    goto: core.goto,
  } satisfies GameState & Record<string, unknown>
}

export type GameApi = ReturnType<typeof useGame>
