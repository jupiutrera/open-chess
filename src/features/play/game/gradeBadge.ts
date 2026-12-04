import type { Quality } from '../../review/classify'

/**
 * The grade the board shows at `ply`, and on which square. The viewed move's own grade when
 * it has one; otherwise, when the viewed move is the bot's (never graded), the user's move just
 * before it, while their piece still stands where it went. The user's move is graded once the bot
 * has replied (the helps wait while it thinks), so without this its grade would never show on the board.
 */
export function gradeBadge(
  ply: number,
  grade: (p: number) => { square: string; quality: Quality } | null,
  stillThere: (p: number) => boolean,
): { square: string; quality: Quality } | null {
  const own = ply > 0 ? grade(ply) : null
  if (own) return own
  const prev = ply > 1 ? grade(ply - 1) : null
  return prev && stillThere(ply - 1) ? prev : null
}
