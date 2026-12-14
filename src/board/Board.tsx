import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { Chessground } from '@lichess-org/chessground'
import type { Api } from '@lichess-org/chessground/api'
import type { Config } from '@lichess-org/chessground/config'
import type { Key } from '@lichess-org/chessground/types'
import type { DrawShape } from '@lichess-org/chessground/draw'
import { Chess } from 'chess.js'
import { useTranslation } from 'react-i18next'
import { toDests, isPromotion } from '../chess/util'
import { ROLE_BY_LETTER } from '../chess/pieces'
import type { GameEnd, Side } from '../chess/types'
import { useSettings } from '../settings'
import type { Quality } from '../features/review/classify'
import { QualityBadge } from './QualityIcon'
import { PieceSprite } from './PieceIcon'
import { OutcomeMarks } from './OutcomeMarks'
import { cornerPercent, squareCell, toSide, type BoardSide } from './geometry'
import { useBoardPrefs } from './useBoardPrefs'
import { VisionLayer } from './VisionLayer'
import { addPremove, plyOf, premoveLegal, virtualPlacement, type Premove } from './premoves'
import { PromotionPicker } from './PromotionPicker'
import { recordPromotion } from '../features/achievements/achievements'

export interface BoardProps {
  fen: string
  orientation?: BoardSide
  /** which side may move; 'none' locks the board */
  movable?: BoardSide | 'both' | 'none'
  lastMove?: [string, string] | null
  onMove?: (from: string, to: string, promotion?: string) => void
  shapes?: DrawShape[]
  badge?: { square: string; quality: Quality } | null
  /** extra square classes, e.g. hints or wrong-move flashes */
  highlights?: Map<string, string>
  premoves?: boolean
  /** finished game: marks both kings with the outcome (an imported game's reason may be any text) */
  outcome?: GameEnd<string> | null
  className?: string
  /** vision training overlay: 0 off, 1 heat, 2 heat + numbers */
  vision?: 0 | 1 | 2
}

const PROMOTIONS = ['q', 'n', 'r', 'b'] as const

/** Re-renders only when what it shows changes; `onMove` is read through a ref, so a new callback doesn't count. */
export const Board = memo(BoardView, (a, b) => {
  for (const k of Object.keys({ ...a, ...b }) as (keyof BoardProps)[]) if (k !== 'onMove' && a[k] !== b[k]) return false
  return true
})

