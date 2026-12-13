import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Learn the French Defense" (french__5pec-u6PSvA),
// Rozman "How to Win at Chess" 1–2 (pawn chains, the bad bishop, the IQP),
// Silman "Reassess Your Chess" (imbalances), "Chess Openings for Beginners",
// and Ochess trap notes (Qa5+ fork, Qe4 double attack). All teaching text is original.

const START = after('')

// The Tarrasch: 3.Nd2 sidesteps the Winawer pin, keeps c3 free for the pawn and
// supports e4. Black's ...c5 break is met by trading on d5 and pressuring the IQP.
const MAIN = 'e4 e6 d4 d5 Nd2 c5 Ngf3 Nc6 exd5 exd5 Bb5 Bd6 dxc5 Bxc5 O-O Nge7 Nb3 Bd6'
const MAIN_NOTES = {
  0: l('Take the centre; the French will hit d4, so e4 must be ready to advance.', 'Ocupa el centro; la Francesa golpeará d4, así que e4 debe estar listo para avanzar.'),
  2: l('Build the big centre before Black’s …c5 hits it.', 'Construye el gran centro antes de que …c5 lo golpee.'),
  4: l('The Tarrasch knight: it supports e4, keeps c3 free for the pawn, and dodges the …Bb4 pin.', 'El caballo Tarrasch: apoya e4, deja c3 libre para el peón y evita la clavada …Ab4.'),
  6: l('The second knight supports d4 and prepares e5 if Black allows it.', 'El segundo caballo apoya d4 y prepara e5 si las negras lo permiten.'),
  8: l('Trade on d5: Black’s pawn leaves the centre and d5 becomes the target.', 'Cambia en d5: el peón negro deja el centro y d5 se vuelve el objetivo.'),
  10: l('The bishop pins the c6 knight and pressures the d5 pawn.', 'El alfil clava al caballo de c6 y presiona el peón de d5.'),
  12: l('Take the c5 pawn: Black’s bishop must recapture and d5 is left isolated.', 'Toma el peón de c5: el alfil negro debe recapturar y d5 queda aislado.'),
  14: l('Castle before opening the position; the king must be safe for the middlegame.', 'Enroca antes de abrir la posición; el rey debe estar seguro para el medio juego.'),
  16: l('The knight steps aside and eyes c5/d4; the bishop on c5 is the target.', 'El caballo se aparta y mira c5/d4; el alfil de c5 es el objetivo.'),
}
const MAIN_THEIR = {
  1: l('Black prepares …d5 and keeps the c8 bishop behind the chain for now.', 'Las negras preparan …d5 y dejan por ahora el alfil de c8 detrás de la cadena.'),
  3: l('Black claims the centre and challenges e4.', 'Las negras ocupan el centro y desafían e4.'),
  5: l('Black hits the base of your centre immediately — the French’s main break.', 'Las negras golpean de inmediato la base de tu centro: la ruptura principal francesa.'),
  7: l('Black develops and adds a second attacker to d5/d4.', 'Las negras desarrollan y añaden un segundo atacante a d5/d4.'),
  9: l('Black recaptures with the pawn, keeping a central pawn but leaving d5 alone.', 'Las negras recapturan con el peón y conservan un peón central, pero dejan d5 solo.'),
  11: l('Black develops actively and eyes h2; the bishop also supports …c5 ideas.', 'Las negras desarrollan activamente y miran h2; el alfil también apoya ideas de …c5.'),
  13: l('Black recaptures toward the centre and accepts an isolated d5 pawn.', 'Las negras recapturan hacia el centro y aceptan un peón de d5 aislado.'),
  15: l('Black develops the knight toward f5/g6, where it can blockade or attack d4.', 'Las negras llevan el caballo hacia f5/g6, donde puede bloquear o atacar d4.'),
  17: l('Black drops the bishop back, keeping it on the a7–g1 diagonal.', 'Las negras retiran el alfil y lo mantienen en la diagonal a7–g1.'),
}

