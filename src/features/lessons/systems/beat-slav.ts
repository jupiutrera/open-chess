import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Slav Defense in 10 minutes" (slav__cs54KXnGc-0),
// Rozman "How to Win at Chess" 1–2, "Chess Openings for Beginners", and the Slav chapters
// of Yrjölä/Tella's 1...d6 repertoire (for the Black side of the same structures).
// All teaching text is original.

export const BEAT_SLAV_INFO: SystemInfo = {
  id: 'beat-slav',
  side: 'w',
  family: 'beat',
  counters: 'slav',
  name: { en: 'Beat the Slav', es: 'Contra la Eslava' },
  tagline: {
    en: 'The slow Slav: clamp d5, trade the good bishop, break with e4',
    es: 'La Eslava lenta: fija d5, cambia el buen alfil y rompe con e4',
  },
}

const START = after('')
const MAIN_LINE = 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 cxd5 Qb3 Qb6 Qxb6 axb6 Nc3 e6 Bb5+ Nc6'
const OPEN_LINE = 'd4 d5 c4 c6 Nf3 Nf6 e3 dxc4 Bxc4 e6 O-O c5 Qe2 a6 Rd1 b5 Bb3 Bb7 Nc3'
const SEMI_LINE = 'd4 d5 c4 c6 Nf3 Nf6 e3 e6 Nc3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7 e4'
const SCHLECHTER_LINE = 'd4 d5 c4 c6 Nf3 Nf6 e3 g6 Nc3 Bg7 Be2 O-O O-O Bf5 cxd5 cxd5 Qb3'
const OPEN_PUZZLE = after('d4 d5 c4 c6 Nf3 Nf6 e3 dxc4 Bxc4 e6 O-O c5 Qe2 a6 Rd1 b5 Bb3 Bb7 Nc3 Nbd7')
const PUSH_PUZZLE = after('d4 d5 c4 c6 Nf3 Nf6 e3 dxc4 Bxc4 e6 O-O c5 Qe2 a6 Rd1 b5 Bb3 Bb7 Nc3 Nbd7 e4 b4')
const NE5_PUZZLE = after('d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 cxd5 Qb3 Qb6 Qxb6 axb6 Nc3 e6 Bb5+ Nc6')
const MAIN = after(MAIN_LINE)

