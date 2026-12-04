/**
 * Captured pieces and material, for standard chess and the variants alike. Both count pieces
 * per letter; they differ only in how they read a position and in their table of values.
 */

/** How many pieces of each letter one side has. */
export type PieceCounts = Record<string, number>

/**
 * The letters a side has lost since `was`, listed in `order`. A promoted piece's extra copy
 * cancels the pawn it came from instead of showing that pawn as lost.
 */
export function missingPieces(was: PieceCounts, is: PieceCounts, order: readonly string[]): string[] {
  let promoted = 0
  for (const [letter, n] of Object.entries(is)) if (letter !== 'p') promoted += Math.max(0, n - (was[letter] ?? 0))
  const out: string[] = []
  for (const letter of order) {
    const lost = (was[letter] ?? 0) - (is[letter] ?? 0) - (letter === 'p' ? promoted : 0)
    for (let i = 0; i < lost; i++) out.push(letter)
  }
  return out
}

/** The worth of a side's pieces. */
export function materialOf(counts: PieceCounts, worth: (letter: string) => number): number {
  let total = 0
  for (const [letter, n] of Object.entries(counts)) total += n * worth(letter)
  return total
}
