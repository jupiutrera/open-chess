import { memo, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { defaults as chessgroundDefaults } from '@lichess-org/chessground/state'
import { PieceSprite } from '../../board/PieceIcon'
import { PromotionPicker } from '../../board/PromotionPicker'
import { OutcomeMarks } from '../../board/OutcomeMarks'
import { FILES, cornerPercent, squareCell, squareCoords, squareName } from '../../board/geometry'
import { QualityBadge } from '../../board/QualityIcon'
import { reach } from '../../board/reach'
import { useBoardPrefs } from '../../board/useBoardPrefs'
import { LETTER_BY_ROLE, type Role } from '../../chess/pieces'
import type { GameEnd, Side } from '../../chess/types'
import { movesByOrigin } from '../../chess/util'
import type { Quality } from '../review/classify'
import type { FairyKind } from './catalog'
import { pieceKind, type BoardPiece, type Position, type VariantMove } from './fen'

/**
 * Fairy pieces are drawn with the piece set the user already has: the piece they move
 * like most, with a small second piece for the extra power (rook + knight = chancellor).
 */
const COMPOSITE: Record<FairyKind, [base: string, badge: string]> = {
  amazon: ['queen', 'knight'],
  chancellor: ['rook', 'knight'],
  archbishop: ['bishop', 'knight'],
  commoner: ['king', 'pawn'],
  royalKnight: ['knight', 'king'],
}
const STANDARD = new Set<string>(Object.keys(LETTER_BY_ROLE))
/** Promotion choices in the order of the standard board, with the variant's own pieces right after the queen. */
const PROMOTION_ORDER = ['queen', '', 'knight', 'rook', 'bishop']
const promotionRank = (kind: string) => {
  const i = PROMOTION_ORDER.indexOf(STANDARD.has(kind) ? kind : '')
  return i < 0 ? PROMOTION_ORDER.length : i
}
/** Promotions in the picker's order: the first is the one auto-queen plays. */
const byPromotion = (fairy?: Record<string, FairyKind>) => (a: VariantMove, b: VariantMove) =>
  promotionRank(pieceKind(a.promotion ?? 'q', fairy)) - promotionRank(pieceKind(b.promotion ?? 'q', fairy))
/** The pieces whose capture ends the game: they carry the outcome marks. */
const ROYAL = new Set(['king', 'royalKnight'])

/** The translation key of a piece's name in a variant. */
export function pieceNameKey(letter: string, fairy?: Record<string, FairyKind>): string {
  const kind = pieceKind(letter, fairy)
  return STANDARD.has(kind) ? `common.piece.${kind}` : `variants.piece.${kind}`
}

/** The standard piece that stands for a letter where there is only room for a small icon: a fairy piece shows as its base. */
export function iconLetter(letter: string, fairy?: Record<string, FairyKind>): string {
  const kind = pieceKind(letter, fairy)
  return LETTER_BY_ROLE[(STANDARD.has(kind) ? kind : COMPOSITE[kind as FairyKind][0]) as Role]
}

export function VariantPiece({ letter, color, fairy }: { letter: string; color: Side; fairy?: Record<string, FairyKind> }) {
  const kind = pieceKind(letter, fairy)
  const [base, badge] = STANDARD.has(kind) ? [kind, null] : COMPOSITE[kind as FairyKind]
  return (
    <>
      <span className="vart cg-wrap">
        <PieceSprite role={base} color={color} />
      </span>
      {badge && (
        <span className="vbadge cg-wrap">
          <PieceSprite role={badge} color={color} />
        </span>
      )}
    </>
  )
}

export interface VariantBoardProps {
  position: Position
  fairy?: Record<string, FairyKind>
  orientation?: Side
  /** the moves the user may play now; none locks the board */
  moves?: VariantMove[]
  lastMove?: [string, string] | null
  /** the last move has just been played: its piece slides in (not when going back through the game) */
  slide?: boolean
  /** the rook that went with the king in a castling move, which slides in beside it */
  rookMove?: [string, string] | null
  /** royal pieces in check */
  checked?: string[]
  /** squares the variant's goal is about */
  marks?: string[]
  /** squares tinted by name, as on the standard board: 'right', 'wrong' */
  highlights?: Map<string, string>
  /** the move the user has made, with its promotion already chosen */
  onMove?: (move: VariantMove) => void
  /** finished game: marks both royal pieces with the outcome */
  outcome?: GameEnd<string> | null
  /**
   * The side the user plays, to queue premoves: while the other side is to move, moves made on the
   * board wait in order and are played as soon as they are legal on the user's turn (one that is not
   * drops the rest). A right-click, a tap on an empty or enemy square with nothing selected, or Escape
   * cancels them. Pass it only while the game is live and shown at its last move.
   */
  premoves?: Side
  /** arrows and circles the screen draws itself (the review's best move and lines), in chessground's brushes */
  shapes?: BoardShape[]
  /** the quality of the move shown, on its destination square */
  badge?: { square: string; quality: Quality } | null
  /** a small picture of a position: no coordinates */
  preview?: boolean
  className?: string
}

const NO_MOVES: VariantMove[] = []
/** Column and row steps of the arrow keys, as the board is seen. */
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

/** A move waiting for the user's turn. */
interface Queued {
  from: string
  to: string
}

/** The placement with every queued move made, so the board shows where pieces are headed; a pawn on the last rank shows as a queen. */
function placeQueued(pieces: Map<string, BoardPiece>, queue: Queued[], height: number, fairy?: Record<string, FairyKind>): Map<string, BoardPiece> {
  if (!queue.length) return pieces
  const out = new Map(pieces)
  for (const m of queue) {
    const p = out.get(m.from)
    if (!p) continue
    out.delete(m.from)
    const lastRank = squareCoords(m.to).rank === (p.color === 'w' ? height - 1 : 0)
    out.set(m.to, lastRank && pieceKind(p.letter, fairy) === 'pawn' ? { ...p, letter: 'q' } : p)
  }
  return out
}

/** An arrow (orig to dest) or a circle (orig alone) in one of chessground's brushes, as the standard board takes them. */
export interface BoardShape {
  orig: string
  dest?: string
  brush?: string
}
/** A drawn arrow or circle. */
interface Shape extends BoardShape {
  brush: string
}
/** The brushes the user draws with. */
const BRUSHES = ['green', 'red', 'blue', 'yellow']
// the standard board's brushes, so drawings look the same on every board
const BRUSH = chessgroundDefaults().drawable.brushes
const brushOf = (name: string | undefined) => BRUSH[name ?? ''] ?? BRUSH.green
const NO_SHAPES: BoardShape[] = []
/** chessground's modifiers: Shift or Ctrl red, Alt or Meta blue, both yellow. */
const drawnBrush = (e: ReactPointerEvent) => BRUSHES[(e.shiftKey || e.ctrlKey ? 1 : 0) + (e.altKey || e.metaKey ? 2 : 0)]

/** A board of any size for the variants (chessground only draws 8x8). Tap or drag to move; every square is a button. */
export const VariantBoard = memo(function VariantBoard({
  position,
  fairy,
  orientation = 'w',
  moves = NO_MOVES,
  lastMove,
  slide: slideIn = false,
  rookMove,
  checked,
  marks,
  highlights,
  onMove,
  outcome,
  premoves,
  shapes: given = NO_SHAPES,
  badge,
  preview = false,
  className = '',
}: VariantBoardProps) {
  const { t } = useTranslation()
  const settings = useBoardPrefs()
  const { width, height, pieces } = position
  const byOrigin = useMemo(() => movesByOrigin(moves), [moves])
  const onMoveRef = useRef(onMove)
  onMoveRef.current = onMove

  // moves planned while the other side is to move
  const [queue, setQueue] = useState<Queued[]>([])
  const premoving = !!premoves && position.turn !== premoves
  const shown = useMemo(() => placeQueued(pieces, queue, height, fairy), [pieces, queue, height, fairy])
  const queued = useMemo(() => new Set(queue.flatMap((m) => [m.from, m.to])), [queue])

  // the squares a piece may be picked up from: legal moves on the user's turn, any own piece while premoving
  const selectable = useMemo(
    () => (premoving ? new Set([...shown].filter(([, p]) => p.color === premoves).map(([sq]) => sq)) : new Set(byOrigin.keys())),
    [premoving, shown, premoves, byOrigin],
  )
  const [picked, setPicked] = useState<string | null>(null)
  // a selection only lasts while its piece can still move
  const selected = picked && selectable.has(picked) ? picked : null
  // and it is forgotten for good, or it would come back when that piece can move again
  useEffect(() => {
    if (picked && !selectable.has(picked)) setPicked(null)
  }, [picked, selectable])
  // a pawn that may become several pieces waits here for the user to say which
  const [promo, setPromo] = useState<VariantMove[] | null>(null)
  // the question only stands while that move can still be played
  const asking = promo && moves.includes(promo[0]) ? promo : null
  useEffect(() => {
    if (promo && !moves.includes(promo[0])) setPromo(null)
  }, [promo, moves])
  // the board is one tab stop: the arrow keys walk the squares
  const [cursor, setCursor] = useState<string | null>(null)
  const dests = useMemo(() => {
    if (!selected) return new Set<string>()
    if (!premoving) return new Set(byOrigin.get(selected)!.map((m) => m.to))
    const piece = shown.get(selected)!
    // a premove may land anywhere its piece reaches, except on a piece of its own side
    return new Set(reach(pieceKind(piece.letter, fairy), selected, piece.color, width, height).filter((sq) => shown.get(sq)?.color !== piece.color))
  }, [selected, premoving, byOrigin, shown, fairy, width, height])
  const root = useRef<HTMLDivElement>(null)
  const drag = useRef<{ from: string; x: number; y: number; el: HTMLElement | null; moved: boolean; wasSelected: boolean } | null>(null)
  // a piece dropped by hand is already where it goes: sliding it in again would look like a second move
  const dropped = useRef<string | null>(null)
  // arrows and circles drawn with the right button, and the one being drawn
  const [shapes, setShapes] = useState<Shape[]>([])
  const [drawing, setDrawing] = useState<Shape | null>(null)

  // one key per position: the screen may build a new Position object for the same one
  const positionKey = useMemo(() => position.turn + [...pieces].map(([sq, p]) => sq + p.color + p.letter).join(), [position.turn, pieces])

  // a finished game, or browsing back through it, drops the queue
  useEffect(() => {
    if (!premoves) setQueue([])
  }, [premoves])
  // the queue follows the game one move at a time: a new position with the same side to move
  // (a takeback, a new game) was not planned for
  const lastTurn = useRef({ key: positionKey, turn: position.turn })
  useEffect(() => {
    const before = lastTurn.current
    lastTurn.current = { key: positionKey, turn: position.turn }
    if (before.key !== positionKey && before.turn === position.turn) setQueue([])
  }, [positionKey, position.turn])
  // premoves fire as soon as the user's turn and its legal moves are in, once per position;
  // one that is not legal there drops the rest, planned around it
  const firedAt = useRef<string | null>(null)
  useEffect(() => {
    if (!premoves || !queue.length || position.turn !== premoves || !moves.length || firedAt.current === positionKey) return
    firedAt.current = positionKey
    const [next, ...rest] = queue
    const chosen = byOrigin
      .get(next.from)
      ?.filter((m) => m.to === next.to)
      .sort(byPromotion(fairy))[0]
    setQueue(chosen ? rest : [])
    if (!chosen) return
    // the board already shows the piece there
    dropped.current = chosen.from + chosen.to
    onMoveRef.current?.(chosen)
  }, [premoves, queue, position.turn, moves, positionKey, byOrigin, fairy])
  // Escape cancels the queue too
  useEffect(() => {
    if (!queue.length) return
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQueue([])
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [queue.length])

  const flip = orientation === 'b'
  const col = (file: number) => (flip ? width - 1 - file : file)
  const row = (rank: number) => (flip ? rank : height - 1 - rank)

  const squareAt = (e: { clientX: number; clientY: number }): string | null => {
    const box = root.current?.getBoundingClientRect()
    if (!box) return null
    const c = Math.floor(((e.clientX - box.left) / box.width) * width)
    const r = Math.floor(((e.clientY - box.top) / box.height) * height)
    if (c < 0 || c >= width || r < 0 || r >= height) return null
    return squareName(flip ? width - 1 - c : c, flip ? r : height - 1 - r)
  }

  const move = (from: string, to: string, byDrag = false) => {
    dropped.current = byDrag ? from + to : null
    setPicked(null)
    const options = (byOrigin.get(from)?.filter((m) => m.to === to) ?? []).sort(byPromotion(fairy))
    // auto-queen plays the first choice the picker would offer
    if (options.length > 1 && !settings.autoQueen) setPromo(options)
    else if (options[0]) onMove?.(options[0])
  }

  /** Plays the move, or queues it while the other side is to move. */
  const commit = (from: string, to: string, byDrag = false) => {
    if (!premoving) return move(from, to, byDrag)
    setPicked(null)
    setQueue((q) => [...q, { from, to }])
  }

  /** A tap, a keyboard press or the start of a drag on `sq`. */
  const press = (sq: string): boolean => {
    if (selected && dests.has(sq)) {
      commit(selected, sq)
      return false
    }
    if (selectable.has(sq)) {
      setPicked(sq)
      return true
    }
    // an empty or enemy square with nothing selected cancels the premoves
    if (!selected && queue.length) setQueue([])
    setPicked(null)
    return false
  }

  const toggleShape = (s: Shape) => {
    setShapes((list) => {
      const same = list.find((x) => x.orig === s.orig && x.dest === s.dest)
      const rest = list.filter((x) => x !== same)
      return same && same.brush === s.brush ? rest : [...rest, s]
    })
  }

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    // a square focused earlier by the keyboard gives the arrow keys back to the game's moves
    if (root.current?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur()
    const sq = squareAt(e)
    if (e.button === 2) {
      // the right button draws, as on the standard board, and drops what was pending
      setQueue([])
      setPicked(null)
      if (!sq) return
      setDrawing({ orig: sq, brush: drawnBrush(e) })
      root.current?.setPointerCapture(e.pointerId)
      return
    }
    if (e.button !== 0) return
    // a left press wipes the drawings
    if (shapes.length) setShapes([])
    if (!sq) return
    const wasSelected = selected === sq
    if (!press(sq)) return
    drag.current = { from: sq, x: e.clientX, y: e.clientY, el: root.current?.querySelector<HTMLElement>(`[data-sq="${sq}"] .vpiece`) ?? null, moved: false, wasSelected }
    root.current?.setPointerCapture(e.pointerId)
  }
  const dragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drawing) {
      const sq = squareAt(e)
      const dest = sq && sq !== drawing.orig ? sq : undefined
      if (dest !== drawing.dest) setDrawing({ ...drawing, dest })
      return
    }
    const d = drag.current
    if (!d?.el) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) < 6) return
    d.moved = true
    d.el.classList.add('drag')
    d.el.style.transform = `translate(${dx}px, ${dy}px)`
  }
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drawing) {
      if (e.type !== 'pointercancel') toggleShape(drawing)
      setDrawing(null)
      return
    }
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.el) {
      d.el.classList.remove('drag')
      d.el.style.transform = ''
    }
    const sq = e.type === 'pointercancel' ? null : squareAt(e)
    if (d.moved && sq && sq !== d.from && selected === d.from && dests.has(sq)) commit(d.from, sq, true)
    // a second tap on the selected piece puts it down
    else if (!d.moved && d.wasSelected) setPicked(null)
  }

  const lastKey = lastMove ? lastMove.join('') : ''
  // the piece moved by hand is already where it goes; a castling rook still slides
  const slides = (slideIn && settings.animation ? [dropped.current !== lastKey ? lastMove : null, rookMove] : []).filter((m): m is [string, string] => !!m)
  const pieceName = (letter: string) => t(pieceNameKey(letter, fairy))

  const keyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = ARROWS[e.key]
    const sq = (e.target as HTMLElement).closest<HTMLElement>('[data-sq]')?.dataset.sq
    if (!step || !sq || e.altKey || e.ctrlKey || e.metaKey) return
    // inside the board the arrows move between squares, not through the game's moves
    e.preventDefault()
    e.stopPropagation()
    const at = squareCoords(sq)
    const c = Math.max(0, Math.min(width - 1, col(at.file) + step[0]))
    const r = Math.max(0, Math.min(height - 1, row(at.rank) + step[1]))
    const next = squareName(flip ? width - 1 - c : c, flip ? r : height - 1 - r)
    setCursor(next)
    root.current?.querySelector<HTMLElement>(`[data-sq="${next}"]`)?.focus()
  }
  // the square Tab lands on: the last one visited, or the first of the board
  const tabStop = cursor ?? squareName(flip ? width - 1 : 0, flip ? 0 : height - 1)
  const showCoords = settings.coords && !preview
  const promoTo = asking ? squareCoords(asking[0].to) : null
  const kings = useMemo(() => {
    if (!outcome) return null
    const out: Partial<Record<Side, string>> = {}
    for (const [sq, p] of pieces) if (!out[p.color] && ROYAL.has(pieceKind(p.letter, fairy))) out[p.color] = sq
    return out
  }, [outcome, pieces, fairy])

  // the screen's own shapes first, the user's drawings over them
  const drawn = useMemo<BoardShape[]>(
    () => [...given, ...shapes],
    [given, shapes],
  )

  const squares = []
  for (let r = 0; r < height; r++)
    for (let c = 0; c < width; c++) {
      const file = flip ? width - 1 - c : c
      const rank = flip ? r : height - 1 - r
      const sq = squareName(file, rank)
      const piece = shown.get(sq)
      const isDest = dests.has(sq)
      const cls = [
        'vsq',
        (file + rank) % 2 === 0 ? 'dark' : '',
        lastMove?.includes(sq) ? 'last' : '',
        selected === sq ? 'sel' : '',
        checked?.includes(sq) ? 'check' : '',
        marks?.includes(sq) ? 'mark' : '',
        highlights?.get(sq) ?? '',
        queued.has(sq) ? 'premove' : '',
        // pointing at a destination shades it, as on the standard board
        isDest && settings.showDests && !premoving ? 'dest' : '',
      ]
      const sliding = slides.find((m) => m[1] === sq)
      const slideFrom = sliding ? squareCoords(sliding[0]) : null
      const offset = slideFrom ? ({ '--dx': col(slideFrom.file) - c, '--dy': row(slideFrom.rank) - r } as CSSProperties) : undefined
      const label = piece ? `${sq}, ${t(piece.color === 'w' ? 'common.white' : 'common.black')} ${pieceName(piece.letter)}` : sq
      squares.push(
        <button
          key={sq}
          type="button"
          data-sq={sq}
          className={cls.join(' ')}
          aria-label={label}
          aria-pressed={selected === sq || undefined}
          tabIndex={sq === tabStop ? 0 : -1}
          onFocus={() => setCursor(sq)}
          // pointer presses are handled on the board; this is the keyboard (a click with no pointer behind it),
          // where pressing the selected piece again puts it down, as a second tap does
          onClick={(e) => e.detail === 0 && (selected === sq ? setPicked(null) : press(sq))}
        >
          {showCoords && c === 0 && <span className="vcoord rank">{rank + 1}</span>}
          {showCoords && r === height - 1 && <span className="vcoord file">{FILES[file]}</span>}
          {piece && asking?.[0].from !== sq && (
            <span key={sliding ? lastKey : 'still'} className={`vpiece ${sliding ? 'vslide' : ''}`} style={offset}>
              <VariantPiece letter={piece.letter} color={piece.color} fairy={fairy} />
            </span>
          )}
          {isDest && settings.showDests && <span className={`vdest ${piece ? 'capture' : ''} ${premoving ? 'premove' : ''}`} />}
        </button>,
      )
    }

  return (
    // boards that are not square sit centred in the square space the layout gives a board
    <div className={`grid aspect-square w-full place-items-center ${className}`}>
      <div className="relative" style={{ aspectRatio: `${width} / ${height}`, width: width >= height ? '100%' : `${(width / height) * 100}%` }}>
        <div
          ref={root}
          className="vboard"
          style={{ gridTemplateColumns: `repeat(${width}, 1fr)` }}
          onKeyDown={keyDown}
          // a press with the mouse or a finger must not leave a square focused (the arrow keys would then walk the
          // squares instead of stepping through the moves); it also keeps the focus the promotion picker has just taken
          onMouseDown={(e) => e.preventDefault()}
          onPointerDown={down}
          onPointerMove={dragMove}
          onPointerUp={up}
          onPointerCancel={up}
          // the right button draws instead
          onContextMenu={(e) => e.preventDefault()}
        >
          {squares}
        </div>
        <Drawings shapes={drawn} drawing={drawing} orientation={orientation} width={width} height={height} />
        {outcome && kings && <OutcomeMarks kings={kings} outcome={outcome} orientation={orientation} width={width} height={height} />}
        {badge && <QualityBadge key={`${badge.square}${badge.quality}`} quality={badge.quality} style={cornerPercent(badge.square, orientation, 1.5, width, height)} />}
        {asking && promoTo && (
          <PromotionPicker
            columns={width}
            col={col(promoTo.file)}
            fromTop={row(promoTo.rank) < height / 2}
            options={asking.map((m) => ({
              id: m.uci,
              label: pieceName(m.promotion ?? 'q'),
              piece: <VariantPiece letter={m.promotion ?? 'q'} color={position.turn} fairy={fairy} />,
            }))}
            onPick={(uci) => {
              const chosen = asking.find((m) => m.uci === uci)
              setPromo(null)
              if (chosen) onMove?.(chosen)
              // a pawn dropped by hand and then taken back is not a move that has been seen
              else dropped.current = null
            }}
          />
        )}
      </div>
    </div>
  )
})

