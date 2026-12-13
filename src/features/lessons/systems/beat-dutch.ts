import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Dutch Defense in 10 minutes" (dutch__ogmGNIk6W7I),
// "Chess Openings for Beginners", and Silman "How to Reassess Your Chess" (space, weak
// dark squares, and the Stonewall structure). All teaching text is original.

export const BEAT_DUTCH_INFO: SystemInfo = {
  id: 'beat-dutch',
  side: 'w',
  family: 'beat',
  counters: 'dutch',
  name: { en: 'Beat the Dutch', es: 'Contra la Holandesa' },
  tagline: {
    en: 'g3 and Bg2: hit the weakened e5 square, clamp d5, and play on the queenside',
    es: 'g3 y Ag2: golpea la casilla e5 debilitada, fija d5 y juega en el flanco de dama',
  },
}

const START = after('')
const MAIN_LINE = 'd4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Nc6 d5 Na5 b3'
const STONEWALL_LINE = 'd4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O c6 c4 Bd6 Nc3 O-O Qc2 Nbd7 a4'
const CLASSICAL_LINE = 'd4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8 b4'
const EARLY_LINE = 'd4 f5 g3 Nf6 Bg2 d6 Nf3 g6 c4'
const MAIN = after(MAIN_LINE)
const D5_PUZZLE = after('d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Nc6')
const A4_PUZZLE = after('d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O c6 c4 Bd6 Nc3 O-O Qc2 Nbd7')
const B5_PUZZLE = after('d4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8 b4 Qh5')
const DXE5_PUZZLE = after('d4 f5 g3 Nf6 Bg2 d6 Nf3 e5')

const MAIN_NOTES = {
  0: l('d4 claims the centre and starts the g3 set-up.', 'd4 ocupa el centro e inicia la estructura con g3.'),
  2: l('g3 prepares Bg2 — the bishop that will punish Black’s weakened dark squares.', 'g3 prepara Ag2: el alfil que castigará las casillas negras debilitadas.'),
  4: l('Bg2 takes the long diagonal and eyes e4 and d5.', 'Ag2 ocupa la gran diagonal y mira a e4 y d5.'),
  6: l('Nf3 develops and controls e5, the square …f5 weakened.', 'Cf3 desarrolla y controla e5, la casilla que …f5 debilitó.'),
  8: l('O-O: king safe before the centre opens.', 'O-O: rey seguro antes de que se abra el centro.'),
  10: l('c4 challenges Black’s d6 pawn and builds queenside space.', 'c4 desafía el peón d6 negro y construye espacio en el flanco de dama.'),
  12: l('Nc3 supports d5 and prepares e4.', 'Cc3 apoya d5 y prepara e4.'),
  14: l('d5! clamps the centre and takes c5 and e5 away from Black’s knights.', '¡d5! fija el centro y les quita c5 y e5 a los caballos negros.'),
  16: l('b3 prepares Bb2 and the long diagonal.', 'b3 prepara Ab2 y la gran diagonal.'),
}
const MAIN_THEIR = {
  1: l('…f5 grabs space but weakens e5 and e6.', '…f5 gana espacio pero debilita e5 y e6.'),
  3: l('…Nf6 controls e4 and develops.', '…Cf6 controla e4 y desarrolla.'),
  5: l('…g6 prepares the fianchetto.', '…g6 prepara el fianchetto.'),
  7: l('…Bg7 puts the bishop on the long diagonal.', '…Ag7 coloca el alfil en la gran diagonal.'),
  9: l('…O-O: Black castles before the central clash.', '…O-O: las negras enrocan antes del choque central.'),
  11: l('…d6 supports …e5 and keeps the centre flexible.', '…d6 apoya …e5 y mantiene flexible el centro.'),
  13: l('…Nc6 attacks d4 and prepares …e5.', '…Cc6 ataca d4 y prepara …e5.'),
  15: l('…Na5 heads for c5, where it can challenge d5.', '…Ca5 se dirige a c5, donde puede desafiar d5.'),
}
const STONEWALL_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: MAIN_NOTES[12],
  14: l('Qc2 supports e4 and connects the rooks.', 'Dc2 apoya e4 y conecta las torres.'),
  16: l('a4! gains queenside space and stops …b5.', '¡a4! gana espacio en el flanco de dama y detiene …b5.'),
}
const STONEWALL_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: l('…e6 builds the Stonewall: pawns on f5, e6 and d5.', '…e6 construye la Stonewall: peones en f5, e6 y d5.'),
  7: l('…d5 completes the Stonewall and fixes the centre.', '…d5 completa la Stonewall y fija el centro.'),
  9: l('…c6 supports d5 and keeps the queenside flexible.', '…c6 sostiene d5 y mantiene flexible el flanco de dama.'),
  11: l('…Bd6 puts the bishop on the b8–h2 diagonal, eyeing h2.', '…Ad6 coloca el alfil en la diagonal b8–h2, mirando a h2.'),
  13: l('…O-O: Black castles before the centre opens.', '…O-O: las negras enrocan antes de que se abra el centro.'),
  15: l('…Nbd7 supports …e5 and …c5.', '…Cbd7 apoya …e5 y …c5.'),
}
const CLASSICAL_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: MAIN_NOTES[12],
  14: l('b4! grabs queenside space and prepares b5.', '¡b4! gana espacio en el flanco de dama y prepara b5.'),
}
const CLASSICAL_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: STONEWALL_THEIR[5],
  7: l('…Be7 develops solidly and keeps …d6 and …e5 available.', '…Ae7 desarrolla con solidez y mantiene disponibles …d6 y …e5.'),
  9: MAIN_THEIR[9],
  11: MAIN_THEIR[11],
  13: l('…Qe8 prepares …Qh5 and the kingside attack.', '…De8 prepara …Dh5 y el ataque al flanco de rey.'),
}
const EARLY_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: l('c4 challenges the centre and builds queenside space before Black castles.', 'c4 desafía el centro y construye espacio de dama antes de que las negras enroquen.'),
}
const EARLY_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: l('…d6 supports …e5 but leaves the centre flexible.', '…d6 apoya …e5 pero deja flexible el centro.'),
  7: l('…g6 prepares the fianchetto and keeps the centre flexible.', '…g6 prepara el fianchetto y mantiene flexible el centro.'),
}

