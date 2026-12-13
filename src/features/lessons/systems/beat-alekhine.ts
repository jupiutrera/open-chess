import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Andrew Greet, Beating Unusual Chess Defences: 1 e4 (Everyman), Alekhine
// chapter (printed pp.195–261, Games 38–53): repertoire survey pp.195–196; main line Games 38–39
// (pp.195–201); Kengis 5...g6 Game 42 (pp.211–216); 5...Nd7?! Game 43 (pp.217–222); 4...Bg4
// Games 44–48 (pp.223–245); Emms 5...c6 Game 46 (pp.235–239); traps Games 48, 52 (pp.243–245,
// 256–259). All teaching text is original.

export const BEAT_ALEKHINE_INFO: SystemInfo = {
  id: 'beat-alekhine',
  side: 'w',
  family: 'beat',
  counters: 'alekhine',
  name: { en: 'Beating the Alekhine', es: 'Contra la Alekhine' },
  tagline: {
    en: 'Space first, no trades — the Nf3 retreat squeeze',
    es: 'Espacio primero, sin cambios: la presión con la retirada Cf3',
  },
}

const START = after('')
const START_LAST = lastMoveOf('')
const MAIN_LINE = 'e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 c6 Be2 Bf5 O-O Nd7 Nf3 e6 c4 N5f6 Nc3 Bd6'
const BG4_LINE = 'e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 Nc3 O-O Be3 d5 c5 Bxf3 gxf3 Nc8 f4'
const EMMS_LINE = 'e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 c6 c4 Nb6 Ng5 Bxe2 Qxe2 h6 Nf3 dxe5 dxe5 e6 O-O Qd7 Nc3 Qc7 Bf4'
const AT1_LINE = 'e4 Nf6 e5 Nd5 d4 d6 Nf3 Nb6 a4 a5 Nc3 dxe5 Nxe5 N8d7 Bf4 c6 Bd3 Nf6 Nf3 g6 d5'
const MAIN = after(MAIN_LINE)
const MAIN_LAST = lastMoveOf(MAIN_LINE)
const BG4 = after(BG4_LINE)
const D5_PUZZLE = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 Nd7 Nf3 e6 c4 N5f6 Nc3 c5')
const D5_PUZZLE_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 Nd7 Nf3 e6 c4 N5f6 Nc3 c5')
const AT1_PUZZLE = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 Nb6 a4 a5 Nc3 dxe5 Nxe5 N8d7 Bf4 c6 Bd3 Nf6 Nf3 g6 d5 cxd5')
const AT1_PUZZLE_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 Nb6 a4 a5 Nc3 dxe5 Nxe5 N8d7 Bf4 c6 Bd3 Nf6 Nf3 g6 d5 cxd5')
const AT2_PUZZLE = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 dxe5 Nxe5 Bxe2 Qxe2 Nd7 Nxf7 Kxf7')
const AT2_PUZZLE_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 dxe5 Nxe5 Bxe2 Qxe2 Nd7 Nxf7 Kxf7')
const GXF3_PUZZLE = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 Nc3 O-O Be3 d5 c5 Bxf3')
const GXF3_PUZZLE_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 Nc3 O-O Be3 d5 c5 Bxf3')
const NXC4_PUZZLE = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 Nc3 O-O Be3 d5 c5 Bxf3 gxf3 Nc4')
const NXC4_PUZZLE_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 Nc3 O-O Be3 d5 c5 Bxf3 gxf3 Nc4')