const MAIN_NOTES = {
  0: l('d4 takes the centre; every Slav decision is about d5.', 'd4 ocupa el centro; toda decisión eslava gira en torno a d5.'),
  2: l('c4 challenges d5 at once.', 'c4 desafía d5 de inmediato.'),
  4: l('Nf3 develops and supports the e5 and d4 squares.', 'Cf3 desarrolla y apoya las casillas e5 y d4.'),
  6: l('e3 is the slow Slav: solid, low-theory, and it opens the bishop’s road to c4.', 'e3 es la Eslava lenta: sólida, con poca teoría y abre el camino del alfil a c4.'),
  8: l('Trade on d5 while Black’s bishop is on f5; the recapture opens the c-file.', 'Cambia en d5 mientras el alfil negro está en f5; la recaptura abre la columna c.'),
  10: l('Qb3 hits b7 and d5 and forces Black to answer.', 'Db3 ataca b7 y d5 y obliga a las negras a responder.'),
  12: l('Qxb6! removes Black’s active queen and leaves doubled b-pawns.', '¡Dxb6! elimina la dama activa negra y deja peones b doblados.'),
  14: l('Nc3 develops and eyes d5 and e4.', 'Cc3 desarrolla y mira a d5 y e4.'),
  16: l('Bb5+ uses the e6 pawn: the check gains time and pins the c6 knight.', 'Ab5+ aprovecha el peón e6: el jaque gana tiempo y clava al caballo de c6.'),
}
const MAIN_THEIR = {
  1: l('Black guards d5 with c6 — the Slav bodyguard.', 'Las negras defienden d5 con c6: el guardaespaldas eslavo.'),
  3: l('…c6 supports d5 without locking in the light bishop.', '…c6 sostiene d5 sin encerrar al alfil claro.'),
  5: l('…Nf6 develops and hits e4.', '…Cf6 desarrolla y golpea e4.'),
  7: l('…Bf5 gets the bishop outside before …e6.', '…Af5 saca el alfil antes de …e6.'),
  9: l('…cxd5 recaptures and keeps a pawn on d5.', '…cxd5 recaptura y mantiene un peón en d5.'),
  11: l('…Qb6 challenges the queen and eyes b2.', '…Db6 desafía a la dama y mira a b2.'),
  13: l('…axb6 recaptures away from the centre, leaving doubled b-pawns.', '…axb6 recaptura lejos del centro y deja peones b doblados.'),
  15: l('…e6 opens the bishop and prepares …Nc6.', '…e6 abre el alfil y prepara …Cc6.'),
  17: l('…Nc6 blocks the check and develops.', '…Cc6 bloquea el jaque y desarrolla.'),
}
const OPEN_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: l('Bxc4 recaptures with the bishop, aiming at f7.', 'Axc4 recaptura con el alfil, apuntando a f7.'),
  10: l('O-O: king safe before the centre opens.', 'O-O: rey seguro antes de que se abra el centro.'),
  12: l('Qe2 supports e4 and connects the rooks.', 'De2 apoya e4 y conecta las torres.'),
  14: l('Rd1 puts the rook on the d-file and backs d4.', 'Td1 pone la torre en la columna d y respalda d4.'),
  16: l('Bb3 keeps the bishop on the a2–g8 diagonal and avoids …c4.', 'Ab3 mantiene el alfil en la diagonal a2–g8 y evita …c4.'),
  18: l('Nc3 completes development and prepares e4.', 'Cc3 completa el desarrollo y prepara e4.'),
}
const OPEN_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: l('…dxc4 grabs the pawn and frees the position.', '…dxc4 toma el peón y libera la posición.'),
  9: l('…e6 opens the bishop and prepares …c5.', '…e6 abre el alfil y prepara …c5.'),
  11: l('…c5 hits d4 and claims space.', '…c5 golpea d4 y reclama espacio.'),
  13: l('…a6 prepares …b5.', '…a6 prepara …b5.'),
  15: l('…b5 gains queenside space and kicks the bishop.', '…b5 gana espacio en el flanco de dama y expulsa al alfil.'),
  17: l('…Bb7 develops and eyes the long diagonal.', '…Ab7 desarrolla y mira la gran diagonal.'),
}
const SEMI_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: l('Nc3 develops and supports e4.', 'Cc3 desarrolla y apoya e4.'),
  10: l('Bd3 aims at h7 and prepares the e4 break.', 'Ad3 apunta a h7 y prepara la ruptura e4.'),
  12: l('Bxc4 recaptures; the bishop is active on the a2–g8 diagonal.', 'Axc4 recaptura; el alfil está activo en la diagonal a2–g8.'),
  14: l('Bd3 retreats to the diagonal — the e4 break is coming.', 'Ad3 se retira a la diagonal: la ruptura e4 ya viene.'),
  16: l('e4! strikes in the centre before Black finishes …c5.', '¡e4! golpea en el centro antes de que las negras completen …c5.'),
}
const SEMI_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: l('…e6 builds the Semi-Slav triangle.', '…e6 construye el triángulo Semi-Eslavo.'),
  9: l('…Nbd7 supports e5 and c5 and prepares …dxc4.', '…Cbd7 apoya e5 y c5 y prepara …dxc4.'),
  11: l('…dxc4 grabs the pawn.', '…dxc4 toma el peón.'),
  13: l('…b5 gains space and holds c4.', '…b5 gana espacio y sostiene c4.'),
  15: l('…Bb7 develops and pressures e4.', '…Ab7 desarrolla y presiona e4.'),
}
const SCHLECHTER_NOTES = {
  0: MAIN_NOTES[0],
  2: MAIN_NOTES[2],
  4: MAIN_NOTES[4],
  6: MAIN_NOTES[6],
  8: l('Nc3 develops and supports the centre.', 'Cc3 desarrolla y apoya el centro.'),
  10: l('Be2 is flexible and avoids …Bg4 pins.', 'Ae2 es flexible y evita las clavadas …Ag4.'),
  12: l('O-O: king safe before the c-file opens.', 'O-O: rey seguro antes de que se abra la columna c.'),
  14: l('cxd5 opens the c-file and fixes Black’s d5 pawn.', 'cxd5 abre la columna c y fija el peón d5 negro.'),
  16: l('Qb3 hits b7 and d5.', 'Db3 ataca b7 y d5.'),
}
const SCHLECHTER_THEIR = {
  1: MAIN_THEIR[1],
  3: MAIN_THEIR[3],
  5: MAIN_THEIR[5],
  7: l('…g6 prepares the fianchetto.', '…g6 prepara el fianchetto.'),
  9: l('…Bg7 puts the bishop on the long diagonal.', '…Ag7 coloca el alfil en la gran diagonal.'),
  11: l('…O-O: Black castles before committing the centre.', '…O-O: las negras enrocan antes de comprometer el centro.'),
  13: l('…Bf5 gets the bishop outside before …e6.', '…Af5 saca el alfil antes de …e6.'),
  15: l('…cxd5 recaptures and keeps the centre balanced.', '…cxd5 recaptura y mantiene equilibrado el centro.'),
}