const BEAT_DUTCH_SETUP: Lesson = {
  id: 'beat-dutch-setup',
  category: 'systems',
  system: 'beat-dutch',
  level: 1,
  side: 'w',
  title: l('Meet the Dutch from move one', 'Enfrenta la Holandesa desde la primera jugada'),
  intro: l(
    'The Dutch is an aggressive system: …f5 grabs space and aims at your king. Your answer is g3 and Bg2 — the long diagonal — plus c4 and d5 to clamp the centre and play on the queenside.',
    'La Holandesa es un sistema agresivo: …f5 gana espacio y apunta a tu rey. Tu respuesta es g3 y Ag2 —la gran diagonal— más c4 y d5 para fijar el centro y jugar en el flanco de dama.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: MAIN,
      text: l("This is the Leningrad clamp, your bishop on g2 rakes the long diagonal.", "Este es el candado Leningrado, tu alfil de g2 barre la gran diagonal."),
      arrows: [...arrows('route', 'c1b2'), ...arrows('key', 'g2a8')],
      marks: [...marks('key', 'd5'), ...marks('weak', 'e5')],
    },
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l("Play the Leningrad main line.", "Juega la línea principal Leningrado.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l('Now from memory. Same clamp, no arrows.', 'Ahora de memoria. El mismo candado, sin flechas.') },
    
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: STONEWALL_LINE, notes: STONEWALL_NOTES, theirNotes: STONEWALL_THEIR, text: l("Black builds the Stonewall.", "Las negras construyen la Stonewall.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: STONEWALL_LINE, notes: STONEWALL_NOTES, theirNotes: STONEWALL_THEIR, text: l('The Stonewall answer from memory.', 'La respuesta contra la Stonewall, de memoria.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: CLASSICAL_LINE, notes: CLASSICAL_NOTES, theirNotes: CLASSICAL_THEIR, text: l("Black plays the Classical Dutch with …Be7 and …Qe8.", "Las negras juegan la Holandesa Clásica con …Ae7 y …De8.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: EARLY_LINE, notes: EARLY_NOTES, theirNotes: EARLY_THEIR, text: l('Black builds the fianchetto shell. From memory: clamp with c4.', 'Las negras construyen la coraza del fianchetto. De memoria: fija con c4.') },
    {
      kind: 'concept',
      fen: MAIN,
      text: l("Four Dutch set-ups, one White method: g3, Bg2, c4 and d5.", "Cuatro estructuras holandesas, un método blanco: g3, Ag2, c4 y d5."),
      marks: [...marks('key', 'd5'), ...marks('key', 'g2')],
    },
  ],
}