const MAIN_NOTES = {
  0: l('e4 claims the centre and invites the Alekhine bait.', 'e4 ocupa el centro e invita al cebo de la Alekhine.'),
  2: l('e5 drives the knight away and grabs space.', 'e5 expulsa al caballo y gana espacio.'),
  4: l('d4 builds the big centre the knight was sold against.', 'd4 construye el centro grande contra el que se vendió el caballo.'),
  6: l('Nf3 develops to the active square and keeps e5 options open.', 'Cf3 desarrolla a la casilla activa y mantiene abiertas las opciones en e5.'),
  8: l('Nxe5 recaptures with the knight — keep the tension, do not trade into freedom for Black.', 'Cxe5 recaptura con el caballo: mantén la tensión, no cambies a libertad para las negras.'),
  10: l('Be2 keeps the bishop useful behind the centre and prepares castling.', 'Ae2 mantiene útil al alfil tras el centro y prepara el enroque.'),
  12: l('O-O puts your king safe before the squeeze begins.', 'O-O pone tu rey a salvo antes de que empiece la presión.'),
  14: l('Nf3 is the thematic retreat: you keep the squeeze instead of trading the e5 knight.', 'Cf3 es la retirada temática: mantienes la presión en vez de cambiar el caballo de e5.'),
  16: l('c4 gains space and harasses the d5 knight.', 'c4 gana espacio y hostiga al caballo de d5.'),
  18: l('Nc3 supports the centre and prepares e5–e6 pressure next.', 'Cc3 apoya el centro y prepara presión con e5–e6 después.'),
}
const MAIN_THEIR_NOTES = {
  1: l('…Nf6 provokes e5 and offers your own centre as bait.', '…Cf6 provoca e5 y ofrece tu centro como cebo.'),
  3: l('…Nd5 takes the bait square and hits d4 and f4.', '…Cd5 ocupa la casilla cebo y golpea d4 y f4.'),
  5: l('…d6 challenges e5 and prepares …dxe5.', '…d6 desafía e5 y prepara …dxe5.'),
  7: l('…dxe5 opens the d-file and clears resources for Black.', '…dxe5 abre la columna d y libera recursos para las negras.'),
  9: l('…c6 supports …Nb6/…d5 and keeps the centre closed for now.', '…c6 apoya …Cb6/…d5 y mantiene cerrado el centro por ahora.'),
  11: l('…Bf5 develops the bishop outside the pawn chain.', '…Af5 desarrolla el alfil fuera de la cadena de peones.'),
  13: l('…Nd7 attacks your e5 knight and eyes …Nxe5 trades.', '…Cd7 ataca tu caballo de e5 y apunta a cambios con …Cxe5.'),
  15: l('…e6 supports d5 and prepares freeing breaks.', '…e6 apoya d5 y prepara rupturas liberadoras.'),
  17: l('…N5f6 regroups the knight toward the centre.', '…C5f6 reagrupa el caballo hacia el centro.'),
  19: l('…Bd6 puts the bishop on the active diagonal toward h2.', '…Ad6 coloca el alfil en la diagonal activa hacia h2.'),
}

const BEAT_ALEKHINE_SETUP: Lesson = {
  id: 'beat-alekhine-setup',
  category: 'systems',
  system: 'beat-alekhine',
  level: 1,
  side: 'w',
  title: l('Take space first against the Alekhine', 'Gana espacio primero contra la Alekhine'),
  intro: l(
    'The Alekhine sells you a pawn-shaped bait. Your answer is 2.e5, 3.d4 and 4.Nf3: take the space, keep the tension, and never trade your way into giving Black the freeing exchanges it wants.',
    'La Alekhine te vende un cebo con forma de peón. Tu respuesta es 2.e5, 3.d4 y 4.Cf3: toma el espacio, mantén la tensión y nunca regales con cambios las rupturas liberadoras que busca las negras.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: MAIN,
      before: MAIN_LAST,
      text: l("This is your squeeze: big centre, knight driven back, and the thematic 8.Nf3! retreat.", "Esta es tu presión: centro grande, caballo expulsado y la retirada temática 8.Cf3!."),
      arrows: [...arrows('plan', 'e5f3 c2c4'), ...arrows('key', 'd4d5 e5e6')],
      marks: [marks('key', 'e5')[0], marks('key', 'd4')[0], marks('weak', 'd5')[0]],
    },
    { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'guided', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR_NOTES, text: l("Play the main line: 2.e5, 3.d4, 4.Nf3, then 5.Nxe5.", "Juega la línea principal: 2.e5, 3.d4, 4.Cf3 y luego 5.Cxe5.") },
    { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'recall', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR_NOTES, text: l("Same squeeze from memory — no arrows.", "Misma presión de memoria, sin flechas.") },
    
    
    {
      kind: 'concept',
      fen: MAIN,
      before: MAIN_LAST,
      text: l("Your recipe against every Alekhine branch, 2.e5, 3.d4, 4.Nf3, meet …dxe5 with Nxe5, castle.", "Tu receta contra toda rama de la Alekhine, 2.e5, 3.d4, 4.Cf3."),
      marks: [marks('key', 'f3')[0], marks('key', 'c4')[0]],
      arrows: arrows('plan', 'e5f3 c2c4 b1c3'),
    },
  ],
}

