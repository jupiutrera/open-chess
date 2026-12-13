import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Michael Roiz, Grandmaster Repertoire: The Berlin Defence;
// Kiril Georgiev's Berlin-endgame survey; current opening references for the
// Open Berlin and immediate 4.d4 branches. Text is original.

export const BERLIN_INFO: SystemInfo = {
  id: 'berlin',
  side: 'b',
  family: 'vs-e4',
  name: { en: 'Berlin Defence', es: 'Defensa Berlín' },
  tagline: { en: 'Give up castling, keep the bishops, hold the wall', es: 'Renuncia al enroque, conserva los alfiles y sostén el muro' },
}

const BERLIN_ENDGAME_LINE = 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8'
const WALL_ENDGAME = after(BERLIN_ENDGAME_LINE)
const WALL_ENDGAME_LAST = lastMoveOf(BERLIN_ENDGAME_LINE)
const WALL_NC3_LINE = `${BERLIN_ENDGAME_LINE} Nc3 Bd7`
const WALL_NC3 = after(WALL_NC3_LINE)
const WALL_NC3_LAST = lastMoveOf(WALL_NC3_LINE)
const RD1_CHECK_LINE = `${BERLIN_ENDGAME_LINE} Rd1+`
const RD1_CHECK = after(RD1_CHECK_LINE)
const RD1_CHECK_LAST = lastMoveOf(RD1_CHECK_LINE)
const H3_NC3_LINE = `${BERLIN_ENDGAME_LINE} h3 Be7 Nc3`
const H3_NC3 = after(H3_NC3_LINE)
const H3_NC3_LAST = lastMoveOf(H3_NC3_LINE)
const C5_BREAK_LINE = `${BERLIN_ENDGAME_LINE} h3 Be7 Nc3 h5 Rd1+ Ke8 g3 b6 a4 Bb7 a5 Rd8 axb6 Rxd1+ Nxd1 axb6 Nc3`
const C5_BREAK = after(C5_BREAK_LINE)
const C5_BREAK_LAST = lastMoveOf(C5_BREAK_LINE)
const DXE5_TRAP = after('e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 dxe5 Nxb5 a4 d6 Re1')
const DXE5_TRAP_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 dxe5 Nxb5 a4 d6 Re1')
const QE2_START = after('e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Qe2')
const QE2_START_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Qe2')
const NC2_TRAP = after('e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Qe2 Ng5 Nxe5 Nd4 Qc4 Nge6 c3')
const NC2_TRAP_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Qe2 Ng5 Nxe5 Nd4 Qc4 Nge6 c3')
const ROOK_TRAP_LINE = `${BERLIN_ENDGAME_LINE} h3 Be7 Nc3 h5 Rd1+ Ke8 g3 b6 a4 Bb7 a5 Rd8 axb6 Rxd1+ Nxd1 axb6 Ra7`
const ROOK_TRAP = after(ROOK_TRAP_LINE)
const ROOK_TRAP_LAST = lastMoveOf(ROOK_TRAP_LINE)

const START = after('')
const START_LAST = lastMoveOf('')

