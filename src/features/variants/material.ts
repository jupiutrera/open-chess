import type { Variant } from './catalog'
import { capturedPieces, materialDiff, parsePosition, type Position } from './fen'
import { iconLetter } from './VariantBoard'

/** The pieces each side has taken and who is ahead, as the player bars show them. */
export interface VariantMaterial {
  /** the pieces taken, as standard letters: a fairy piece shows as the piece it moves like most */
  byWhite: string[]
  byBlack: string[]
  /** White's edge in pawns */
  diff: number
}

const NONE: VariantMaterial = { byWhite: [], byBlack: [], diff: 0 }
// a variant's start position is read once: the bars ask at every position shown
const starts = new WeakMap<Variant, Position>()

export function variantMaterial(variant: Variant, position: Position | null): VariantMaterial {
  // where losing pieces is the aim there is nothing to show off
  if (!position || variant.noMaterial) return NONE
  let start = starts.get(variant)
  if (!start) starts.set(variant, (start = parsePosition(variant.fen)))
  const c = capturedPieces(start, position, variant.fairy)
  return {
    byWhite: c.byWhite.map((l) => iconLetter(l, variant.fairy)),
    byBlack: c.byBlack.map((l) => iconLetter(l, variant.fairy)),
    // who has gained material since the start: the armies of some variants are uneven from move one
    diff: materialDiff(position, variant.fairy) - materialDiff(start, variant.fairy),
  }
}
