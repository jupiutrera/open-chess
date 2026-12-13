import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess King's Indian lessons, Smirnov's King's Indian material,
// Silman "How to Reassess Your Chess" (closed centres, space, the King's Indian structure),
// and Rozman "How to Win at Chess" (system openings). All teaching text is original.

export const BEAT_KINGS_INDIAN_INFO: SystemInfo = {
  id: 'beat-kings-indian',
  side: 'w',
  family: 'beat',
  counters: 'kings-indian',
  name: { en: "Beat the King's Indian", es: 'Contra la India de Rey' },
  tagline: {
    en: 'The Classical clamp: d5, Ne1–d3, and a queenside plan before the storm',
    es: 'El candado Clásico: d5, Ce1–d3 y un plan en la dama antes de la tormenta',
  },
}

const START = after('')
const MAIN_LINE = 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 Be3 f5'
const NA6_LINE = 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 Na6 O-O e5 Be3 Ng4 Bg5 f6 Bc1'
const NBD7_LINE = 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 Nbd7 O-O e5 Be3 c6 d5'
const BENONI_LINE = 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 c5 d5 e6 O-O exd5 exd5'
const MAIN = after(MAIN_LINE)
const F3_PUZZLE = after('d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 Be3 f5')
const EXF5_PUZZLE = after('d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 Na6 O-O e5 Be3 Ng4 Bg5 f6 Bc1 f5')
const H3_PUZZLE = after('d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 Na6 O-O e5 Be3 Ng4 Bg5 f6 Bc1 f5 exf5 gxf5')

const MAIN_NOTES = {
  0: l('d4 claims the centre and starts the Classical set-up.', 'd4 ocupa el centro e inicia la estructura Clásica.'),
  2: l('c4 builds the big centre the King’s Indian wants to attack.', 'c4 construye el gran centro que la India de Rey quiere atacar.'),
  4: l('Nc3 supports e4 and controls d5.', 'Cc3 apoya e4 y controla d5.'),
  6: l('e4: both centre pawns together, exactly the target Black dreams of.', 'e4: los dos peones centrales juntos, justo el objetivo con el que sueñan las negras.'),
  8: l('Nf3 develops and protects d4.', 'Cf3 desarrolla y protege d4.'),
  10: l('Be2 is flexible: it avoids …Bg4 and keeps the bishop safe from …Nh5.', 'Ae2 es flexible: evita …Ag4 y mantiene al alfil a salvo de …Ch5.'),
  12: l('O-O: king safe before the centre closes.', 'O-O: rey seguro antes de que se cierre el centro.'),
  14: l('d5! closes the centre and takes c5 and e5 away from Black’s knights.', '¡d5! cierra el centro y les quita c5 y e5 a los caballos negros.'),
  16: l('Ne1 reroutes to d3, where it supports c5 and the queenside.', 'Ce1 se reubica en d3, desde donde apoya c5 y el flanco de dama.'),
  18: l('Be3 takes the long diagonal and prepares f3 and f4.', 'Ae3 ocupa la gran diagonal y prepara f3 y f4.'),
}
const MAIN_THEIR = {
  1: l('…Nf6 controls e4 and develops.', '…Cf6 controla e4 y desarrolla.'),
  3: l('…g6 prepares the fianchetto.', '…g6 prepara el fianchetto.'),
  5: l('…Bg7 puts the bishop on the long diagonal.', '…Ag7 coloca el alfil en la gran diagonal.'),
  7: l('…d6 restrains e5 and prepares …e5.', '…d6 contiene e5 y prepara …e5.'),
  9: l('…O-O: Black castles before the central strike.', '…O-O: las negras enrocan antes del golpe central.'),
  11: l('…e5 is the King’s Indian counterpunch.', '…e5 es el contragolpe de la India de Rey.'),
  13: l('…Nc6 adds pressure to d4.', '…Cc6 añade presión sobre d4.'),
  15: l('…Ne7 reroutes the knight toward f5 and g6.', '…Ce7 reubica el caballo hacia f5 y g6.'),
  17: l('…Nd7 supports the …f5 storm.', '…Cd7 apoya la tormenta …f5.'),
  19: l('…f5 begins Black’s kingside attack.', '…f5 inicia el ataque negro en el flanco de rey.'),
}
const NA6_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: MAIN_NOTES[12],
  14: l('Be3 takes the long diagonal and invites …Ng4.', 'Ae3 ocupa la gran diagonal e invita a …Cg4.'),
  16: l('Bg5! pins the knight and stops …f5 for now.', '¡Ag5! clava al caballo y detiene …f5 por ahora.'),
  18: l('Bc1 retreats calmly; the bishop stays on the h6–c1 diagonal.', 'Ac1 se retira con calma; el alfil sigue en la diagonal h6–c1.'),
}
const NA6_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: MAIN_THEIR[7],
  9: MAIN_THEIR[9],
  11: l('…Na6 keeps the c7 pawn free and prepares …c5 or …Nc5.', '…Ca6 mantiene libre el peón c7 y prepara …c5 o …Cc5.'),
  13: MAIN_THEIR[11],
  15: l('…Ng4 tries to trade the bishop and soften the kingside.', '…Cg4 intenta cambiar el alfil y suavizar el flanco de rey.'),
  17: l('…f6 kicks the bishop and prepares …f5.', '…f6 expulsa al alfil y prepara …f5.'),
}
const NBD7_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: MAIN_NOTES[12],
  14: l('Be3 takes the long diagonal and watches d4.', 'Ae3 ocupa la gran diagonal y vigila d4.'),
  16: l('d5! closes the centre before Black can play …c6 and …b5.', '¡d5! cierra el centro antes de que las negras jueguen …c6 y …b5.'),
}
const NBD7_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: MAIN_THEIR[7],
  9: MAIN_THEIR[9],
  11: l('…Nbd7 keeps the c7 pawn free and supports …e5.', '…Cbd7 mantiene libre el peón c7 y apoya …e5.'),
  13: MAIN_THEIR[11],
  15: l('…c6 prepares …b5 and …Qc7.', '…c6 prepara …b5 y …Dc7.'),
}
const BENONI_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: MAIN_NOTES[8],
  10: MAIN_NOTES[10],
  12: l('d5! grabs space and stops …e5 for good.', '¡d5! gana espacio y detiene …e5 para siempre.'),
  14: l('O-O: king safe before the pawns come off.', 'O-O: rey seguro antes de que se cambien los peones.'),
  16: l('exd5 recaptures with the e-pawn and keeps a mobile centre.', 'exd5 recaptura con el peón e y mantiene un centro móvil.'),
}
const BENONI_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: MAIN_THEIR[7],
  9: MAIN_THEIR[9],
  11: l('…c5 challenges d4 and heads for a Benoni structure.', '…c5 desafía d4 y se dirige a una estructura Benoni.'),
  13: l('…e6 prepares …exd5 and …Re8.', '…e6 prepara …exd5 y …Te8.'),
  15: l('…exd5 opens the e-file and fixes the centre.', '…exd5 abre la columna e y fija el centro.'),
}