const NF6 = 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3 Bd6 O-O O-O'
const NF6_NOTES = {
  0: l('e4: the French starts the same way.', 'e4: la Francesa empieza igual.'),
  2: l('d4 builds the centre before …c5 arrives.', 'd4 construye el centro antes de que llegue …c5.'),
  4: l('Nd2: the Tarrasch knight, ready to support e4.', 'Cd2: el caballo Tarrasch, listo para apoyar e4.'),
  6: l('The pawn takes space and kicks the f6 knight; the chain points at d6.', 'El peón gana espacio y expulsa al caballo de f6; la cadena apunta a d6.'),
  8: l('The bishop eyes h7 and supports the e5 pawn.', 'El alfil mira h7 y apoya el peón de e5.'),
  10: l('c3 supports d4 and prepares to meet …cxd4 with cxd4.', 'c3 apoya d4 y prepara responder a …cxd4 con cxd4.'),
  12: l('The knight heads for f4/g3 and supports d4; it also clears c1 for the bishop.', 'El caballo va hacia f4/g3 y apoya d4; también despeja c1 para el alfil.'),
  14: l('Recapture: d4 is now the base of the chain and the c-file opens.', 'Recaptura: d4 es ahora la base de la cadena y se abre la columna c.'),
  16: l('Take on f6: Black’s …f6 break is answered by opening the e-file.', 'Toma en f6: la ruptura …f6 negra se responde abriendo la columna e.'),
  18: l('The knight returns to f3, covering d4 and attacking the backward e6/d6 pawns.', 'El caballo vuelve a f3, cubre d4 y ataca los peones retrasados de e6/d6.'),
  20: l('Castle: the king leaves the centre before the position opens.', 'Enroca: el rey sale del centro antes de que se abra la posición.'),
}
const NF6_THEIR = {
  1: l('Black prepares …d5.', 'Las negras preparan …d5.'),
  3: l('Black claims the centre.', 'Las negras ocupan el centro.'),
  5: l('Black develops and attacks e4, inviting you to advance or defend.', 'Las negras desarrollan y atacan e4, invitándote a avanzar o defender.'),
  7: l('Black retreats the knight and prepares …c5 against your chain.', 'Las negras retiran el caballo y preparan …c5 contra tu cadena.'),
  9: l('Black hits the base of the chain: the standard French counter.', 'Las negras golpean la base de la cadena: el contraataque francés estándar.'),
  11: l('Black adds a second attacker to d4.', 'Las negras añaden un segundo atacante a d4.'),
  13: l('Black trades on d4 to loosen the chain.', 'Las negras cambian en d4 para aflojar la cadena.'),
  15: l('Black attacks the head of the chain with the second French break.', 'Las negras atacan la cabeza de la cadena con la segunda ruptura francesa.'),
  17: l('Black recaptures and challenges your e5 pawn.', 'Las negras recapturan y desafían tu peón de e5.'),
  19: l('Black develops and eyes h2, preparing to castle.', 'Las negras desarrollan y miran h2, preparando el enroque.'),
  21: l('Black castles; the race between the two kings begins.', 'Las negras enrocan; empieza la carrera entre los dos reyes.'),
}

const RUB = 'e4 e6 d4 d5 Nd2 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 Bd3 Be7 O-O O-O'
const RUB_NOTES = {
  0: l('e4.', 'e4.'),
  2: l('d4 claims the centre.', 'd4 ocupa el centro.'),
  4: l('Nd2 keeps the Tarrasch shape.', 'Cd2 mantiene la estructura Tarrasch.'),
  6: l('Recapture: the knight on e4 is active and the e-file is open.', 'Recaptura: el caballo de e4 está activo y la columna e está abierta.'),
  8: l('Develop and cover d4/e5; the knight also prepares Nxf6+.', 'Desarrolla y cubre d4/e5; el caballo también prepara Cxf6+.'),
  10: l('Trade the knight: Black’s recapture leaves the e-file and d5 as targets.', 'Cambia el caballo: la recaptura negra deja la columna e y d5 como objetivos.'),
  12: l('The bishop takes the b1–h7 diagonal and eyes the kingside.', 'El alfil ocupa la diagonal b1–h7 y mira al flanco de rey.'),
  14: l('Castle and connect the rooks.', 'Enroca y conecta las torres.'),
}
const RUB_THEIR = {
  1: l('Black prepares …d5.', 'Las negras preparan …d5.'),
  3: l('Black claims the centre.', 'Las negras ocupan el centro.'),
  5: l('Black takes the e4 pawn, the French’s central trade.', 'Las negras toman el peón de e4, el cambio central francés.'),
  7: l('Black develops and prepares …Ngf6 to challenge the e4 knight.', 'Las negras desarrollan y preparan …Cgf6 para desafiar al caballo de e4.'),
  9: l('Black develops and attacks e4 again.', 'Las negras desarrollan y atacan e4 de nuevo.'),
  11: l('Black recaptures with the knight, keeping the structure intact.', 'Las negras recapturan con el caballo y mantienen intacta la estructura.'),
  13: l('Black develops and prepares to castle.', 'Las negras desarrollan y preparan el enroque.'),
  15: l('Black castles; the position is symmetrical but your bishop is more active.', 'Las negras enrocan; la posición es simétrica pero tu alfil es más activo.'),
}

