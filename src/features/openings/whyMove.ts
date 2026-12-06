import { Chess, type PieceSymbol, type Square } from 'chess.js'
import { parseUci } from '../../chess/util'
import { forkAfter, pinAfter, type Target } from '../../chess/tactics'

/**
 * Why a repertoire move is the move, in one or two concrete reasons read off the position.
 * Opening logic first (develop, center, castle, fianchetto), concrete tactics when the move
 * creates them. No engine, no search — the move is already known to be the right one; this
 * names the principle it serves, which is what the trainee is here to learn.
 */
export type Why =
  | { key: 'castleKing' | 'castleQueen' }
  | { key: 'capture'; piece: PieceSymbol }
  | { key: 'fork'; targets: Target[] }
  | { key: 'pin'; pinned: Target; behind: Target }
  | { key: 'attacks'; piece: PieceSymbol; square: string }
  | { key: 'develops'; piece: PieceSymbol }
  | { key: 'centerPawn' }
  | { key: 'fianchetto' }
  | { key: 'fightsCenter' }
  | { key: 'solidMove' }

const CENTER: Square[] = ['e4', 'd4', 'e5', 'd5']
const BACK_RANK: Record<string, string> = { w: '1', b: '8' }
const HOME_FILES = new Set(['b', 'c', 'f', 'g'])

/** Enemy pieces the move attacks directly from its destination square. */
function attackedEnemies(chessAfter: Chess, movedColor: 'w' | 'b', to: Square): Target[] {
  const out: Target[] = []
  for (const row of chessAfter.board()) {
    for (const p of row) {
      if (!p || p.color === movedColor) continue
      const attackers = chessAfter.attackers(p.square, movedColor)
      if (attackers.includes(to)) out.push({ piece: p.type, square: p.square })
    }
  }
  // the most valuable target first; the king never counts as a real target here
  return out.filter((t) => t.piece !== 'k').sort((a, b) => valueOf(b.piece) - valueOf(a.piece))
}

function valueOf(p: PieceSymbol): number {
  return { q: 9, r: 5, b: 3, n: 3, p: 1, k: 0 }[p]
}

/** The reasons for playing `uci` in `fenBefore`, strongest first; at least one always. */
export function whyMove(fenBefore: string, uci: string): Why[] {
  const chess = new Chess(fenBefore)
  const m = chess.move(parseUci(uci))
  if (!m) return [{ key: 'solidMove' }]
  const out: Why[] = []
  const after = new Chess(chess.fen())

  if (m.flags.includes('k')) out.push({ key: 'castleKing' })
  if (m.flags.includes('q')) out.push({ key: 'castleQueen' })
  if (m.captured) out.push({ key: 'capture', piece: m.captured })

  const fork = forkAfter(fenBefore, uci)
  if (fork) out.push({ key: 'fork', targets: fork.targets })
  const pin = pinAfter(fenBefore, uci)
  if (pin) out.push({ key: 'pin', pinned: pin.pinned, behind: pin.behind })

  const enemies = attackedEnemies(after, m.color, m.to as Square)
  if (enemies.length) out.push({ key: 'attacks', piece: enemies[0].piece, square: enemies[0].square })

  // a minor piece leaves its home square on the back rank for the first time
  if ((m.piece === 'n' || m.piece === 'b') && m.from[1] === BACK_RANK[m.color] && HOME_FILES.has(m.from[0])) out.push({ key: 'develops', piece: m.piece })

  // central pawn occupation
  if (m.piece === 'p' && CENTER.includes(m.to as Square)) out.push({ key: 'centerPawn' })

  // fianchetto squares
  if (m.piece === 'b' && ['b2', 'g2', 'b7', 'g7'].includes(m.to)) out.push({ key: 'fianchetto' })

  // central control from wherever the piece landed
  if (!out.length) {
    const controlsCenter = CENTER.some((sq) => after.attackers(sq, m.color).includes(m.to as Square))
    if (controlsCenter) out.push({ key: 'fightsCenter' })
  }

  return out.length ? out.slice(0, 2) : [{ key: 'solidMove' }]
}