const BERLIN_WALL = 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Bd7'
const BERLIN_WALL_NOTES = {
  1: l('Meet e4 in the centre. The Berlin begins with classical symmetry, not with passive defence.', 'Responde a e4 en el centro. La Berlín empieza con simetría clásica, no con defensa pasiva.'),
  3: l('Develop and defend e5. The knight also gives White the Ruy Lopez target on c6.', 'Desarrolla y defiende e5. El caballo también ofrece a las blancas el objetivo español de c6.'),
  5: l('Counterattack e4 at once. This is the Berlin: you question White’s centre instead of spending a move on …a6.', 'Contraataca e4 de inmediato. Esta es la Berlín: cuestionas el centro blanco en vez de gastar un tiempo en …a6.'),
  7: l('Take the pawn. White has castled, so the e-file pin is manageable and the centre must prove itself.', 'Toma el peón. Las blancas ya enrocaron, así que la clavada de la columna e es manejable y el centro debe demostrarse.'),
  9: l("Retreat to d6 with tempo on the bishop.", "Retrocede a d6 atacando al alfil. No captures en d4 clavando tu propio caballo contra el rey."),
  11: l('Recapture toward the centre. You accept doubled c-pawns and keep the bishop pair as long-term compensation.', 'Recaptura hacia el centro. Aceptas los peones doblados de c y conservas la pareja de alfiles como compensación.'),
  13: l('Centralise the knight on f5. It controls key squares and keeps White’s e5 pawn under observation.', 'Centraliza el caballo en f5. Controla casillas clave y vigila el peón blanco de e5.'),
  15: l('Recapture with the king. Losing castling is safe here because the queens have just left the board.', 'Recaptura con el rey. Perder el enroque es seguro aquí porque las damas acaban de abandonar el tablero.'),
  17: l('Develop the bishop and prepare the king’s route. The endgame is a manoeuvring contest, not a race to mate.', 'Desarrolla el alfil y prepara la ruta del rey. El final es una lucha de maniobras, no una carrera de mate.'),
}
const BERLIN_WALL_THEIR_NOTES = {
  0: l('White claims the centre and opens lines for the queen and bishop; your reply must share the centre at once.', 'Las blancas toman el centro y abren líneas para dama y alfil; tu respuesta debe compartirlo de inmediato.'),
  2: l('White develops and attacks e5, so your knight defends the pawn while developing.', 'Las blancas desarrollan y atacan e5, así que tu caballo defiende el peón mientras se desarrolla.'),
  4: l('The Ruy Lopez bishop pressures c6 and indirectly e5; the Berlin ignores the threat and counterattacks e4.', 'El alfil español presiona c6 e indirectamente e5; la Berlín ignora la amenaza y contraataca e4.'),
  6: l('White castles and leaves e4 en prise, inviting the Open Berlin rather than defending passively.', 'Las blancas enrocan y dejan e4 en prise, invitando a la Berlín Abierta en vez de defender pasivamente.'),
  8: l('White challenges the knight and opens the centre; …Nd6 keeps the piece safe without falling into the e-file pin.', 'Las blancas desafían al caballo y abren el centro; …Cd6 lo salva sin caer en la clavada de la columna e.'),
  10: l('White exchanges bishop for knight to damage your queenside structure; in return you receive the bishop pair.', 'Las blancas cambian alfil por caballo para dañar tu estructura lateral; a cambio recibes la pareja de alfiles.'),
  12: l('White wins back the central pawn and fixes a space-grabbing wedge on e5.', 'Las blancas recuperan el peón central y fijan una cuña de espacio en e5.'),
  14: l('White forces the queen exchange. The point is structural: your king loses castling, not its life.', 'Las blancas fuerzan el cambio de damas. La clave es estructural: tu rey pierde el enroque, no la vida.'),
  16: l('White develops toward the centre and prepares rook pressure; your bishop finally leaves its original square.', 'Las blancas desarrollan hacia el centro y preparan presión de torres; tu alfil por fin abandona su casilla inicial.'),
}

const OPEN_BERLIN = 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Be7 Bf1 Nxe5 Rxe5 O-O d4 Bf6'
const OPEN_BERLIN_NOTES = {
  1: l('Take the centre first. The Berlin still starts with classical development.', 'Ocupa primero el centro. La Berlín sigue empezando con desarrollo clásico.'),
  3: l('Defend e5 while developing the queenside knight.', 'Defiende e5 mientras desarrollas el caballo de dama.'),
  5: l('Attack e4 before White can protect it comfortably.', 'Ataca e4 antes de que las blancas lo defiendan cómodamente.'),
  7: l('Accept the pawn. The Open Berlin asks White to prove that the e-file matters more than the centre.', 'Acepta el peón. La Berlín Abierta exige que las blancas demuestren que la columna e importa más que el centro.'),
  9: l('Retreat the exposed knight. It attacks the bishop and keeps your king out of lasting pins.', 'Retira el caballo expuesto. Ataca al alfil y evita clavadas duraderas contra tu rey.'),
  11: l('Block the e-file and finish the kingside shell. Safety comes before grabbing material back.', 'Bloquea la columna e y completa la coraza de rey. La seguridad va antes de recuperar material.'),
  13: l('Capture the knight when it is offered. You simplify while White’s rook occupies the open file.', 'Captura el caballo cuando se ofrece. Simplificas mientras la torre blanca ocupa la columna abierta.'),
  15: l('Castle out of the pin. The king leaves the file before White can build pressure on it.', 'Enroca fuera de la clavada. El rey abandona la columna antes de que las blancas acumulen presión.'),
  17: l('Attack the rook with …Bf6. Black is fully developed and no longer has to defend passively.', 'Ataca la torre con …Af6. Las negras han completado el desarrollo y ya no deben defender pasivamente.'),
}
const OPEN_BERLIN_THEIR_NOTES = {
  0: l('White takes central space; your reply must challenge it immediately.', 'Las blancas toman espacio central; tu respuesta debe desafiarlo de inmediato.'),
  2: l('White attacks e5 and develops the king knight.', 'Las blancas atacan e5 y desarrollan el caballo de rey.'),
  4: l('White uses the Ruy Lopez pin, but your knight still attacks e4.', 'Las blancas usan la clavada española, pero tu caballo sigue atacando e4.'),
  6: l('White castles and invites the capture on e4.', 'Las blancas enrocan e invitan a capturar en e4.'),
  8: l('White chooses Re1 to avoid the endgame and put immediate pressure on the exposed knight.', 'Las blancas eligen Te1 para evitar el final y presionar de inmediato al caballo expuesto.'),
  10: l('White wins the e5 pawn and opens the file against your king; …Be7 blocks the tactic.', 'Las blancas ganan el peón e5 y abren la columna contra tu rey; …Ae7 bloquea la táctica.'),
  12: l('White preserves the bishop by retreating it home, conceding time to keep the piece.', 'Las blancas conservan el alfil retirándolo a casa y conceden tiempo por mantener la pieza.'),
  14: l('White recaptures with the rook and centralises it, but the rook can become a target.', 'Las blancas recapturan con la torre y la centralizan, pero esa torre puede volverse objetivo.'),
  16: l('White claims the centre with d4; your bishop uses the new target on e5 at once.', 'Las blancas reclaman el centro con d4; tu alfil usa de inmediato el nuevo objetivo en e5.'),
}

