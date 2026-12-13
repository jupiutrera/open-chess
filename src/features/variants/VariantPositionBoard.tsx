import { useCallback, useMemo } from 'react'
import type { GameEnd, Side } from '../../chess/types'
import type { Quality } from '../review/classify'
import type { Variant } from './catalog'
import { parsePosition, type VariantMove } from './fen'
import type { Rules } from './rules'
import { VariantBoard, type BoardShape } from './VariantBoard'

const NO_MOVES: VariantMove[] = []

/**
 * A variant's board for a position on its own, given as a FEN the way the standard board takes it:
 * what the review shows (a move of the game, an engine line, a retry). The legal moves and the
 * checks come from the rules.
 */
export function VariantPositionBoard({
  rules,
  variant,
  fen,
  orientation,
  movable = false,
  lastMove,
  slide,
  shapes,
  highlights,
  badge,
  outcome,
  onMove,
}: {
  rules: Rules
  variant: Variant
  fen: string
  orientation: Side
  /** the side to move may play a move */
  movable?: boolean
  lastMove?: [string, string] | null
  /** the last move has just been played: its piece slides in */
  slide?: boolean
  shapes?: BoardShape[]
  /** squares tinted by name, as on the standard board: 'right', 'wrong' */
  highlights?: Map<string, string>
  badge?: { square: string; quality: Quality } | null
  outcome?: GameEnd<string> | null
  onMove?: (from: string, to: string, promotion?: string) => void
}) {
  const position = useMemo(() => parsePosition(fen), [fen])
  const { legal, checked } = useMemo(() => {
    // a board in WebAssembly memory, freed as soon as it has been read
    const g = rules.gameAt(variant, fen)
    try {
      return { legal: movable ? g.legalMoves() : NO_MOVES, checked: g.checked() }
    } finally {
      g.dispose()
    }
  }, [rules, variant, fen, movable])
  const move = useCallback((m: VariantMove) => onMove?.(m.from, m.to, m.promotion), [onMove])
  return (
    <VariantBoard
      position={position}
      fairy={variant.fairy}
      orientation={orientation}
      moves={legal}
      lastMove={lastMove}
      slide={slide}
      checked={checked}
      marks={variant.marks}
      onMove={move}
      outcome={outcome}
      shapes={shapes}
      highlights={highlights}
      badge={badge}
    />
  )
}