export const BEAT_DUTCH: Lesson[] = [
  BEAT_DUTCH_SETUP,
  {
    id: 'beat-dutch-1',
    category: 'systems',
    system: 'beat-dutch',
    level: 2,
    side: 'w',
    title: l('Dutch: the long diagonal and the d5 clamp', 'Holandesa: la gran diagonal y el candado d5'),
    intro: l(
      'The Dutch gives Black space on the kingside but weakens the dark squares and the e5 pawn. Your plans are simple: clamp d5, trade the dark-squared bishops, and expand on the queenside.',
      'La Holandesa da a las negras espacio en el flanco de rey pero debilita las casillas negras y el peón e5. Tus planes son simples: fijar d5, cambiar los alfiles de casillas negras y expandirte en el flanco de dama.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: MAIN,
        text: l("Black’s …f5 pawn is both a spear and a weakness.", "El peón …f5 negro es a la vez lanza y debilidad."),
        arrows: [...arrows('key', 'g2e4'), ...arrows('plan', 'b2b4')],
        marks: [...marks('key', 'e5'), ...marks('weak', 'e6')],
      },
      
      {
        kind: 'puzzle',
        fen: D5_PUZZLE,
        text: l("Find the move that clamps centre, buries knight.", "Encuentra la jugada: bloquea el centro, entierra el caballo."),
        moves: uci(D5_PUZZLE, 'd5'),
        why: l("d5! takes c5 and e5 away from both black knights and fixes the centre.", "¡d5! les quita c5 y e5 a ambos caballos negros y fija el centro."),
        arrows: arrows('plan', 'd4d5'),
        marks: marks('key', 'd5'),
      },
      
      
      {
        kind: 'puzzle',
        fen: A4_PUZZLE,
        text: l("Find the move that starts the queenside clamp.", "Encuentra la jugada que inicia el cerrojo de dama."),
        moves: uci(A4_PUZZLE, 'a4'),
        why: l("a4! stops …b5 and prepares b4 or a5. Black has no counterplay on the queenside, and the bishop on d6 is reduced to defending.", "¡a4! detiene …b5 y prepara b4 o a5. Las negras no tienen contrajuego en el flanco de dama, y el alfil de d6 queda reducido a defender."),
        arrows: [...arrows('plan', 'a2a4'), ...arrows('threat', 'b7b5')],
      },
      {
        kind: 'concept',
        fen: after("a4 a5 cxd5 exd5", A4_PUZZLE),
        text: l(
          "a4! stops …b5 and prepares b4 or a5.",
          "¡a4! detiene …b5 y prepara b4 o a5.",
        ),
        arrows: [...arrows('plan', 'a2a4'), ...arrows('threat', 'b7b5')],
      },
    ],
  },
  {
    id: 'beat-dutch-2',
    category: 'systems',
    system: 'beat-dutch',
    level: 3,
    side: 'w',
    title: l('Dutch traps: the Qh5 attack and the premature e5', 'Trampas holandesas: el ataque Dh5 y el e5 prematuro'),
    intro: l(
      'The Dutch player wants two things: a kingside attack with …Qh5 and …g5, and a central break with …e5. Learn to meet the first with b5 and the second with dxe5.',
      'El jugador de la Holandesa quiere dos cosas: un ataque al flanco de rey con …Dh5 y …g5, y una ruptura central con …e5. Aprende a enfrentar la primera con b5 y la segunda con dxe5.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('d4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8 b4 Qh5'),
        text: l("Black has spent two moves on …Qe8–…Qh5.", "Las negras han gastado dos jugadas en …De8–…Dh5."),
        arrows: [...arrows('plan', 'b4b5'), ...arrows('threat', 'h5h2')],
        marks: [...marks('key', 'b5'), ...marks('weak', 'c7')],
      },
      
      
      {
        kind: 'puzzle',
        fen: B5_PUZZLE,
        text: l("Open the queenside, ignore the empty threat.", "Abre el ala de dama e ignora la amenaza vacía."),
        moves: uci(B5_PUZZLE, 'b5'),
        why: l("b5! hits c6 and opens the b-file. Black’s …Qh5 has no follow-up because the knights and bishops are not coordinated.", "¡b5! golpea c6 y abre la columna b. El …Dh5 negro no tiene continuación porque los caballos y alfiles no están coordinados."),
        arrows: [...arrows('plan', 'b4b5'), ...arrows('threat', 'b5c6')],
      },
      
      {
        kind: 'puzzle',
        fen: DXE5_PUZZLE,
        text: l('Black has just struck in the centre unprepared — punish it.', 'Negras acaba de golpear en el centro sin prepararlo: castígalo.'),
        moves: uci(DXE5_PUZZLE, 'dxe5'),
        why: l("dxe5! wins a pawn and opens the d-file. If …dxe5, Qxd8+ wins the queen; if the knight recaptures, Bxb7 hits the rook.", "¡dxe5! gana un peón y abre la columna d. Si …dxe5, Dxd8+ gana la dama; si el caballo recaptura, Axb7 golpea la torre."),
        arrows: [...arrows('plan', 'd4e5'), ...arrows('threat', 'e5d6')],
      },
      
      {
        kind: 'concept',
        fen: after("dxe5 Ne4 exd6 Nc6", DXE5_PUZZLE),
        text: l("dxe5 wins a pawn and opens the d-file against Black.", "dxe5 gana un peón y abre la columna d contra las negras."),
        marks: [...marks('key', 'b5'), ...marks('key', 'd5')],
      },
    ],
  },
]