const BEAT_SLAV_SETUP: Lesson = {
  id: 'beat-slav-setup',
  category: 'systems',
  system: 'beat-slav',
  level: 1,
  side: 'w',
  title: l('Meet the Slav from move one', 'Enfrenta la Eslava desde la primera jugada'),
  intro: l(
    'The Slav is solid because d5 is guarded by c6 and the light bishop escapes. Your answer is the slow Slav: e3, trade on d5, and make the c-file and the e4 break your weapons. Play it by hand first.',
    'La Eslava es sólida porque d5 está defendido por c6 y el alfil claro escapa. Tu respuesta es la Eslava lenta: e3, cambia en d5 y haz de la columna c y la ruptura e4 tus armas. Juégala primero con tus manos.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: MAIN,
      text: l("This is the position you are aiming for, the queens are off.", "Esta es la posición a la que vas, damas cambiadas."),
      arrows: arrows('key', 'b5c6'),
      marks: [...marks('key', 'd5'), ...marks('weak', 'b6 b7')],
    },
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l("Play the main slow-Slav line.", "Juega la línea principal de la Eslava lenta.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: MAIN_LINE, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l('Now from memory. Same line, no arrows.', 'Ahora de memoria. La misma línea, sin flechas.') },
    
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: OPEN_LINE, notes: OPEN_NOTES, theirNotes: OPEN_THEIR, text: l("Black takes on c4.", "Las negras toman en c4.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: OPEN_LINE, notes: OPEN_NOTES, theirNotes: OPEN_THEIR, text: l('The Open Slav answer from memory.', 'La respuesta contra la Eslava Abierta, de memoria.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: SEMI_LINE, notes: SEMI_NOTES, theirNotes: SEMI_THEIR, text: l("Black builds the Semi-Slav triangle.", "Las negras construyen el triángulo Semi-Eslavo.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: SCHLECHTER_LINE, notes: SCHLECHTER_NOTES, theirNotes: SCHLECHTER_THEIR, text: l("Black fianchettoes with …g6. From memory: Be2, O-O, cxd5, Qb3.", "Las negras fianchettan con …g6.") },
    {
      kind: 'concept',
      fen: MAIN,
      text: l("Four Black set-ups, one White method, e3, trade on d5.", "Cuatro estructuras negras, un método blanco, e3, cambiar en d5."),
      marks: [...marks('key', 'd5'), ...marks('key', 'c4')],
    },
  ],
}

