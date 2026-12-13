import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: Yrjölä & Tella, "An Explosive Chess Opening Repertoire for Black"
// (the Pirc chapters: the Austrian Attack with ...c5, the ...c6/...b5 set-ups, and Black's
// plans against 4.g3 and 4.Be3), plus "Chess Openings for Beginners". All teaching text is original.

export const BEAT_PIRC_INFO: SystemInfo = {
  id: 'beat-pirc',
  side: 'w',
  family: 'beat',
  counters: 'pirc',
  name: { en: 'Beat the Pirc', es: 'Contra la Pirc' },
  tagline: {
    en: 'The Fianchetto Pirc: g3, h3 and e5 — take the centre before Black does',
    es: 'La Pirc fianchetto: g3, h3 y e5, toma el centro antes que las negras',
  },
}

const START = after('')
const MAIN_LINE = 'e4 d6 d4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O Nge2 e5 O-O Nc6 h3 Re8 Be3 exd4 Nxd4'
const C6B5_LINE = 'e4 d6 d4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O Nge2 c6 O-O b5'
const BG4_LINE = 'e4 d6 d4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O Nge2 Bg4 h3 Bxe2 Qxe2'
const NBD7_LINE = 'e4 d6 d4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O Nge2 e5 O-O Nbd7 h3'
const MAIN = after(MAIN_LINE)
const C6B5 = after(C6B5_LINE)
const D5_PUZZLE = after('e4 d6 d4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O Nge2 e5 O-O Nc6 h3 Re8')
const E5_B5_PUZZLE = after('e4 d6 d4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O Nge2 c6 O-O b5')
const E5_BG4_PUZZLE = after('e4 d6 d4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O Nge2 Bg4')

const MAIN_NOTES = {
  0: l('e4 claims the centre and starts the Fianchetto Pirc.', 'e4 ocupa el centro e inicia la Pirc fianchetto.'),
  2: l('d4 builds the big centre Black wants to attack.', 'd4 construye el gran centro que las negras quieren atacar.'),
  4: l('Nc3 supports e4 and controls d5.', 'Cc3 apoya e4 y controla d5.'),
  6: l('g3 prepares Bg2 — the bishop that will own the long diagonal.', 'g3 prepara Ag2: el alfil que dominará la gran diagonal.'),
  8: l('Bg2 takes the long diagonal and eyes e4 and d5.', 'Ag2 ocupa la gran diagonal y mira a e4 y d5.'),
  10: l('Nge2 develops without blocking the c-pawn or the bishop.', 'Cge2 desarrolla sin bloquear el peón c ni el alfil.'),
  12: l('O-O: king safe before the centre opens.', 'O-O: rey seguro antes de que se abra el centro.'),
  14: l('h3 stops …Bg4 and prepares Be3.', 'h3 detiene …Ag4 y prepara Ae3.'),
  16: l('Be3 takes the long diagonal and prepares the d4–d5 clamp.', 'Ae3 ocupa la gran diagonal y prepara el candado d4–d5.'),
  18: l('Nxd4 recaptures with the knight and keeps the centre mobile.', 'Cxd4 recaptura con el caballo y mantiene móvil el centro.'),
}
const MAIN_THEIR = {
  1: l('…d6 keeps the first move flexible.', '…d6 mantiene flexible la primera jugada.'),
  3: l('…Nf6 controls e4 and develops.', '…Cf6 controla e4 y desarrolla.'),
  5: l('…g6 prepares the fianchetto.', '…g6 prepara el fianchetto.'),
  7: l('…Bg7 puts the bishop on the long diagonal.', '…Ag7 coloca el alfil en la gran diagonal.'),
  9: l('…O-O: Black castles before the central strike.', '…O-O: las negras enrocan antes del golpe central.'),
  11: l('…e5 is the Pirc counterpunch.', '…e5 es el contragolpe de la Pirc.'),
  13: l('…Nc6 adds pressure to d4.', '…Cc6 añade presión sobre d4.'),
  15: l('…Re8 supports …e5 and prepares …Bf8.', '…Te8 apoya …e5 y prepara …Af8.'),
  17: l('…exd4 opens the e-file and challenges the centre.', '…exd4 abre la columna e y desafía el centro.'),
}
const C6B5_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: MAIN_NOTES[12],
}
const C6B5_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: MAIN_THEIR[7],
  9: MAIN_THEIR[9],
  11: l('…c6 prepares …b5 and …Qc7.', '…c6 prepara …b5 y …Dc7.'),
  13: l('…b5 grabs queenside space and prepares …b4.', '…b5 gana espacio en el flanco de dama y prepara …b4.'),
}
const BG4_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: l('h3 asks the bishop to declare before it can pin the knight.', 'h3 le pide al alfil que se declare antes de que pueda clavar al caballo.'),
  14: l('Qxe2 recaptures with the queen and keeps the centre intact.', 'Dxe2 recaptura con la dama y mantiene intacto el centro.'),
}
const BG4_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: MAIN_THEIR[7],
  9: MAIN_THEIR[9],
  11: l('…Bg4 pins the f3 knight and eyes d4.', '…Ag4 clava al caballo de f3 y mira a d4.'),
  13: l('…Bxe2 trades the bishop for the knight.', '…Axe2 cambia el alfil por el caballo.'),
}
const NBD7_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: MAIN_NOTES[12],
  14: MAIN_NOTES[14],
}
const NBD7_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: MAIN_THEIR[7],
  9: MAIN_THEIR[9],
  11: MAIN_THEIR[11],
  13: l('…Nbd7 supports …e5 and keeps the c-pawn free.', '…Cbd7 apoya …e5 y mantiene libre el peón c.'),
}

