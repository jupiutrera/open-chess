import { Chess } from 'chess.js'
import { epd } from '../../chess/util'
import type { DrillTree } from './drill'
import { buildTree } from './drill'
import type { RepertoireRow } from '../../db/db'

/** One row of the flattened repertoire tree: a move at its depth, in walk order. */
export interface TreeRow {
  /** ply depth inside the tree, root moves are 0 */
  depth: number
  /** the move leading here */
  uci: string
  san: string
  /** the position before the move */
  fenBefore: string
  /** user move or opponent move */
  role: 'user' | 'opp'
  /** position after the move — children expand from it */
  epdAfter: string
  /** the position was already expanded elsewhere: a transposition leaf */
  transposition: boolean
  /** share of human play for opponent moves, when the book knows the position */
  share?: number
}

/**
 * Flattens the drill tree depth-first into display rows. The repertoire is a DAG — openings
 * transpose — so a position is expanded once and later arrivals are marked as transposition
 * leaves instead of re-walking the same subtree forever.
 */
export function flattenTree(
  tree: DrillTree,
  color: 'w' | 'b',
  bookMoves: (epdKey: string) => Record<string, number> | null = () => null,
): TreeRow[] {
  const rows: TreeRow[] = []
  const expanded = new Set<string>()

  const walk = (fenBefore: string, depth: number) => {
    const key = epd(fenBefore)
    const c = new Chess(fenBefore)
    const isUserTurn = (c.turn() === 'w') === (color === 'w')
    // one repertoire move per user position, a weighted branching set per opponent position
    const ucis: string[] = isUserTurn
      ? tree.userMoves.has(key)
        ? [tree.userMoves.get(key)!.uci]
        : []
      : [...(tree.oppMoves.get(key)?.keys() ?? [])]
    if (!ucis.length) return
    const book = isUserTurn ? null : bookMoves(key)
    const total = book ? Object.values(book).reduce((a, b) => a + b, 0) : 0
    for (const uci of ucis) {
      const c2 = new Chess(fenBefore)
      const m = c2.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
      if (!m) continue
      const after = epd(c2.fen())
      const transposed = expanded.has(after)
      rows.push({
        depth,
        uci,
        san: m.san,
        fenBefore,
        role: isUserTurn ? 'user' : 'opp',
        epdAfter: after,
        transposition: transposed,
        share: book && total ? (book[uci] ?? 0) / total : undefined,
      })
      if (!transposed) {
        expanded.add(after)
        walk(c2.fen(), depth + 1)
      }
    }
  }

  walk(new Chess().fen(), 0)
  return rows
}

/** The drill tree for one color built from rows — the tree manager's input. */
export function treeFromRows(rows: RepertoireRow[], color: 'w' | 'b'): DrillTree {
  return buildTree(rows.filter((r) => r.color === color && !r.inactive), color)
}