const BEAT_KID_SETUP: Lesson = {
  id: 'beat-kings-indian-setup',
  category: 'systems',
  system: 'beat-kings-indian',
  level: 1,
  side: 'w',
  title: l("Meet the King's Indian from move one", 'Enfrenta la India de Rey desde la primera jugada'),
  intro: l(
    'The King’s Indian gives you the centre and then attacks it. Your answer is the Classical clamp: d5 closes the position, Ne1–d3 reroutes the knight, and your queenside plan starts before Black’s storm arrives.',
    'La India de Rey te cede el centro y luego lo ataca. Tu respuesta es el candado Clásico: d5 cierra la posición, Ce1–d3 reubica el caballo y tu plan en el flanco de dama empieza antes de que llegue la tormenta negra.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: MAIN,
      text: l("This is the Classical clamp, the centre is closed, your knight is heading to d3.", "Este es el candado Clásico, el centro está cerrado."),
      arrows: [...arrows('route', 'f3e1 e1d3'), ...arrows('plan', 'b2b4 a2a4')],
      marks: [...marks('key', 'd5'), ...marks('key', 'd3')],
    },
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l("Play the Classical main line.", "Juega la línea principal Clásica.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l('Now from memory. Same clamp, no arrows.', 'Ahora de memoria. El mismo candado, sin flechas.') },
    
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: NA6_LINE, notes: NA6_NOTES, theirNotes: NA6_THEIR, text: l("Black plays …Na6 and …Ng4.", "Las negras juegan …Ca6 y …Cg4.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: NA6_LINE, notes: NA6_NOTES, theirNotes: NA6_THEIR, text: l('The …Na6 line from memory.', 'La línea con …Ca6, de memoria.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: NBD7_LINE, notes: NBD7_NOTES, theirNotes: NBD7_THEIR, text: l("Black keeps the c-pawn free with …Nbd7.", "Las negras mantienen libre el peón c con …Cbd7.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: BENONI_LINE, notes: BENONI_NOTES, theirNotes: BENONI_THEIR, text: l("Black chooses …c5 and a Benoni structure.", "Las negras eligen …c5 y una estructura Benoni.") },
    {
      kind: 'concept',
      fen: MAIN,
      text: l("Four Black set-ups, one White idea, close the centre with d5.", "Cuatro estructuras negras, una idea blanca, cerrar el centro con d5."),
      marks: [...marks('key', 'd5'), ...marks('key', 'c5')],
    },
  ],
}

