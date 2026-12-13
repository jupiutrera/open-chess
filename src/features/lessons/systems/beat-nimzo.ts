import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess Nimzo-Indian lesson and training games, Silman
// "How to Reassess Your Chess" (bishop pair versus structure, the c4 pawn), and the Nimzo
// chapters of "Chess Openings for Beginners". All teaching text is original.

export const BEAT_NIMZO_INFO: SystemInfo = {
  id: 'beat-nimzo',
  side: 'w',
  family: 'beat',
  counters: 'nimzo',
  name: { en: 'Beat the Nimzo-Indian', es: 'Contra la Nimzoindia' },
  tagline: {
    en: '4.Qc2: keep the pawns healthy, win the bishop pair, play b4 and e4',
    es: '4.Dc2: mantén sanos los peones, gana la pareja de alfiles y juega b4 y e4',
  },
}

const START = after('')
const MAIN_LINE = 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6 Nf3 Bb7 e3 d6 Be2 Nbd7 O-O'
const C5_LINE = 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 c5 dxc5 O-O a3 Bxc3+ Qxc3 Na6 b4'
const D5_LINE = 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 d5 cxd5 exd5 Bg5 h6 Bh4 O-O e3'
const NE4_LINE = 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 Ne4 Qc2 f5 e3 b6 Nh3 Bb7 Be2'
const MAIN = after(MAIN_LINE)
const C5 = after(C5_LINE)
const B4_PUZZLE = after('d4 Nf6 c4 e6 Nc3 Bb4 Qc2 c5 dxc5 O-O a3 Bxc3+ Qxc3 Na6')
const E3_PUZZLE = after('d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 Ne4 Qc2 f5')
const NH3_PUZZLE = after('d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 Ne4 Qc2 f5 e3 b6')

const MAIN_NOTES = {
  0: l('d4 claims the centre.', 'd4 ocupa el centro.'),
  2: l('c4 builds the queenside space the Nimzo wants to question.', 'c4 construye el espacio de dama que la Nimzo quiere cuestionar.'),
  4: l('Nc3 is the knight the Nimzo bishop wants to pin.', 'Cc3 es el caballo que el alfil de la Nimzo quiere clavar.'),
  6: l('Qc2 is the Classical: the queen defends c3 and prepares a3.', 'Dc2 es la Clásica: la dama defiende c3 y prepara a3.'),
  8: l('a3 asks the bishop the question at once.', 'a3 le hace la pregunta al alfil de inmediato.'),
  10: l('Qxc3 recaptures with the queen, keeping the pawns healthy.', 'Dxc3 recaptura con la dama y mantiene sanos los peones.'),
  12: l('Nf3 develops and controls e5.', 'Cf3 desarrolla y controla e5.'),
  14: l('e3 opens the bishop and prepares Be2.', 'e3 abre el alfil y prepara Ae2.'),
  16: l('Be2 keeps the bishop safe from …Ne4 tricks.', 'Ae2 mantiene al alfil a salvo de los trucos …Ce4.'),
  18: l('O-O: king safe; the bishop pair is the long-term trump.', 'O-O: rey seguro; la pareja de alfiles es el triunfo a largo plazo.'),
}
const MAIN_THEIR = {
  1: l('…Nf6 controls e4.', '…Cf6 controla e4.'),
  3: l('…e6 opens the bishop and keeps …d5 and …Bb4 available.', '…e6 abre el alfil y mantiene disponibles …d5 y …Ab4.'),
  5: l('…Bb4 pins the knight and fights for e4.', '…Ab4 clava al caballo y lucha por e4.'),
  7: l('…O-O: Black castles before the centre opens.', '…O-O: las negras enrocan antes de que se abra el centro.'),
  9: l('…Bxc3+ gives up the bishop pair to damage White’s structure.', '…Axc3+ entrega la pareja de alfiles para dañar la estructura blanca.'),
  11: l('…b6 prepares …Bb7 and the long diagonal.', '…b6 prepara …Ab7 y la gran diagonal.'),
  13: l('…Bb7 eyes e4 and the long diagonal.', '…Ab7 mira a e4 y a la gran diagonal.'),
  15: l('…d6 restrains e4 and prepares …Nbd7.', '…d6 contiene e4 y prepara …Cbd7.'),
  17: l('…Nbd7 supports …c5 and …e5.', '…Cbd7 apoya …c5 y …e5.'),
}
const C5_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: l('dxc5 wins a pawn and opens the d-file for the queen.', 'dxc5 gana un peón y abre la columna d para la dama.'),
  10: MAIN_NOTES[8],
  12: MAIN_NOTES[10],
  14: l('b4! traps the a6 knight and keeps the extra pawn.', '¡b4! atrapa al caballo de a6 y conserva el peón de más.'),
}
const C5_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: l('…c5 challenges d4 and opens the position for the bishop pair.', '…c5 desafía d4 y abre la posición para la pareja de alfiles.'),
  9: MAIN_THEIR[7],
  11: l('…Bxc3+ sells the bishop for structural damage.', '…Axc3+ vende el alfil por daño estructural.'),
  13: l('…Na6 attacks the c5 pawn and prepares …Nxc5.', '…Ca6 ataca el peón c5 y prepara …Cxc5.'),
}
const D5_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: l('cxd5 opens the centre and fixes Black’s d5 pawn.', 'cxd5 abre el centro y fija el peón d5 negro.'),
  10: l('Bg5 pins the f6 knight and fights for e4.', 'Ag5 clava al caballo de f6 y lucha por e4.'),
  12: l('Bh4 keeps the pin after …h6.', 'Ah4 mantiene la clavada tras …h6.'),
  14: l('e3 opens the bishop and prepares Be2.', 'e3 abre el alfil y prepara Ae2.'),
}
const D5_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: l('…d5 grabs the centre and challenges c4.', '…d5 ocupa el centro y desafía c4.'),
  9: l('…exd5 recaptures and keeps a pawn on d5.', '…exd5 recaptura y mantiene un peón en d5.'),
  11: l('…h6 kicks the bishop and asks it to declare.', '…h6 expulsa al alfil y le pide que se declare.'),
  13: l('…O-O: Black castles before the centre opens.', '…O-O: las negras enrocan antes de que se abra el centro.'),
}
const NE4_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: l('Qc2 steps back and keeps the queen active.', 'Dc2 retrocede y mantiene activa a la dama.'),
  14: l('e3! stops …Nxg3 and prepares Be2 without weakening the king.', '¡e3! detiene …Cxg3 y prepara Ae2 sin debilitar al rey.'),
  16: l('Nh3 reroutes the knight to f4, where it challenges the e4 knight.', 'Ch3 reubica el caballo en f4, donde desafía al caballo de e4.'),
  18: l('Be2 develops and prepares Nf4.', 'Ae2 desarrolla y prepara Cf4.'),
}
const NE4_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: MAIN_THEIR[7],
  9: MAIN_THEIR[9],
  11: l('…Ne4 plants the knight in the centre and eyes g3.', '…Ce4 planta el caballo en el centro y mira a g3.'),
  13: l('…f5 supports the knight and starts a kingside build-up.', '…f5 apoya al caballo e inicia una acumulación en el flanco de rey.'),
  15: l('…b6 prepares …Bb7 and keeps the centre flexible.', '…b6 prepara …Ab7 y mantiene flexible el centro.'),
  17: l('…Bb7 develops and pressures e4.', '…Ab7 desarrolla y presiona e4.'),
}