export const BEAT_ALEKHINE: Lesson[] = [
  BEAT_ALEKHINE_SETUP,
  {
    id: 'beat-alekhine-plans',
    category: 'systems',
    system: 'beat-alekhine',
    level: 2,
    side: 'w',
    title: l('Alekhine branches: Kengis, Nd7, Bg4 and Emms', 'Ramas de la Alekhine: Kengis, Cd7, Ag4 y Emms'),
    intro: l(
      'Black tries four escapes from your squeeze: …g6 against the centre, …Nd7 provoking trades, …Bg4 pinning, and the Emms …c6 system. Your answer is the same every time — space, no trades, and the right central break.',
      'Las negras prueban cuatro escapes de tu presión: …g6 contra el centro, …Cd7 provocando cambios, …Ag4 clavando y el sistema Emms con …c6. Tu respuesta es siempre la misma: espacio, sin cambios y la ruptura central correcta.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: BG4,
        before: lastMoveOf(BG4_LINE),
        text: l("Four branches, one method.", "Cuatro ramas, un método."),
        arrows: [...arrows('plan', 'c2c4 c4c5'), ...arrows('route', 'f3g5')],
        marks: [marks('key', 'd5')[0], marks('key', 'c4')[0]],
      },
      
      
      
      
      
      {
        kind: 'puzzle',
        fen: D5_PUZZLE,
        before: D5_PUZZLE_LAST,
        text: l("Find the central wedge that keeps the squeeze.", "Encuentra la cuña central que mantiene la presión."),
        moves: uci(D5_PUZZLE, 'd5'),
        why: l("d5! wedges into the break and fixes the centre: your pawn sits on d5, Black’s …c5 break is spent, and your knights come to d4/e4 next.", "¡d5! se clava en la ruptura y fija el centro: tu peón queda en d5, la ruptura …c5 negra se gastó y tus caballos irán a d4/e4 después."),
        arrows: arrows('plan', 'd4d5'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'concept',
        fen: after("d5 Nb6 Bf4 Bd6", D5_PUZZLE),
        before: lastMoveOf(EMMS_LINE),
        text: l("Notice the pattern across all four branches: you never rush the freeing trade Black offers.", "Observa el patrón en las cuatro ramas."),
        marks: [marks('key', 'c4')[0], marks('key', 'd5')[0]],
        arrows: arrows('plan', 'f3g5 d4d5'),
      },
    ],
  },
  {
    id: 'beat-alekhine-traps',
    category: 'systems',
    system: 'beat-alekhine',
    level: 3,
    side: 'w',
    title: l('Alekhine traps: the d5 wedge and the Nf7 strike', 'Trampas Alekhine: la cuña d5 y el golpe en f7'),
    intro: l(
      'The Alekhine player’s favourite baits are the early …dxe5, the …c6/…g6 shell, and pawn grabs on c4. Every bait has a written refutation — learn the punishing move and the trap becomes yours.',
      'Los cebos favoritos del jugador de la Alekhine son el …dxe5 temprano, la coraza …c6/…g6 y las capturas de peón en c4. Cada cebo tiene una refutación escrita: aprende la jugada de castigo y la trampa será tuya.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after(AT1_LINE),
        before: lastMoveOf(AT1_LINE),
        text: l("Black’s …dxe5?!, …c6 and …g6?! look like a solid shell — until 11.d5!!", "El …dxe5?!, …c6 y …g6?! negros parecen una coraza sólida… hasta que 11.d5!!"),
        arrows: [...arrows('plan', 'd4d5'), ...arrows('threat', 'd5c6')],
        marks: [marks('key', 'd5')[0], marks('weak', 'g6')[0]],
      },
      {
        kind: 'puzzle',
        fen: AT1_PUZZLE,
        before: AT1_PUZZLE_LAST,
        text: l("Find the move that crushes the grab.", "Encuentra la jugada que aplasta la captura."),
        moves: uci(AT1_PUZZLE, 'Nb5'),
        why: l("Nb5! — the knight attacks a7 and threatens Nc7+ forking king and rook, while Black’s pawn on d5 and the open c-file leave the king stranded in the centre.", "¡Cb5!, el caballo ataca a7 y amenaza Cc7+ con horquilla a rey y torre."),
        arrows: [...arrows('plan', 'c3b5'), ...arrows('threat', 'b5c7 b5a7')],
        marks: [marks('key', 'b5')[0], marks('weak', 'd5')[0]],
      },
      
      {
        kind: 'puzzle',
        fen: AT2_PUZZLE,
        before: AT2_PUZZLE_LAST,
        text: l("Continue the hunt.", "Continúa la caza."),
        moves: uci(AT2_PUZZLE, 'Qh5+'),
        why: l("8.Nxf7! was the strike — this early-break version (both light-squared bishops gone) leads to a winning position by force. After …Kxf7, Qh5+!", "¡8.Cxf7! fue el golpe: esta versión con ruptura temprana (ambos alfiles de casillas claras desaparecidos) lleva a una posición ganadora por la fuerza. Tras …Cxf7, ¡Dh5+!"),
        arrows: [...arrows('key', 'e2h5'), ...arrows('threat', 'h5f7')],
        marks: [marks('weak', 'f7')[0], marks('key', 'h5')[0]],
      },
      
      {
        kind: 'puzzle',
        fen: GXF3_PUZZLE,
        before: GXF3_PUZZLE_LAST,
        text: l("Punish the early central thrust the pawn way — open the file, not the bishop.", "Castiga el avance central temprano a lo peón: abre la columna, no el alfil."),
        moves: uci(GXF3_PUZZLE, 'gxf3'),
        why: l("gxf3! opens the g-file and fixes Black’s structure: …Nc8 is passive, and f4 seals the kingside. The popular …d5?!", "¡gxf3! abre la columna g y fija la estructura negra: …Cc8 es pasivo, y f4 sella el flanco de rey. La popular ruptura …d5?!"),
        arrows: [...arrows('plan', 'g2f3 f2f4'), ...arrows('key', 'g1g7')],
        marks: marks('key', 'g3'),
      },
      
      {
        kind: 'puzzle',
        fen: NXC4_PUZZLE,
        before: NXC4_PUZZLE_LAST,
        text: l("Refute it and win the pawn back.", "Refútalo y recupera el peón."),
        moves: uci(NXC4_PUZZLE, 'Bxc4 dxc4 Qa4'),
        why: l("Bxc4! dxc4 Qa4 just wins a pawn: your e2-bishop recaptures, the d5 pawn recaptures back, and Qa4 attacks the c4 pawn along the fourth rank with no defender ready.", "¡Bxc4! dxc4 Da4 simplemente gana un peón: tu alfil de e2 recaptura, el peón de d5 recaptura de vuelta y Da4 ataca el peón de c4 por la cuarta fila."),
        arrows: [...arrows('key', 'd1a4'), ...arrows('plan', 'e2c4')],
        marks: [marks('weak', 'c4')[0], marks('key', 'a4')[0]],
      },
      {
        kind: 'concept',
        fen: after("Bxc4 dxc4 Qa4 Qd7 Qxc4 Rd8", NXC4_PUZZLE),
        before: lastMoveOf(BG4_LINE),
        text: l("Three baits, three written answers: d5!!", "Tres cebos, tres respuestas escritas: d5!!"),
        marks: [marks('key', 'd5')[0], marks('key', 'f3')[0], marks('key', 'a4')[0]],
        arrows: arrows('plan', 'd4d5 g2f3 d1a4'),
      },
    ],
  },
]