export const BEAT_SLAV: Lesson[] = [
  BEAT_SLAV_SETUP,
  {
    id: 'beat-slav-1',
    category: 'systems',
    system: 'beat-slav',
    level: 2,
    side: 'w',
    title: l('Slav: the c-file and the e4 break', 'Eslava: la columna c y la ruptura e4'),
    intro: l(
      'The Slav’s structure has two soft spots: the d5 pawn is a permanent target, and the b7 pawn is loose once the light bishop leaves. Learn the plans that turn those spots into an advantage.',
      'La estructura eslava tiene dos puntos blandos: el peón d5 es un objetivo permanente y el peón b7 queda suelto cuando el alfil claro sale. Aprende los planes que convierten esos puntos en ventaja.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 cxd5 cxd5 Qb3 Qb6 Qxb6 axb6'),
        text: l("After the queen trade, Black’s b6-pawns are doubled and the d5 pawn is fixed.", "Tras el cambio de damas."),
        arrows: [...arrows('route', 'a1c1'), ...arrows('plan', 'e3e4')],
        marks: [...marks('weak', 'b6'), ...marks('key', 'd5')],
      },
      
      
      {
        kind: 'puzzle',
        fen: OPEN_PUZZLE,
        text: l("Find the central break that punishes the loose d5 pawn.", "Encuentra la ruptura central que castiga el peón d5 suelto."),
        moves: uci(OPEN_PUZZLE, 'e4'),
        why: l("e4! hits d5 and opens the position while Black’s king is still in the centre.", "¡e4! golpea d5 y abre la posición mientras el rey negro sigue en el centro."),
        arrows: arrows('plan', 'e3e4'),
        marks: marks('key', 'd5'),
      },
      
      
      {
        kind: 'puzzle',
        fen: PUSH_PUZZLE,
        text: l("Turn the wing attack into a breakthrough.", "Convierte el ataque de ala en ruptura central."),
        moves: uci(PUSH_PUZZLE, 'e5'),
        why: l("e5! hits the f6 knight and opens the a2–g8 diagonal for your bishop.", "¡e5! golpea al caballo de f6 y abre la diagonal a2–g8 para tu alfil."),
        arrows: arrows('plan', 'e4e5'),
        marks: marks('key', 'f6'),
      },
      {
        kind: 'concept',
        fen: after("e5 c4 Bxc4 bxc3", PUSH_PUZZLE),
        text: l(
          "e5! hits the f6 knight and opens the a2–g8 diagonal for your bishop.",
          "¡e5! golpea al caballo de f6 y abre la diagonal a2–g8 para tu alfil.",
        ),
        arrows: arrows('plan', 'e4e5'),
        marks: marks('key', 'f6'),
      },
    ],
  },
  {
    id: 'beat-slav-2',
    category: 'systems',
    system: 'beat-slav',
    level: 3,
    side: 'w',
    title: l('Slav traps: the b3 bishop and the e5 break', 'Trampas eslavas: el alfil de b3 y la ruptura e5'),
    intro: l(
      'The Slav player’s favourite trick is …b5–…c4, trapping the bishop on b3. Learn to see it coming, step back with Bc2, and then turn the same queenside space into a target with e5.',
      'El truco favorito del jugador eslavo es …b5–…c4, atrapando al alfil en b3. Aprende a verlo venir, retrocede con Ac2 y luego convierte ese mismo espacio de dama en un objetivo con e5.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('d4 d5 c4 c6 Nf3 Nf6 e3 dxc4 Bxc4 e6 O-O c5 Bb3 b5 Nc3'),
        text: l("Black’s …b5 is not just space: it prepares …c4.", "El …b5 negro no es solo espacio: prepara …c4."),
        arrows: [...arrows('threat', 'c5c4'), ...arrows('route', 'b3c2')],
        marks: marks('weak', 'b3'),
      },
      
      
      {
        kind: 'puzzle',
        fen: NE5_PUZZLE,
        text: l("Punish the unguarded square.", "Castiga la casilla indefensa."),
        moves: uci(NE5_PUZZLE, 'Ne5'),
        why: l("Ne5! the knight is supported by d4 and cannot be kicked by …f6 without weakening the king.", "¡Ce5! el caballo está apoyado por d4 y no puede ser expulsado con …f6 sin debilitar al rey."),
        arrows: arrows('key', 'f3e5'),
        marks: marks('key', 'e5'),
      },
      
      
      {
        kind: 'concept',
        fen: after("Ne5 Rc8 Na4 Bd6", NE5_PUZZLE),
        text: l("Two Slav traps, two answers, against …b5–…c4, step back with Bc2 and keep the bishop.", "Dos trampas eslavas, dos respuestas, contra …b5–…c4, retrocede con Ac2 y conserva el alfil."),
        marks: [...marks('key', 'c2'), ...marks('key', 'e5')],
      },
    ],
  },
]
