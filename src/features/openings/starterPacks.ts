import { Chess } from 'chess.js'
import { addLine } from './repertoire'

/**
 * Curated starter repertoires: solid mainstream lines an improving player can adopt in one tap,
 * so drilling starts with zero setup. Lines are space-separated SANs from the start position,
 * exactly what addLine expects. Content is original for this project (well-known theory, no
 * copied annotations).
 */
export interface StarterPack {
  id: string
  color: 'w' | 'b'
  /** i18n keys under openings.packs */
  nameKey: string
  descKey: string
  lines: string[]
}

export const STARTER_PACKS: StarterPack[] = [
  {
    id: 'italian-white',
    color: 'w',
    nameKey: 'italianName',
    descKey: 'italianDesc',
    lines: [
      // main line: Giuoco Piano, quiet italian with c3+d3
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1',
      // two knights defence: quiet answer
      'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3 d6 O-O O-O',
      // black's early Bc5+ sidestep with d6
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6 d3 Nf6 O-O O-O',
      // Hungarian defence style: Be7
      'e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 dxe5 dxe5 Qxd8+ Bxd8 Nc3',
      // two knights main sharp reply chosen safe: Ng5 is not our style, quiet d3 vs Ng4 line
      'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O c3',
    ],
  },
  {
    id: 'london-white',
    color: 'w',
    nameKey: 'londonName',
    descKey: 'londonDesc',
    lines: [
      // classical London vs d5 setup
      'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O',
      // vs early c5 (aggressive)
      'd4 d5 Bf4 c5 e3 Nc6 c3 Nf6 Nf3 e6 Nbd2 Bd6 Bg3',
      // vs Nf6 without d5 (Indian-style): flexible e3 setup
      'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 O-O',
      // vs ...Bf5 mirror
      'd4 d5 Bf4 Bf5 e3 e6 Nf3 Nf6 c3 c5 Nbd2 Nc6 Bb5',
    ],
  },
  {
    id: 'caro-black',
    color: 'b',
    nameKey: 'caroName',
    descKey: 'caroDesc',
    lines: [
      // classical Caro main line
      'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7',
      // advance variation: short-style development
      'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O Nc6',
      // panov-botvinnik attack: solid central answer
      'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7',
      // fantasy/two-knights offbeat coverage
      'e4 c6 d4 d5 f3 dxe4 fxe4 e5 Nf3 Be6 c3 Nd7',
    ],
  },
  {
    id: 'nimzo-black',
    color: 'b',
    nameKey: 'nimzoName',
    descKey: 'nimzoDesc',
    lines: [
      // nimzo-indian classical: fight the centre, castle fast
      'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O',
      // nimzo vs quiet queen bishop
      'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6',
      // queen's gambit declined when white avoids the nimzo
      'd4 Nf6 c4 e6 Nf3 d5 Nc3 Be7 Bf4 O-O e3 c5',
      // vs the london system as black: trade the bad bishop
      'd4 Nf6 Bf4 d5 e3 e6 Nf3 Bd6 Bg3 O-O Nbd2 c5',
    ],
  },
]

/** Lines of a pack that parse as legal chess; anything broken is dropped, never installed. */
export function validLines(pack: StarterPack): string[] {
  return pack.lines.filter((line) => {
    const chess = new Chess()
    try {
      for (const san of line.split(' ').filter(Boolean)) chess.move(san)
      return true
    } catch {
      return false
    }
  })
}

/** Installs every line of the pack into the repertoire; returns how many cards were new. */
export async function installPack(pack: StarterPack): Promise<number> {
  let added = 0
  for (const line of validLines(pack)) added += await addLine(line.split(' ').filter(Boolean), pack.color)
  return added
}