export const BEAT_KINGS_INDIAN: Lesson[] = [
  BEAT_KID_SETUP,
  {
    id: 'beat-kings-indian-1',
    category: 'systems',
    system: 'beat-kings-indian',
    level: 2,
    side: 'w',
    title: l("King's Indian: the queenside plan", 'India de Rey: el plan de dama'),
    intro: l(
      'Once the centre is closed, the game is a race: Black storms the kingside, you break through on the queenside. Learn the moves that make your side of the race faster.',
      'Con el centro cerrado, la partida es una carrera: las negras asaltan el flanco de rey y tú rompes por el flanco de dama. Aprende las jugadas que hacen más rápida tu parte de la carrera.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: MAIN,
        text: l("Black’s coming plan is …f5–…f4 and a kingside avalanche.", "El plan negro que viene es …f5–…f4 y una avalancha en el flanco de rey."),
        arrows: [...arrows('plan', 'b2b4 a2a4'), ...arrows('threat', 'f5f4')],
        marks: [...marks('key', 'c5'), ...marks('weak', 'b7')],
      },
      
      {
        kind: 'puzzle',
        fen: F3_PUZZLE,
        text: l("Stop …f4 and prepare for the storm.", "Detén …f4 y prepárate para la tormenta."),
        moves: uci(F3_PUZZLE, 'f3'),
        why: l("f3! is the quiet move that takes …f4 away. If Black pushes anyway, exf5 opens the centre while Black’s king is committed to the kingside.", "¡f3! es la jugada tranquila que le quita …f4. Si las negras empujan igual, exf5 abre el centro mientras el rey negro está comprometido en el flanco de rey."),
        arrows: [...arrows('plan', 'f2f3'), ...arrows('threat', 'f5f4')],
        marks: marks('key', 'f3'),
      },
      
      
      {
        kind: 'puzzle',
        fen: H3_PUZZLE,
        text: l("Find the move that wins the knight on g4.", "Encuentra la jugada que gana el caballo de g4."),
        moves: uci(H3_PUZZLE, 'h3'),
        why: l("h3! attacks the knight on g4, and the knight has no good square: …Nf6 walks into e5, …Nh6 is met by Bxh6, and …Ne5 is met by dxe5.", "¡h3! ataca al caballo de g4, y el caballo no tiene buena casilla: …Cf6 cae en e5, …Ch6 recibe Axh6 y …Ce5 recibe dxe5."),
        arrows: arrows('threat', 'h2h3'),
        marks: marks('key', 'g4'),
      },
      {
        kind: 'concept',
        fen: after("h3 exd4 Bg5 Qd7", H3_PUZZLE),
        text: l(
          "h3 traps the g4 knight — no good square.",
          "h3 atrapa el caballo de g4: sin casilla buena.",
        ),
        arrows: arrows('threat', 'h2h3'),
        marks: marks('key', 'g4'),
      },
    ],
  },
  {
    id: 'beat-kings-indian-2',
    category: 'systems',
    system: 'beat-kings-indian',
    level: 3,
    side: 'w',
    title: l("King's Indian traps: the f5 storm and the stranded knight", "Trampas de la India de Rey: la tormenta f5 y el caballo varado"),
    intro: l(
      'The King’s Indian player wants you to panic when …f5 arrives. Learn the two calm answers — exf5 and h3 — and the storm turns into a target.',
      'El jugador de la India de Rey quiere que entres en pánico cuando llega …f5. Aprende las dos respuestas tranquilas —exf5 y h3— y la tormenta se convierte en un objetivo.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 Na6 O-O e5 Be3 Ng4 Bg5 f6 Bc1 f5'),
        text: l("Black has spent three moves on …Ng4, …f6 and …f5 to break your kingside.", "Las negras han gastado tres jugadas en …Cg4."),
        arrows: arrows('threat', 'f5f4'),
        marks: marks('weak', 'g4'),
      },
      
      
      {
        kind: 'puzzle',
        fen: EXF5_PUZZLE,
        text: l("Find the calm capture that turns the storm against him.", "Encuentra la captura tranquila que vuelve la tormenta contra ellas."),
        moves: uci(EXF5_PUZZLE, 'exf5'),
        why: l("exf5! opens the centre while Black’s king is still the main target.", "¡exf5! abre el centro mientras el rey negro sigue siendo el objetivo principal."),
        arrows: arrows('plan', 'e4f5'),
        marks: marks('key', 'g4'),
      },
      
      
      {
        kind: 'concept',
        fen: after("exf5 Bxf5 h3 Nf6", EXF5_PUZZLE),
        text: l("Two answers to the storm, f3 stops …f4.", "Dos respuestas a la tormenta, f3 detiene …f4."),
        marks: [...marks('key', 'd5'), ...marks('key', 'f3')],
      },
    ],
  },
]