const CXD4 = 'e4 e6 d4 d5 Nd2 c5 Ngf3 cxd4 Nxd4 dxe4 Nxe4 Nf6 Nxf6+ Qxf6 Nb5'
const CXD4_NOTES = {
  0: l('e4.', 'e4.'),
  2: l('d4.', 'd4.'),
  4: l('Nd2.', 'Cd2.'),
  6: l('The second knight supports d4.', 'El segundo caballo apoya d4.'),
  8: l('Recapture: the knight on d4 is a rock, and …dxe4 will not win a pawn.', 'Recaptura: el caballo de d4 es una roca, y …dxe4 no ganará un peón.'),
  10: l('Recapture: the knight on e4 hits f6 and d6.', 'Recaptura: el caballo de e4 golpea f6 y d6.'),
  12: l('Trade before Black untangles; the queen recapture blocks the d8–h4 diagonal.', 'Cambia antes de que las negras se desenreden; la recaptura de dama bloquea la diagonal d8–h4.'),
  14: l('The knight heads for c7/d6 and steps away from …Qe5 ideas.', 'El caballo apunta a c7/d6 y se aparta de las ideas …De5.'),
}
const CXD4_THEIR = {
  1: l('Black prepares …d5.', 'Las negras preparan …d5.'),
  3: l('Black claims the centre.', 'Las negras ocupan el centro.'),
  5: l('Black hits d4 at once.', 'Las negras golpean d4 de inmediato.'),
  7: l('Black trades on d4 to open the c-file and free the position.', 'Las negras cambian en d4 para abrir la columna c y liberar la posición.'),
  9: l('Black takes the e4 pawn, hoping the knight recapture leaves d4 loose.', 'Las negras toman el peón de e4, esperando que la recaptura del caballo deje d4 flojo.'),
  11: l('Black develops and attacks e4.', 'Las negras desarrollan y atacan e4.'),
  13: l('Black recaptures with the queen, keeping the pawns intact but exposing the queen.', 'Las negras recapturan con la dama: conservan los peones pero exponen a la dama.'),
}

const MAIN_FEN = after(MAIN)
const FR_TRAP = after('e4 e6 d4 d5 Nd2 c5 Ngf3 cxd4 Nxd4 dxe4 Nxe4 Nf6 Bg5')
const FR_QE4 = after('e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Nbd7 Bd3 Be7 Nxf6+ Nxf6 Nf3 O-O Qe2 b6 Bxf6 Bxf6')
const FR_IQP = after('e4 e6 d4 d5 Nd2 c5 Ngf3 Nc6 exd5 exd5 Bb5')

const BEAT_FRENCH_SETUP: Lesson = {
  id: 'beat-french-setup',
  category: 'systems',
  system: 'beat-french',
  level: 1,
  side: 'w',
  title: l('Beat the French: the Tarrasch from move one', 'Contra la Francesa: el Tarrasch desde la primera jugada'),
  intro: l(
    'The French builds a wall and hits d4 with …c5. You answer with the Tarrasch: 3.Nd2 supports e4, keeps c3 free and sidesteps the …Bb4 pin. Play the main lines by hand, then from memory.',
    'La Francesa construye un muro y golpea d4 con …c5. Tú respondes con el Tarrasch: 3.Cd2 apoya e4, deja c3 libre y evita la clavada …Ab4. Juega las líneas principales con tus manos y luego de memoria.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: MAIN_FEN,
      text: l("Your target, a knight on d4, a bishop on b5.", "Tu objetivo, un caballo en d4."),
      marks: marks('key', 'd4 d5'),
      arrows: arrows('key', 'b5d7 f3d4'),
    },
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: MAIN, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l("Black plays …c5 at once.", "Las negras juegan …c5 de inmediato.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: MAIN, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l('The …c5 main line from memory.', 'La línea principal con …c5, de memoria.') },
    
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: NF6, notes: NF6_NOTES, theirNotes: NF6_THEIR, text: l("Black develops with …Nf6.", "Las negras desarrollan con …Cf6.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: NF6, notes: NF6_NOTES, theirNotes: NF6_THEIR, text: l('The …Nf6 chain from memory.', 'La cadena con …Cf6, de memoria.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: RUB, notes: RUB_NOTES, theirNotes: RUB_THEIR, text: l("Black takes on e4.", "Las negras toman en e4.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: CXD4, notes: CXD4_NOTES, theirNotes: CXD4_THEIR, text: l("Black trades on d4.", "Las negras cambian en d4.") },
    {
      kind: 'concept',
      fen: MAIN_FEN,
      text: l("One rule covers all four lines, develop the knights, support e4.", "Una regla cubre las cuatro líneas, desarrolla los caballos."),
      marks: marks('key', 'd4 e4'),
    },
    
  ],
}