const IMMEDIATE_D4 = 'e4 e5 Nf3 Nc6 Bb5 Nf6 d4 Nxd4 Nxd4 c6 Bc4 exd4 O-O d5 exd5 cxd5 Bb3 Be7 Re1 O-O'
const IMMEDIATE_D4_NOTES = {
  1: l('Meet e4 symmetrically. The immediate-d4 branch still starts with the classical centre.', 'Responde simétricamente a e4. La rama del d4 inmediato también empieza con el centro clásico.'),
  3: l('Develop and defend e5 before White accelerates the central fight.', 'Desarrolla y defiende e5 antes de que las blancas aceleren la lucha central.'),
  5: l('Attack e4. Even when White chooses an immediate d4, the Berlin knight is your counterpunch.', 'Ataca e4. Aunque las blancas elijan d4 inmediato, el caballo berlinés es tu contragolpe.'),
  7: l('Capture the d4 pawn with the knight. This tactical counterattack is Roiz’s recommended answer.', 'Captura el peón d4 con el caballo. Este contraataque táctico es la respuesta recomendada por Roiz.'),
  9: l('Play …c6 before recapturing. The bishop is attacked first, so White cannot simply keep the extra piece.', 'Juega …c6 antes de recapturar. El alfil es atacado primero, así que las blancas no pueden conservar la pieza de más.'),
  11: l('Now recapture on d4. Material is level and your central pawn mass becomes the new question.', 'Ahora recaptura en d4. El material está igualado y tu masa central se convierte en la nueva pregunta.'),
  13: l('Strike back with …d5. The pawn attacks the bishop and keeps White from consolidating the centre.', 'Contraataca con …d5. El peón ataca al alfil e impide que las blancas consoliden el centro.'),
  15: l('Recapture with the c-pawn and keep two connected central pawns.', 'Recaptura con el peón c y conserva dos peones centrales unidos.'),
  17: l('Develop the bishop so the king can finally leave the centre.', 'Desarrolla el alfil para que el rey pueda por fin abandonar el centro.'),
  19: l('Castle. Your central pawns are broad, but the king must be safe before they advance further.', 'Enroca. Tus peones centrales son amplios, pero el rey debe estar seguro antes de que avancen más.'),
}
const IMMEDIATE_D4_THEIR_NOTES = {
  0: l('White takes the centre and asks how you will answer.', 'Las blancas toman el centro y preguntan cómo responderás.'),
  2: l('White develops while attacking e5.', 'Las blancas desarrollan atacando e5.'),
  4: l('White pins the defender of e5 with the Ruy Lopez bishop.', 'Las blancas clavan al defensor de e5 con el alfil español.'),
  6: l('White plays d4 immediately, hoping the opening becomes a pawn-grabbing exercise.', 'Las blancas juegan d4 de inmediato, esperando convertir la apertura en un ejercicio de capturas.'),
  8: l('White captures your knight and expects to stay a piece up; …c6 attacks the bishop before it escapes.', 'Las blancas capturan tu caballo y esperan quedar con pieza de más; …c6 ataca al alfil antes de que escape.'),
  10: l('White saves the bishop actively, but must watch the knight on d4 and the central tension.', 'Las blancas salvan el alfil activamente, pero deben vigilar al caballo de d4 y la tensión central.'),
  12: l('White castles before resolving the centre; your …d5 counterattack arrives immediately.', 'Las blancas enrocan antes de resolver el centro; tu contraataque …d5 llega de inmediato.'),
  14: l('White exchanges on d5 to reduce the central mass.', 'Las blancas cambian en d5 para reducir la masa central.'),
  16: l('White retreats the bishop and preserves it, conceding you a broad centre.', 'Las blancas retiran el alfil y lo conservan, concediéndote un centro amplio.'),
  18: l('White uses the e-file before you castle; finish development without panicking.', 'Las blancas usan la columna e antes de que enroques; completa el desarrollo sin entrar en pánico.'),
}