const BEAT_PIRC_SETUP: Lesson = {
  id: 'beat-pirc-setup',
  category: 'systems',
  system: 'beat-pirc',
  level: 1,
  side: 'w',
  title: l('Meet the Pirc from move one', 'Enfrenta la Pirc desde la primera jugada'),
  intro: l(
    'The Pirc lets you build a big centre and then attacks it. Your answer is the Fianchetto Pirc: g3, Bg2, Nge2, h3 and Be3 — a flexible clamp that keeps the centre strong and the long diagonal yours.',
    'La Pirc te deja construir un gran centro y luego lo ataca. Tu respuesta es la Pirc fianchetto: g3, Ag2, Cge2, h3 y Ae3, un candado flexible que mantiene fuerte el centro y tuya la gran diagonal.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: MAIN,
      text: l("This is the Fianchetto clamp, the bishop on g2 rakes the long diagonal.", "Este es el candado fianchetto, el alfil de g2 barre la gran diagonal."),
      arrows: [...arrows('key', 'g2a8'), ...arrows('plan', 'd4d5')],
      marks: [...marks('key', 'd5'), ...marks('weak', 'e5')],
    },
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l("Play the Fianchetto main line.", "Juega la línea principal fianchetto.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l('Now from memory. Same clamp, no arrows.', 'Ahora de memoria. El mismo candado, sin flechas.') },
    
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: C6B5_LINE, notes: C6B5_NOTES, theirNotes: C6B5_THEIR, text: l("Black plays …c6 and …b5.", "Las negras juegan …c6 y …b5.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: C6B5_LINE, notes: C6B5_NOTES, theirNotes: C6B5_THEIR, text: l('The …c6/…b5 line from memory.', 'La línea con …c6/…b5, de memoria.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: BG4_LINE, notes: BG4_NOTES, theirNotes: BG4_THEIR, text: l('Black pins with …Bg4. From memory: h3, Qxe2.', 'Las negras clavan con …Ag4. De memoria: h3, Dxe2.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: NBD7_LINE, notes: NBD7_NOTES, theirNotes: NBD7_THEIR, text: l("Black keeps the c-pawn free with …Nbd7.", "Las negras mantienen libre el peón c con …Cbd7.") },
    {
      kind: 'concept',
      fen: MAIN,
      text: l("Four Black set-ups, one White method: g3, Bg2, Nge2, h3 and Be3.", "Cuatro estructuras negras, un método blanco: g3, Ag2, Cge2, h3 y Ae3."),
      marks: [...marks('key', 'd5'), ...marks('key', 'g2')],
    },
  ],
}

export const BEAT_PIRC: Lesson[] = [
  BEAT_PIRC_SETUP,
  {
    id: 'beat-pirc-1',
    category: 'systems',
    system: 'beat-pirc',
    level: 2,
    side: 'w',
    title: l('Pirc: the centre clamp and the long diagonal', 'Pirc: el candado central y la gran diagonal'),
    intro: l(
      'The Pirc player wants you to overextend the centre so it can be attacked. Your plans are the opposite: keep the centre solid, clamp with d5, and use the long diagonal and the queenside.',
      'El jugador de la Pirc quiere que extiendas demasiado el centro para poder atacarlo. Tus planes son lo contrario: mantener sólido el centro, fijarlo con d5 y usar la gran diagonal y el flanco de dama.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: MAIN,
        text: l("Black's central break has been met, and the centre is still yours.", "La ruptura central de Negras ya fue respondida, y el centro sigue siendo tuyo."),
        arrows: [...arrows('plan', 'd4d5'), ...arrows('key', 'g2a8')],
        marks: [...marks('key', 'd5'), ...marks('weak', 'c6')],
      },
      
      {
        kind: 'puzzle',
        fen: D5_PUZZLE,
        text: l("Find the move that clamps the centre for good.", "Encuentra la jugada que fija el centro para siempre."),
        moves: uci(D5_PUZZLE, 'd5'),
        why: l("d5! takes c5 and e5 away from both knights and fixes the centre. Black’s …e5 break is gone, and the bishop on g2 now looks straight at Black’s queenside.", "¡d5! les quita c5 y e5 a ambos caballos y fija el centro."),
        arrows: arrows('plan', 'd4d5'),
        marks: marks('key', 'd5'),
      },
      
      
      {
        kind: 'puzzle',
        fen: E5_B5_PUZZLE,
        text: l("Find the move that opens the centre before …b4 arrives.", "Encuentra la jugada que abre el centro ante …b4."),
        moves: uci(E5_B5_PUZZLE, 'e5'),
        why: l("e5! hits the f6 knight and opens the centre while Black’s king is committed to the kingside.", "¡e5! golpea al caballo de f6 y abre el centro mientras el rey negro está comprometido en el flanco de rey."),
        arrows: [...arrows('plan', 'e4e5'), ...arrows('threat', 'e5f6')],
      },
      {
        kind: 'concept',
        fen: after("e5 Nfd7 exd6 exd6", E5_B5_PUZZLE),
        text: l(
          "e5 hits f6 and opens the centre.",
          "e5 golpea f6 y abre el centro.",
        ),
        arrows: [...arrows('plan', 'e4e5'), ...arrows('threat', 'e5f6')],
      },
    ],
  },
  {
    id: 'beat-pirc-2',
    category: 'systems',
    system: 'beat-pirc',
    level: 3,
    side: 'w',
    title: l('Pirc traps: the b5 push and the Bg4 pin', 'Trampas de la Pirc: el empuje b5 y la clavada Ag4'),
    intro: l(
      'The Pirc player’s two favourite baits are …b5–…b4 and …Bg4. Both look active, and both leave the centre undefended. Learn the e5 reply and the h3 answer.',
      'Los dos cebos favoritos del jugador de la Pirc son …b5–…b4 y …Ag4. Ambos parecen activos y ambos dejan indefenso el centro. Aprende la respuesta e5 y el antídoto h3.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: C6B5,
        text: l("Black’s …b5 is a wing attack with a hidden cost.", "El …b5 negro es un ataque de flanco con un coste oculto."),
        arrows: [...arrows('threat', 'b5b4'), ...arrows('plan', 'e4e5')],
        marks: [...marks('key', 'f6'), ...marks('weak', 'b5')],
      },
      
      
      {
        kind: 'puzzle',
        fen: E5_B5_PUZZLE,
        text: l('Punish …b5 with the central break.', 'Castiga …b5 con la ruptura central.'),
        moves: uci(E5_B5_PUZZLE, 'e5'),
        why: l(
          'e5! wins a piece or the centre. If …b4, exf6 wins the knight; if …dxe5, dxe5 hits the queen; if the knight retreats, d5 falls and White is winning.',
          '¡e5! gana una pieza o el centro. Si …b4, exf6 gana el caballo; si …dxe5, dxe5 golpea a la dama; si el caballo retrocede, d5 cae y las blancas ganan.',
        ),
        arrows: [...arrows('plan', 'e4e5'), ...arrows('threat', 'e5f6')],
      },
      
      {
        kind: 'puzzle',
        fen: E5_BG4_PUZZLE,
        text: l("Find the central break that punishes the pin.", "Encuentra la ruptura central que castiga la clavada."),
        moves: uci(E5_BG4_PUZZLE, 'e5'),
        why: l("e5! hits the f6 knight and opens the centre. Black’s bishop is on g4, far from the queenside, and the pin on f3 does not stop the pawn.", "¡e5! golpea al caballo de f6 y abre el centro. El alfil negro está en g4, lejos del flanco de dama, y la clavada en f3 no detiene al peón."),
        arrows: [...arrows('plan', 'e4e5'), ...arrows('threat', 'e5f6')],
      },
      
      {
        kind: 'concept',
        fen: after("e5 Ne8 Bxb7 Nd7", E5_BG4_PUZZLE),
        text: l("e5 opens the centre — Black's pieces are uncoordinated.", "e5 abre el centro: las piezas negras están descoordinadas."),
        marks: [...marks('key', 'e5'), ...marks('key', 'd5')],
      },
    ],
  },
]