// chessground's measures, in squares: arrow margin and circle stroke (a brush has its own line width)
const MARGIN = 10 / 64
const CIRCLE = [3 / 64, 4 / 64]

/** The drawn arrows and circles, drawn as chessground draws them (knight jumps bent into an L, as on Board). */
function Drawings({ shapes, drawing, orientation, width, height }: { shapes: BoardShape[]; drawing: Shape | null; orientation: Side; width: number; height: number }) {
  const uid = useId().replace(/[^\w-]/g, '')
  const all = drawing ? [...shapes, drawing] : shapes
  if (!all.length) return null
  // one arrowhead per brush in use
  const brushes = [...new Set(all.map((s) => brushOf(s.brush)))]
  const center = (sq: string) => {
    const { col, row } = squareCell(sq, orientation, width, height)
    return [col + 0.5, row + 0.5]
  }
  return (
    // over the pieces and the move dots, as on the standard board
    <svg className="pointer-events-none absolute inset-0 z-4 h-full w-full opacity-60" viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <defs>
        {brushes.map((b) => (
          <marker key={b.key} id={`${uid}-${b.key}`} orient="auto" overflow="visible" markerWidth={4} markerHeight={4} refX={2.05} refY={2}>
            <path d="M0,0 V4 L3,2 Z" fill={b.color} />
          </marker>
        ))}
      </defs>
      {all.map((s, i) => {
        const current = s === drawing
        const brush = brushOf(s.brush)
        const opacity = (brush.opacity || 1) * (current ? 0.9 : 1)
        const [x1, y1] = center(s.orig)
        if (!s.dest) return <circle key={i} cx={x1} cy={y1} r={0.5 - CIRCLE[1] / 2} fill="none" stroke={brush.color} strokeWidth={CIRCLE[current ? 0 : 1]} opacity={opacity} />
        const [x2, y2] = center(s.dest)
        const tx = x2 - x1
        const ty = y2 - y1
        const ax = Math.abs(tx)
        const ay = Math.abs(ty)
        let d: string
        if ((ax === 1 && ay === 2) || (ax === 2 && ay === 1)) {
          // the long leg first, the margin taken off the short one
          const horizontalFirst = ax > ay
          const cx = horizontalFirst ? x2 : x1
          const cy = horizontalFirst ? y1 : y2
          const ex = horizontalFirst ? x2 : x2 - Math.sign(tx) * MARGIN
          const ey = horizontalFirst ? y2 - Math.sign(ty) * MARGIN : y2
          d = `M${x1},${y1} L${cx},${cy} L${ex},${ey}`
        } else {
          const angle = Math.atan2(ty, tx)
          d = `M${x1},${y1} L${x2 - Math.cos(angle) * MARGIN},${y2 - Math.sin(angle) * MARGIN}`
        }
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={brush.color}
            strokeWidth={((brush.lineWidth || 10) / 64) * (current ? 0.85 : 1)}
            strokeLinecap="round"
            strokeLinejoin="round"
            markerEnd={`url(#${uid}-${brush.key})`}
            opacity={opacity}
          />
        )
      })}
    </svg>
  )
}