const BERLIN_SETUP: Lesson = {
  id: 'berlin-setup',
  category: 'systems',
  system: 'berlin',
  level: 1,
  side: 'b',
  title: l('Build the Berlin Wall', 'Construye el Muro de Berlín'),
  intro: l(
    'Play the Berlin by hand: counterattack e4, accept the queenless endgame, and learn the two important anti-endgame branches White uses to avoid it.',
    'Juega la Berlín con tus manos: contraataca e4, acepta el final sin damas y aprende las dos ramas importantes con que las blancas intentan evitarlo.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: WALL_NC3,
          before: WALL_NC3_LAST,
      text: l("This is the Berlin Wall endgame, no queens, doubled c-pawns, a king that cannot castle.", "Este es el final del Muro de Berlín, sin damas."),
      arrows: [...arrows('plan', 'h7h5 c6c5'), ...arrows('route', 'd8c8 c8d7')],
      marks: [marks('key', 'e5')[0], marks('weak', 'c6')[0]],
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: BERLIN_WALL, notes: BERLIN_WALL_NOTES, theirNotes: BERLIN_WALL_THEIR_NOTES, text: l("Play the Berlin Wall against the main 5.d4 line.", "Juega el Muro de Berlín contra la línea principal 5.d4.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: BERLIN_WALL, notes: BERLIN_WALL_NOTES, theirNotes: BERLIN_WALL_THEIR_NOTES, text: l("Now from memory. Same counterattack, same queenless endgame, no arrows.", "Ahora de memoria. Mismo contraataque, mismo final sin damas, sin.") },
    
    
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: OPEN_BERLIN, notes: OPEN_BERLIN_NOTES, theirNotes: OPEN_BERLIN_THEIR_NOTES, text: l("White chooses 5.Re1 to avoid the endgame.", "Las blancas eligen 5.Te1 para evitar el final.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: OPEN_BERLIN, notes: OPEN_BERLIN_NOTES, theirNotes: OPEN_BERLIN_THEIR_NOTES, text: l("The Open Berlin from memory, retreat, block the file, exchange.", "La Berlín Abierta de memoria, retira, bloquea la columna, cambia.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: IMMEDIATE_D4, notes: IMMEDIATE_D4_NOTES, theirNotes: IMMEDIATE_D4_THEIR_NOTES, text: l("White plays 4.d4 immediately.", "Las blancas juegan 4.d4 de inmediato.") },
    {
      kind: 'concept',
      fen: after(OPEN_BERLIN),
          before: lastMoveOf(OPEN_BERLIN),
      text: l("Three ways, one Wall: answer e4, accept the endgame.", "Tres caminos, un Muro: responde a e4, acepta el final."),
      arrows: [...arrows('key', 'f6d4'), ...arrows('route', 'f8e7 e7f6')],
      marks: [marks('key', 'e4')[0], marks('key', 'f6')[0]],
    },
  ],
}

export const BERLIN: Lesson[] = [
  BERLIN_SETUP,
  {
    id: 'berlin-1',
    category: 'systems',
    system: 'berlin',
    level: 2,
    side: 'b',
    title: l('Hold the Berlin endgame', 'Sostén el final berlinés'),
    intro: l(
      'The Wall is not a trick. It is an endgame structure: understand the bishop pair, the king routes, the kingside restraint and the freeing …c5 break.',
      'El Muro no es un truco. Es una estructura de final: entiende la pareja de alfiles, las rutas del rey, el control lateral de rey y la ruptura liberadora …c5.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: WALL_ENDGAME,
          before: WALL_ENDGAME_LAST,
        text: l("White’s trumps are visible: the e5 wedge, the healthy kingside majority and your uncastled king.", "Los triunfos blancos son visibles, la cuña e5."),
        arrows: [...arrows('key', 'c6d5 c6b5'), ...arrows('plan', 'h7h5')],
        marks: [marks('key', 'c6')[0], marks('weak', 'e5')[0]],
      },
      
      
      
      {
        kind: 'puzzle',
        fen: RD1_CHECK,
          before: RD1_CHECK_LAST,
        text: l("Choose the calm king move.", "Elige la jugada tranquila de rey."),
        moves: uci(RD1_CHECK, 'Ke8'),
        why: l("…Ke8! is the point of the branch: the king sidesteps without conceding the centre. Panic moves or passive defence only help White connect the rook pressure with Nc3 and Bf4.", "¡…Re8! es la clave de la rama: el rey se aparta sin conceder el centro."),
        arrows: arrows('key', 'd8e8'),
        marks: marks('key', 'e8'),
      },
      
      {
        kind: 'puzzle',
        fen: H3_NC3,
          before: H3_NC3_LAST,
        text: l("Restrain the kingside majority now.", "Frena ahora la mayoría de flanco de rey."),
        moves: uci(H3_NC3, 'h5'),
        why: l(
          '…h5! is a structural move, not a weakening reflex. It makes g4 harder, fixes dark-square control and gives Black time to coordinate the bishops before the pawn storm exists.',
          '¡…h5! es una jugada estructural, no un reflejo debilitador. Dificulta g4, fija el control de casillas oscuras y da tiempo para coordinar los alfiles antes de que exista la avalancha.',
        ),
        arrows: [...arrows('plan', 'h7h5'), ...arrows('threat', 'g2g4')],
        marks: [marks('key', 'h5')[0], marks('key', 'g4')[0]],
      },
      {
        kind: 'concept',
        fen: C5_BREAK,
          before: C5_BREAK_LAST,
        text: l("The doubled c-pawns are not dead wood.", "Los peones doblados de c no son madera muerta."),
        arrows: [...arrows('plan', 'c6c5'), ...arrows('key', 'b7d5')],
        marks: [marks('key', 'c6')[0], marks('key', 'd5')[0]],
      },
      {
        kind: 'puzzle',
        fen: C5_BREAK,
          before: C5_BREAK_LAST,
        text: l("Use the hidden break in the doubled pawns.", "Usa la ruptura oculta de los peones doblados."),
        moves: uci(C5_BREAK, 'c5'),
        why: l("…c5! is why the c6 pawn matters.", "¡…c5! es la razón de ser del peón c6."),
        arrows: [...arrows('plan', 'c6c5'), ...arrows('key', 'b7e4')],
        marks: [marks('key', 'c5')[0], marks('weak', 'e5')[0]],
      },
      {
        kind: 'concept',
        fen: after("c5 Ng5 Bc6 Ra7", C5_BREAK),
        text: l(
          "…c5! is why the c6 pawn matters.",
          "¡…c5! es la razón de ser del peón c6.",
        ),
        arrows: [...arrows('plan', 'c6c5'), ...arrows('key', 'b7e4')],
        marks: [marks('key', 'c5')[0], marks('weak', 'e5')[0]],
      },
    ],
  },
  {
    id: 'berlin-2',
    category: 'systems',
    system: 'berlin',
    level: 3,
    side: 'b',
    title: l('Berlin traps and tactical refutations', 'Trampas y refutaciones tácticas berlinesas'),
    intro: l(
      'The Berlin is solid, not toothless. These Roiz motifs punish White’s move-order greed: the premature dxe5, the queen sortie Qe2, and a rook that climbs too far into the queenside.',
      'La Berlín es sólida, no inofensiva. Estos motivos de Roiz castigan la codicia de orden blanca: el dxe5 prematuro, la salida de dama De2 y una torre que sube demasiado por el flanco de dama.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: DXE5_TRAP,
          before: DXE5_TRAP_LAST,
        text: l("After 6.dxe5 Nxb5 7.a4 d6 8.Re1? White thinks the e-file and e5 pawn are assets.", "Tras 6.dxe5 Cxb5 7.a4 d6 8.Te1?"),
        arrows: [...arrows('route', 'b5d4 d6e5'), ...arrows('threat', 'd4f3')],
        marks: [marks('weak', 'e5')[0], marks('key', 'd4')[0]],
      },
      {
        kind: 'puzzle',
        fen: DXE5_TRAP,
          before: DXE5_TRAP_LAST,
        text: l('Exploit the premature Re1. Win the e5 pawn cleanly.', 'Explota el Te1 prematuro. Gana limpiamente el peón e5.'),
        moves: uci(DXE5_TRAP, 'Nbd4 Nxd4 dxe5'),
        why: l("…Nbd4! attacks the knight on f3. If White exchanges, …dxe5 removes the advanced pawn with the d-pawn.", "¡…Cbd4! ataca al caballo de f3. Si las blancas cambian, …dxe5 elimina el peón avanzado con el peón de d."),
        arrows: [...arrows('key', 'b5d4'), ...arrows('threat', 'd4f3 d6e5')],
        marks: [marks('weak', 'e5')[0], marks('key', 'd4')[0]],
      },
      {
        kind: 'concept',
        fen: QE2_START,
          before: QE2_START_LAST,
        text: l("White’s 5.Qe2 attacks the knight while defending e4.", "La jugada 5.De2 ataca al caballo mientras defiende e4."),
        arrows: [...arrows('route', 'e4g5 c6d4'), ...arrows('threat', 'f3e5')],
        marks: [marks('key', 'g5')[0], marks('key', 'e5')[0]],
      },
      {
        kind: 'puzzle',
        fen: QE2_START,
          before: QE2_START_LAST,
        text: l("Retreat the knight, then hit White’s queen after Nxe5.", "Usa el contraataque berlinés."),
        moves: uci(QE2_START, 'Ng5 Nxe5 Nd4'),
        why: l("…Ng5!? keeps the piece active. After Nxe5, …Nd4! attacks the queen and forces White to spend another tempo; Black regains the pawn with development and central influence.", "¡…Cg5!? mantiene activa la pieza. Tras Cxe5, ¡…Cd4!"),
        arrows: [...arrows('route', 'e4g5'), ...arrows('key', 'c6d4')],
        marks: [marks('key', 'd4')[0], marks('weak', 'e2')[0]],
      },
      {
        kind: 'puzzle',
        fen: NC2_TRAP,
          before: NC2_TRAP_LAST,
        text: l("Find the invading square that ignores the threat.", "Encuentra la casilla invasora que ignora la amenaza."),
        moves: uci(NC2_TRAP, 'Nc2'),
        why: l("…Nc2! is the tactical point. The knight cannot be chased by the pawn it has just jumped past, attacks the a1 rook, and leaves White’s queen and bishop badly coordinated.", "¡…Cc2! es la clave táctica."),
        arrows: [...arrows('key', 'd4c2'), ...arrows('threat', 'c2a1')],
        marks: [marks('weak', 'a1')[0], marks('key', 'c2')[0]],
      },
      {
        kind: 'concept',
        fen: ROOK_TRAP,
          before: ROOK_TRAP_LAST,
        text: l("White’s rook reached a7 in the Wall endgame.", "La torre blanca llegó a a7 en el final del Muro."),
        arrows: [...arrows('route', 'e8d7'), ...arrows('key', 'b7a8')],
        marks: [marks('weak', 'a7')[0], marks('key', 'a8')[0]],
      },
      {
        kind: 'puzzle',
        fen: ROOK_TRAP,
          before: ROOK_TRAP_LAST,
        text: l("Corner the a7 rook.", "Arrincona la torre de a7."),
        moves: uci(ROOK_TRAP, 'Kd7 Nc3 Kc8'),
        why: l("…Kd7! first improves the king and covers the seventh rank. After a neutral move such as Nc3, …Kc8 seals the corner.", "¡…Rd7! primero mejora al rey y cubre la séptima fila. Tras una jugada neutra como Cc3, ¡…Rc8! sella la esquina."),
        arrows: [...arrows('route', 'e8d7 d7c8'), ...arrows('key', 'b7a8')],
        marks: [marks('weak', 'a7')[0], marks('key', 'a8')[0]],
      },
      {
        kind: 'concept',
        fen: after("Kd7 Nc3 Kc8 Ra4 c5 Rf4", ROOK_TRAP),
        text: l(
          "…Kd7! first improves the king and covers the seventh rank.",
          "¡…Rd7! primero mejora al rey y cubre la séptima fila.",
        ),
        arrows: [...arrows('route', 'e8d7 d7c8'), ...arrows('key', 'b7a8')],
        marks: [marks('weak', 'a7')[0], marks('key', 'a8')[0]],
      },
    ],
  },
]
