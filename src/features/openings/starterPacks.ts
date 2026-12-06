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
  /** authored teaching notes, keyed by line index and ply within it; only the instructive moves carry one */
  notes?: { line: number; ply: number; es: string; en: string }[]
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
    notes: [
      { line: 0, ply: 4, en: 'The Italian bishop eyes f7 — the weakest square in Black\'s camp, defended only by the king. Every Italian idea grows from this pressure.', es: 'El alfil italiano apunta a f7, la casilla más débil del bando negro, defendida solo por el rey. Toda idea italiana nace de esta presión.' },
      { line: 0, ply: 6, en: 'c3 prepares d4: the pawn supports a second central pawn later, without blocking anything. Quiet but poisonous — the centre is a long-term weapon.', es: 'c3 prepara d4: el peón apoyará un segundo peón central más tarde, sin bloquear nada. Tranquilo pero venenoso: el centro es un arma a largo plazo.' },
      { line: 0, ply: 8, en: 'The Giuoco Piano — the quiet game. You reinforce e4 and keep the centre flexible instead of grabbing space before your pieces are ready.', es: 'El Giuoco Piano — la partida tranquila. Refuerzas e4 y mantienes el centro flexible en vez de ganar espacio antes de que tus piezas estén listas.' },
      { line: 0, ply: 10, en: 'King safety before everything: castling also connects the rooks, so they can fight for the central files that are about to open.', es: 'La seguridad del rey ante todo: enrocar también conecta las torres, que podrán luchar por las columnas centrales que están a punto de abrirse.' },
      { line: 0, ply: 12, en: 'The rook belongs on e1: it pressures the half-open e-file and supports the central break you are preparing.', es: 'La torre va a e1: presiona la columna e semiabierta y apoya la ruptura central que estás preparando.' },
      { line: 1, ply: 4, en: 'The Italian bishop eyes f7 — the weakest square in Black\'s camp, defended only by the king.', es: 'El alfil italiano apunta a f7, la casilla más débil del bando negro, defendida solo por el rey.' },
      { line: 1, ply: 6, en: 'Against the Two Knights you stay quiet: d3 keeps everything solid. Black\'s active knights have no targets yet — make them prove it.', es: 'Contra los Dos Caballos juegas tranquilo: d3 lo mantiene todo sólido. Los caballos activos negros aún no tienen objetivos; haz que lo demuestren.' },
      { line: 3, ply: 6, en: 'Black chose the quiet Be7, so you strike the centre at once: d4 grabs space before they finish developing.', es: 'Las negras eligieron la tranquila Ae7, así que golpeas el centro de inmediato: d4 gana espacio antes de que terminen de desarrollarse.' },
      { line: 3, ply: 10, en: 'Trading queens when your pieces are better: no middlegame attack to fear, and the more active army wins the ending.', es: 'Cambiar damas cuando tus piezas son mejores: no hay ataque en el medio juego que temer, y el ejército más activo gana el final.' },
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
    notes: [
      { line: 0, ply: 2, en: 'The London bishop comes out BEFORE e3 — develop it outside the pawn chain or it would be locked in forever. The whole point of the system.', es: 'El alfil del sistema Londres sale ANTES de e3: hay que desarrollarlo fuera de la cadena de peones o quedaría encerrado para siempre. Es la clave del sistema.' },
      { line: 0, ply: 4, en: 'The solid wall: e3 supports d4. Yes, it locks in the other bishop — that is exactly why the London bishop moved first.', es: 'El muro sólido: e3 apoya d4. Sí, encierra al otro alfil — exactamente por eso el alfil de Londres salió primero.' },
      { line: 0, ply: 12, en: 'Bg3 retreats rather than trades: exchanging on d6 would solve Black\'s bad bishop for them. Keep your bishop; theirs is the problem piece.', es: 'Ag3 retrocede en vez de cambiar: cambiar en d6 resolvería el alfil malo de las negras. Conserva tu alfil; el suyo es la pieza problema.' },
      { line: 0, ply: 8, en: 'c3 completes the London triangle — d4, e3, c3. The wall needs no defending, so every piece is free to attack.', es: 'c3 completa el triángulo Londres: d4, e3, c3. El muro no necesita defensa, así que todas las piezas quedan libres para atacar.' },
      { line: 0, ply: 10, en: 'The knight goes to d2, not c3 — in the London, c3 belongs to a pawn. From d2 the knight eyes e5, the outpost of the whole system.', es: 'El caballo va a d2, no a c3: en el Londres, c3 es del peón. Desde d2 el caballo apunta a e5, el puesto avanzado de todo el sistema.' },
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
    notes: [
      { line: 0, ply: 1, en: 'The Caro-Kann: you will strike the centre with ...d5 next, and unlike the French your light-squared bishop stays free.', es: 'La Caro-Kann: golpearás el centro con ...d5 a continuación y, a diferencia de la francesa, tu alfil de casillas claras queda libre.' },
      { line: 0, ply: 3, en: '...d5 at once — the whole point of the opening. Never defend passively: the Caro fights for the centre from move one.', es: '...d5 de inmediato: la clave de la apertura. Nunca te defiendas pasivamente: la Caro lucha por el centro desde la primera jugada.' },
      { line: 0, ply: 7, en: 'The prize of the Caro: the bishop develops actively to f5 BEFORE ...e6 — one move later and it would be locked in.', es: 'El premio de la Caro: el alfil se desarrolla activamente a f5 ANTES de ...e6 — una jugada más tarde y quedaría encerrado.' },
      { line: 1, ply: 9, en: 'Against the Advance, hit the base of White\'s chain with ...c5 soon — a chain is only as strong as its rearmost pawn.', es: 'Contra el Avance, golpea la base de la cadena blanca con ...c5 pronto: una cadena solo es tan fuerte como su último eslabón.' },
      { line: 0, ply: 9, en: 'The bishop drops back to g6, not h5: from g6 it keeps its diagonal and no pawn can chase it further.', es: 'El alfil retrocede a g6, no a h5: desde g6 conserva su diagonal y ningún peón puede perseguirlo más.' },
      { line: 0, ply: 13, en: 'Nd7 first — the knight reaches f6 without blocking anything, and from d7 it supports the freeing ...c5 break.', es: 'Cd7 primero: el caballo llega a f6 sin bloquear nada, y desde d7 apoya la ruptura liberadora ...c5.' },
      { line: 1, ply: 5, en: 'Same Caro rule, sharper here: the bishop escapes to f5 before ...e6 locks the chain. One move later is too late.', es: 'La misma regla de la Caro, más crítica aquí: el alfil escapa a f5 antes de que ...e6 cierre la cadena. Una jugada después ya es tarde.' },
      { line: 2, ply: 5, en: 'The Panov leaves White an isolated pawn on d4 — fight it by blocking the square in front of it. d5 will belong to your knights all game.', es: 'El Panov deja a las blancas un peón aislado en d4: lucha contra él bloqueando la casilla delante. d5 será de tus caballos toda la partida.' },
      { line: 3, ply: 7, en: 'Against the loose Fantasy chain, strike the center at once with ...e5 — principled central play is the punishment for offbeat openings.', es: 'Contra la cadena endeble de la Fantasía, golpea el centro de inmediato con ...e5: el juego central con principios es el castigo a las aperturas raras.' },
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
    notes: [
      { line: 0, ply: 5, en: 'The Nimzo-Indian pin: you fight for the centre without pawns — pressure on e4 — and White must choose between doubled c-pawns or slow development.', es: 'La clavada Nimzoindia: luchas por el centro sin peones — presión sobre e4 — y las blancas deben elegir entre peones doblados en c o un desarrollo lento.' },
      { line: 1, ply: 5, en: 'Same pin, same idea: Bxc3+ next hands White doubled pawns — a permanent weakness you can attack all game.', es: 'La misma clavada, la misma idea: Axc3+ después deja a las blancas peones doblados, una debilidad permanente que puedes atacar toda la partida.' },
      { line: 0, ply: 11, en: 'The second front: ...c5 attacks d4 while your pin ties down the knight defending it. The Nimzo is a siege of the center, not a race.', es: 'El segundo frente: ...c5 ataca d4 mientras tu clavada inmoviliza al caballo que lo defiende. La Nimzo es un asedio al centro, no una carrera.' },
      { line: 1, ply: 9, en: 'Take now, when a3 asks the question: the doubled c-pawns are permanent — White\'s structure will never heal.', es: 'Toma ahora, cuando a3 plantea la pregunta: los peones doblados en c son permanentes — la estructura blanca nunca sanará.' },
      { line: 2, ply: 5, en: 'No knight on c3 means no pin — so fight the center the classical way instead: ...d5, the Queen\'s Gambit Declined structure.', es: 'Sin caballo en c3 no hay clavada: lucha por el centro a la manera clásica — ...d5, la estructura del Gambito de Dama Rehusado.' },
      { line: 3, ply: 7, en: 'Against the London, offer the bishop trade: yours on d6 is the bad bishop, locked behind e6 — swap it off gladly.', es: 'Contra el Londres, ofrece el cambio de alfiles: el tuyo en d6 es el alfil malo, encerrado tras e6 — cámbialo con gusto.' },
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

export interface PackNoteHit {
  es: string
  en: string
  /** dotted content-localization path, e.g. packs.italian-white.0x4 */
  path: string
}

let notesIndex: Map<string, PackNoteHit> | null = null

/**
 * Every authored note keyed by `epd|uci` of the move it teaches: transpositions into the same
 * position share the note, whatever line or pack it was written for. User moves only — a note
 * never explains what the opponent did.
 */
export function packNotesIndex(): Map<string, PackNoteHit> {
  if (notesIndex) return notesIndex
  notesIndex = new Map()
  for (const pack of STARTER_PACKS) {
    for (const note of pack.notes ?? []) {
      const sans = pack.lines[note.line]?.split(' ')
      if (!sans || note.ply >= sans.length) continue
      const c = new Chess()
      let hit: string | null = null
      for (let i = 0; i <= note.ply; i++) {
        if (i === note.ply) {
          const epd = c.fen().split(' ').slice(0, 4).join(' ')
          const m = c.move(sans[i], { strict: false })
          if (m) hit = `${epd}|${m.from}${m.to}${m.promotion ?? ''}`
          continue
        }
        c.move(sans[i], { strict: false })
      }
      if (hit && !notesIndex.has(hit)) notesIndex.set(hit, { es: note.es, en: note.en, path: `packs.${pack.id}.${note.line}x${note.ply}` })
    }
  }
  return notesIndex
}

/** The authored note for a move played at a position, when one exists. */
export function packNote(fenBefore: string, uci: string): PackNoteHit | null {
  const epd = fenBefore.split(' ').slice(0, 4).join(' ')
  return packNotesIndex().get(`${epd}|${uci}`) ?? null
}