function BoardView({
  fen,
  orientation: orientationProp = 'w',
  movable: movableProp = 'none',
  lastMove,
  onMove,
  shapes,
  badge,
  highlights,
  premoves = false,
  outcome,
  vision = 0,
  className = '',
}: BoardProps) {
  const { t } = useTranslation()
  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const onMoveRef = useRef(onMove)
  onMoveRef.current = onMove
  /** every move the learner plays — promotions are tallied for the collection counters */
  const reportMove = (from: string, to: string, promotion?: string) => {
    if (promotion) void recordPromotion(promotion)
    onMoveRef.current?.(from, to, promotion)
  }
  const fenRef = useRef(fen)
  fenRef.current = fen
  const settings = useBoardPrefs()
  const side = toSide(orientationProp)
  // chessground names the sides in full
  const orientation = side === 'w' ? 'white' : 'black'
  const movable = movableProp === 'both' || movableProp === 'none' ? movableProp : toSide(movableProp) === 'w' ? 'white' : 'black'
  const [promo, setPromo] = useState<{ from: string; to: string } | null>(null)
  // moves queued while the opponent thinks; chessground holds only one, so the queue lives here
  const [queue, setQueue] = useState<Premove[]>([])
  const queueOn = premoves && (movable === 'white' || movable === 'black')

  const chess = useMemo(() => {
    try {
      return new Chess(fen)
    } catch {
      return null
    }
  }, [fen])

  const myTurn = chess?.turn() === (movable === 'black' ? 'b' : 'w')
  // on our turn the first queued move is about to be played: keep showing it unless it can't be
  const shown = queueOn && queue.length && (!myTurn || premoveLegal(fen, queue[0])) ? queue : null
  const boardFen = useMemo(() => (shown ? virtualPlacement(fen, shown) : fen), [fen, shown])
  const queued = useMemo(() => {
    if (!shown) return highlights
    const out = new Map(highlights)
    for (const m of shown) {
      out.set(m.from, 'current-premove')
      out.set(m.to, 'current-premove')
    }
    return out
  }, [shown, highlights])

  const config: Config = useMemo(() => {
    const turn = chess?.turn() === 'b' ? 'black' : 'white'
    // a bare FEN has no history, and the 50-move rule needs a claim: only a position with no
    // legal play locks the board (games that ended otherwise pass movable 'none')
    const canMove = movable !== 'none' && chess && !chess.isCheckmate() && !chess.isStalemate() && !chess.isInsufficientMaterial()
    return {
      fen: boardFen,
      orientation,
      turnColor: turn,
      check: chess?.inCheck() ? turn : false,
      lastMove: (lastMove ?? undefined) as Key[] | undefined,
      coordinates: settings.coords,
      animation: { enabled: settings.animation, duration: 180 },
      highlight: { lastMove: true, check: true, custom: queued as Map<Key, string> | undefined },
      movable: {
        free: false,
        color: canMove ? (movable === 'both' ? turn : movable) : undefined,
        dests: canMove && chess ? toDests(chess) : new Map(),
        showDests: settings.showDests,
      },
      premovable: { enabled: queueOn },
      draggable: { enabled: true, showGhost: true },
      drawable: { enabled: true, autoShapes: shapes ?? [] },
    }
  }, [boardFen, orientation, movable, lastMove, settings.coords, settings.animation, settings.showDests, shapes, queued, chess, queueOn])

  // mount once
  useEffect(() => {
    if (!el.current) return
    api.current = Chessground(el.current, {
      ...config,
      movable: {
        ...config.movable,
        events: {
          after: (orig, dest) => {
            const c = new Chess(fenRef.current)
            if (isPromotion(c, orig, dest)) {
              if (useSettings.getState().autoQueen) reportMove(orig, dest, 'q')
              else setPromo({ from: orig, to: dest })
            } else reportMove(orig, dest)
          },
        },
      },
      premovable: {
        ...config.premovable,
        events: {
          // take the premove off chessground's single slot and into the queue
          set: (orig, dest) => {
            api.current?.cancelPremove()
            setQueue((q) => addPremove(fenRef.current, q, orig, dest))
          },
        },
      },
    })
    const stopKnightArrows = bendKnightArrows(el.current)
    return () => {
      stopKnightArrows()
      api.current?.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    api.current?.set(config)
  }, [config])

  // a finished game, or browsing back through it, drops the queue
  useEffect(() => {
    if (!queueOn) setQueue([])
  }, [queueOn])

  // premoves fire as soon as it's our turn again, once per position (a premove can land just
  // after the turn came back); one that became illegal clears the rest, planned around it.
  // The queue follows the game one move at a time: a takeback or a new game drops it.
  const lastPly = useRef(plyOf(fen))
  const firedAt = useRef<string | null>(null)
  useEffect(() => {
    const ply = plyOf(fen)
    const jumped = ply !== lastPly.current && ply !== lastPly.current + 1
    lastPly.current = ply
    if (jumped) return setQueue([])
    if (!queueOn || !myTurn || !queue.length || firedAt.current === fen) return
    firedAt.current = fen
    const [next, ...rest] = queue
    const legal = premoveLegal(fen, next)
    setQueue(legal ? rest : [])
    if (legal) reportMove(next.from, next.to, next.promotion)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, myTurn, queueOn, queue.length])

  // a right-click, tapping an empty or enemy square with nothing selected, or Escape cancels the queue
  useEffect(() => {
    const root = el.current
    if (!root || !queue.length) return
    const down = (e: PointerEvent) => {
      const cg = api.current
      if (e.button === 2) return setQueue([])
      if (!cg || e.button !== 0 || cg.state.selected) return
      const key = cg.getKeyAtDomPos([e.clientX, e.clientY])
      const piece = key && cg.state.pieces.get(key)
      if (key && piece?.color !== cg.state.movable.color) setQueue([])
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQueue([])
    }
    root.addEventListener('pointerdown', down, true)
    window.addEventListener('keydown', esc)
    return () => {
      root.removeEventListener('pointerdown', down, true)
      window.removeEventListener('keydown', esc)
    }
  }, [queue.length])

  // Badge position as a percentage of the board
  const badgePos = useMemo(() => (badge ? cornerPercent(badge.square, side, 1.5) : null), [badge, side])
  const kings = useMemo(() => (outcome && chess ? kingSquares(chess) : null), [outcome, chess])

  const promoColor = chess?.turn() === 'b' ? 'b' : 'w'

  return (
    <div className={`relative aspect-square w-full select-none ${className}`}>
      {/* chessground rounds the board down to whole pixels per square: centre it so the spare pixels split on both sides */}
      <div ref={el} style={{ position: 'absolute', inset: 0 }} className="[&_cg-container]:left-1/2 [&_cg-container]:-translate-x-1/2" />
      {vision > 0 && <VisionLayer fen={fen} orientation={side} numbers={vision === 2} />}
      {badge && badgePos && <QualityBadge quality={badge.quality} style={badgePos} />}
      {outcome && kings && <OutcomeMarks kings={kings} outcome={outcome} orientation={side} />}
      {promo && (
        <PromotionPicker
          col={squareCell(promo.to, side).col}
          fromTop={promoColor === side}
          options={PROMOTIONS.map((p) => ({ id: p, label: t(`common.piece.${ROLE_BY_LETTER[p]}`), piece: <PieceSprite role={ROLE_BY_LETTER[p]} color={promoColor} /> }))}
          onPick={(p) => {
            const m = promo
            setPromo(null)
            if (p) reportMove(m.from, m.to, p)
            else api.current?.set(config)
          }}
        />
      )}
    </div>
  )
}

/** Where each king stands. */
function kingSquares(chess: Chess): Partial<Record<Side, string>> {
  const kings: Partial<Record<Side, string>> = {}
  for (const row of chess.board()) for (const p of row) if (p?.type === 'k') kings[p.color] = p.square
  return kings
}

/**
 * chessground draws every arrow straight; knight jumps read better as an L.
 * Arrows are SVG lines in square units, so any line spanning (1,2) or (2,1)
 * squares is swapped for a path that runs the long leg first, keeping the
 * stroke, marker and the end margin chessground applied.
 */
function bendKnightArrows(root: HTMLElement): () => void {
  const bend = () => {
    for (const line of root.querySelectorAll<SVGLineElement>('svg.cg-shapes line')) {
      const x1 = Number(line.getAttribute('x1'))
      const y1 = Number(line.getAttribute('y1'))
      const x2 = Number(line.getAttribute('x2'))
      const y2 = Number(line.getAttribute('y2'))
      const tx = Math.round(x2 - x1)
      const ty = Math.round(y2 - y1)
      const ax = Math.abs(tx)
      const ay = Math.abs(ty)
      if (!((ax === 1 && ay === 2) || (ax === 2 && ay === 1))) continue
      // chessground stops the line short of the target centre by this margin
      const margin = Math.hypot(x1 + tx - x2, y1 + ty - y2)
      const horizontalFirst = ax > ay
      const cx = horizontalFirst ? x1 + tx : x1
      const cy = horizontalFirst ? y1 : y1 + ty
      const ex = horizontalFirst ? x1 + tx : x1 + tx - Math.sign(tx) * margin
      const ey = horizontalFirst ? y1 + ty - Math.sign(ty) * margin : y1 + ty
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      for (const attr of line.getAttributeNames()) {
        if (!['x1', 'y1', 'x2', 'y2'].includes(attr)) path.setAttribute(attr, line.getAttribute(attr)!)
      }
      path.setAttribute('d', `M${x1},${y1} L${cx},${cy} L${ex},${ey}`)
      path.setAttribute('fill', 'none')
      path.setAttribute('stroke-linejoin', 'round')
      line.replaceWith(path)
    }
  }
  const obs = new MutationObserver(bend)
  obs.observe(root, { childList: true, subtree: true })
  bend()
  return () => obs.disconnect()
}