const BEAT_NIMZO_SETUP: Lesson = {
  id: 'beat-nimzo-setup',
  category: 'systems',
  system: 'beat-nimzo',
  level: 1,
  side: 'w',
  title: l('Meet the Nimzo-Indian from move one', 'Enfrenta la Nimzoindia desde la primera jugada'),
  intro: l(
    'The Nimzo-Indian pins your c3 knight and offers a trade: bishop pair for doubled pawns. Your answer is 4.Qc2 and a3: keep the pawns healthy, win the bishop pair, and play on the c-file and in the centre.',
    'La Nimzoindia clava a tu caballo de c3 y ofrece un cambio: pareja de alfiles por peones doblados. Tu respuesta es 4.Dc2 y a3: mantén sanos los peones, gana la pareja de alfiles y juega en la columna c y en el centro.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: MAIN,
      text: l("This is the position you want, the queenside pawns are healthy.", "Esta es la posición que quieres, los peones de dama están sanos."),
      arrows: [...arrows('key', 'c4d5'), ...arrows('route', 'f1e2')],
      marks: [...marks('key', 'c3'), ...marks('key', 'e4')],
    },
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l("Play the Classical 4.Qc2 main line.", "Juega la línea principal Clásica con 4.Dc2.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l('Now from memory. Same line, no arrows.', 'Ahora de memoria. La misma línea, sin flechas.') },
    
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: C5_LINE, notes: C5_NOTES, theirNotes: C5_THEIR, text: l("Black hits with …c5.", "Las negras golpean con …c5.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: C5_LINE, notes: C5_NOTES, theirNotes: C5_THEIR, text: l('The …c5 line from memory.', 'La línea con …c5, de memoria.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: D5_LINE, notes: D5_NOTES, theirNotes: D5_THEIR, text: l('Black plays …d5. From memory: cxd5, Bg5, Bh4, e3.', 'Las negras juegan …d5. De memoria: cxd5, Ag5, Ah4, e3.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: NE4_LINE, notes: NE4_NOTES, theirNotes: NE4_THEIR, text: l("Black plants …Ne4 and pushes …f5.", "Las negras plantan …Ce4 y empujan …f5.") },
    {
      kind: 'concept',
      fen: MAIN,
      text: l("Four Black tries, one White method, Qc2, a3, Qxc3.", "Cuatro intentos negros, un método blanco, Dc2, a3."),
      marks: [...marks('key', 'c3'), ...marks('key', 'b4')],
    },
  ],
}

export const BEAT_NIMZO: Lesson[] = [
  BEAT_NIMZO_SETUP,
  {
    id: 'beat-nimzo-1',
    category: 'systems',
    system: 'beat-nimzo',
    level: 2,
    side: 'w',
    title: l('Nimzo-Indian: the bishop pair and the b4 break', 'Nimzoindia: la pareja de alfiles y la ruptura b4'),
    intro: l(
      'The Nimzo player gives up the bishop pair to damage your pawns. If you keep the pawns healthy, the two bishops become a long-term weapon — and Black’s queenside pawns become targets.',
      'El jugador de la Nimzo entrega la pareja de alfiles para dañar tus peones. Si mantienes sanos los peones, los dos alfiles se vuelven un arma a largo plazo, y los peones de dama negros se vuelven objetivos.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: MAIN,
        text: l("Bishop pair for a good endgame — meet …c5 actively.", "Pareja de alfiles para buen final: responde a …c5 con actividad."),
        arrows: [...arrows('plan', 'd4c5 b2b4'), ...arrows('route', 'c1b2')],
        marks: [...marks('key', 'c5'), ...marks('weak', 'b7')],
      },
      
      
      {
        kind: 'puzzle',
        fen: E3_PUZZLE,
        text: l("Find the quiet move taking the knight's square.", "Encuentra la tranquila que quita la casilla al caballo."),
        moves: uci(E3_PUZZLE, 'e3'),
        why: l("e3! stops …Nxg3 and prepares Be2 and Nh3–f4. The knight on e4 has no safe retreat, and every trade helps the side with the bishop pair.", "¡e3! detiene …Cxg3 y prepara Ae2 y Ch3–f4. El caballo de e4 no tiene retirada segura, y cada cambio ayuda al bando con la pareja de alfiles."),
        arrows: [...arrows('plan', 'e2e3'), ...arrows('threat', 'e4g3')],
      },
      
      
      {
        kind: 'puzzle',
        fen: NH3_PUZZLE,
        text: l("Head the knight for f4, challenge e4.", "Lleva el caballo a f4 y desafía e4."),
        moves: uci(NH3_PUZZLE, 'Nh3'),
        why: l("Nh3! reroutes the knight to f4, where it attacks the e4 knight and supports d5.", "¡Ch3! reubica el caballo en f4, donde ataca al caballo de e4 y apoya d5."),
        arrows: [...arrows('route', 'g1h3 h3f4'), ...arrows('threat', 'e4g3')],
      },
      {
        kind: 'concept',
        fen: after("Nh3 Bb7 b3 c5", NH3_PUZZLE),
        text: l(
          "Nh3! reroutes the knight to f4, where it attacks the e4 knight and supports d5.",
          "¡Ch3! reubica el caballo en f4, donde ataca al caballo de e4 y apoya d5.",
        ),
        arrows: [...arrows('route', 'g1h3 h3f4'), ...arrows('threat', 'e4g3')],
      },
    ],
  },
  {
    id: 'beat-nimzo-2',
    category: 'systems',
    system: 'beat-nimzo',
    level: 3,
    side: 'w',
    title: l('Nimzo traps: the b4 net and the e3 antidote', 'Trampas Nimzo: la red de b4 y el antídoto e3'),
    intro: l(
      'The Nimzo player has two favourite baits: …c5–…Na6 to win the c5 pawn, and …Ne4–…f5 to smother your bishop. Learn the b4 net and the e3 antidote, and both baits become your chances.',
      'El jugador de la Nimzo tiene dos cebos favoritos: …c5–…Ca6 para ganar el peón c5, y …Ce4–…f5 para asfixiar tu alfil. Aprende la red de b4 y el antídoto e3, y ambos cebos se vuelven tus oportunidades.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: C5,
        text: l("Black’s …Na6 looks natural: it attacks c5 and prepares …Nxc5.", "El …Ca6 negro parece natural: ataca c5 y prepara …Cxc5."),
        arrows: [...arrows('plan', 'b2b4'), ...arrows('threat', 'a6c5')],
        marks: marks('weak', 'a6'),
      },
      
      
      {
        kind: 'puzzle',
        fen: B4_PUZZLE,
        text: l("Spring the net — trap the a6 knight.", "Tiende la red: atrapa el caballo de a6."),
        moves: uci(B4_PUZZLE, 'b4'),
        why: l("b4! attacks the knight and defends c5. If …Nxb4, cxb4 wins a piece; if the knight retreats, White is a clean pawn up with the bishop pair.", "¡b4! ataca al caballo y defiende c5. Si …Cxb4, cxb4 gana una pieza; si el caballo retrocede, las blancas tienen un peón limpio de más y la pareja de alfiles."),
        arrows: [...arrows('plan', 'b2b4'), ...arrows('threat', 'a6c5')],
      },
      
      
      {
        kind: 'concept',
        fen: after("b4 b6 cxb6 axb6", B4_PUZZLE),
        text: l("The Nimzo is a positional opening, and its traps are positional too.", "La Nimzo es una apertura posicional, y sus trampas también lo son."),
        marks: [...marks('key', 'b4'), ...marks('key', 'e3')],
      },
    ],
  },
]