const BEAT_FRENCH_1: Lesson = {
  id: 'beat-french-1',
  category: 'systems',
  system: 'beat-french',
  level: 2,
  side: 'w',
  title: l('Beat the French: play against the isolated pawn', 'Contra la Francesa: juega contra el peón aislado'),
  intro: l(
    'The French’s central trade leaves Black with a pawn on d5 and no pawn partner. That pawn is not weak by itself — it is weak when your pieces control the square in front of it.',
    'El cambio central francés deja a las negras con un peón en d5 y sin compañero de peón. Ese peón no es débil por sí solo: es débil cuando tus piezas controlan la casilla que tiene delante.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: FR_IQP,
      text: l("The isolated d5 pawn. It cannot be defended by another pawn, so it needs pieces.", "El peón aislado de d5."),
      marks: marks('weak', 'd5'),
      arrows: arrows('plan', 'f3d4 c1g5'),
    },
    {
      kind: 'concept',
      fen: MAIN_FEN,
      text: l("The plan: seize the open file, develop the bishop, and bring the knight to the outpost.", "El plan: ocupa la columna abierta, desarrolla el alfil y lleva el caballo a la avanzada."),
      marks: marks('key', 'd4 e1'),
      arrows: arrows('plan', 'f1e1 c1e3 b3d4'),
    },
    
    {
      kind: 'puzzle',
      fen: MAIN_FEN,
      text: l("Find the rook move that takes the e-file.", "Encuentra la jugada de torre que toma la columna e."),
      moves: uci(MAIN_FEN, 'Re1'),
      why: l("Re1 seizes the e-file before Black can contest it. It supports e5, protects the e4 pawn and prepares to double with the queen — the standard pressure against the IQP.", "Te1 se apodera de la columna e antes de que las negras puedan disputarla."),
      arrows: arrows('key', 'f1e1'),
      marks: marks('key', 'e1 e5'),
    },
    {
      kind: 'concept',
      fen: after("Re1 O-O h3 Bf5", MAIN_FEN),
      text: l("Against the chain, the target changes: the base d4 and the backward pawns e6/d6.", "Contra la cadena, el objetivo cambia: la base d4 y los peones retrasados e6/d6."),
      marks: marks('weak', 'd4 e6'),
      arrows: arrows('plan', 'f1e1 a1c1'),
    },
    
    
  ],
}

const BEAT_FRENCH_2: Lesson = {
  id: 'beat-french-2',
  category: 'systems',
  system: 'beat-french',
  level: 3,
  side: 'w',
  title: l('Beat the French: the queen fork and the e-file', 'Contra la Francesa: la horquilla de dama y la columna e'),
  intro: l(
    'The French player has one favourite trap — the …Qa5+ fork — and one recurring nightmare — the e-file and the h7 diagonal. Learn to spot the fork, then aim the nightmare at Black.',
    'El jugador de la Francesa tiene una trampa favorita —la horquilla …Da5+— y una pesadilla recurrente: la columna e y la diagonal h7. Aprende a ver la horquilla y luego dirige la pesadilla contra las negras.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: FR_TRAP,
      text: l("The …Qa5+ fork. Black’s queen checks on a5, and after Bd2, …Qe5 hits both knights.", "La horquilla …Da5+. La dama negra da jaque en a5 y, tras Ad2, …De5 ataca."),
      marks: marks('weak', 'd4 e4'),
      arrows: arrows('threat', 'd8a5 a5e5'),
    },
    
    
    {
      kind: 'puzzle',
      fen: FR_QE4,
      text: l("Find the double attack on the e-file.", "Encuentra el ataque doble en la columna e."),
      moves: uci(FR_QE4, 'Qe4 g6 Qxa8'),
      why: l("Qe4! hits h7 and the a8 rook at once. The bishop on d3 covers h7, so …g6 is forced, and Qxa8 collects the rook.", "¡De4! golpea h7 y la torre de a8 a la vez. El alfil de d3 cubre h7, así que …g6 es forzado, y Dxa8 cobra la torre."),
      arrows: arrows('key', 'e2e4 e4a8 d3h7'),
      marks: marks('key', 'e4 h7 a8'),
    },
    
    {
      kind: 'concept',
      fen: after("Qe4 g6 Qxa8 c5 Qxa7 cxd4", FR_QE4),
      text: l("Two French lessons in one, never let the …Qa5+ fork catch your central knights.", "Dos lecciones francesas en una."),
      marks: marks('key', 'd4 e4 a8 h7'),
    },
    
  ],
}

export const BEAT_FRENCH_INFO: SystemInfo = {
  id: 'beat-french',
  side: 'w',
  family: 'beat',
  counters: 'french',
  name: { en: 'Beat the French', es: 'Contra la Francesa' },
  tagline: {
    en: 'The Tarrasch: support e4, trade on d5, and make the wall pay',
    es: 'El Tarrasch: apoya e4, cambia en d5 y haz pagar al muro',
  },
}

export const BEAT_FRENCH: Lesson[] = [BEAT_FRENCH_SETUP, BEAT_FRENCH_1, BEAT_FRENCH_2]
