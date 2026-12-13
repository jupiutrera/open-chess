import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: standard Ruy Lopez theory, especially the Closed Spanish move orders,
// Schliemann and Classical defences. All teaching text is original.

export const RUY_LOPEZ_INFO: SystemInfo = {
  id: 'ruy-lopez',
  side: 'w',
  family: 'white-e4',
  name: { en: 'Ruy Lopez', es: 'Ruy López' },
  tagline: { en: 'Pin the defender, build c3–d4, squeeze slowly', es: 'Clava al defensor, construye c3–d4 y estrangula despacio' },
}

const E5_PRESSURE = after('e4 e5 Nf3 Nc6 Bb5')
const E5_PRESSURE_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5')
const CENTER_READY = after('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O')
const CENTER_READY_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O')
const MANEUVER_READY = after('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O d4 Re8')
const MANEUVER_READY_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O d4 Re8')
const CENTRAL_ASK = after('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 d4 exd4')
const CENTRAL_ASK_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 d4 exd4')
const QUEENSIDE_TENSION = after('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 Na5 Bc2 c5')
const QUEENSIDE_TENSION_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 Na5 Bc2 c5')
const NOAH_START = after('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4')
const NOAH_START_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4')
const NOAH_NET = after('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4')
const NOAH_NET_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4')
const CLASSICAL_CROSSFIRE = after('e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3')
const CLASSICAL_CROSSFIRE_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3')
const SCHLIEMANN_PUSH = after('e4 e5 Nf3 Nc6 Bb5 f5 Nc3 Nf6 exf5 e4')
const SCHLIEMANN_PUSH_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 f5 Nc3 Nf6 exf5 e4')
const OPEN_SPANISH_GREED = after('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4')
const OPEN_SPANISH_GREED_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4')

const START = after('')
const START_LAST = lastMoveOf('')
const RL_MAIN = 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6'
const RL_MAIN_NOTES = {
  0: l('e4 claims the centre and opens lines for the bishop that will become Spanish.', 'e4 ocupa el centro y abre líneas para el alfil que se volverá español.'),
  2: l('Nf3 develops and attacks e5 immediately. The Ruy Lopez begins by questioning Black’s centre.', 'Cf3 desarrolla y ataca e5 de inmediato. La Ruy López empieza interrogando el centro negro.'),
  4: l('Bb5 pins the defender of e5. You are not winning a pawn yet; you are storing pressure.', 'Ab5 clava al defensor de e5. Todavía no ganas un peón; estás acumulando presión.'),
  6: l('Ba4 keeps the pin alive. Do not trade the bishop just because Black asked it a question.', 'Aa4 mantiene viva la clavada. No cambies el alfil solo porque las negras le preguntaron.'),
  8: l('Castle before opening the centre. The Spanish squeeze works because your king is safe first.', 'Enroca antes de abrir el centro. La estrangulación española funciona porque tu rey está seguro primero.'),
  10: l('Re1 reinforces e4 and waits on the e-file. Now c3 and d4 can be prepared without losing the centre.', 'Te1 refuerza e4 y espera en la columna e. Ahora c3 y d4 pueden prepararse sin perder el centro.'),
  12: l('Bb3 preserves the bishop. It leaves the pin for a moment, but keeps the long diagonal and the squeeze alive.', 'Ab3 conserva el alfil. Abandona la clavada un momento, pero mantiene vivas la gran diagonal y la estrangulación.'),
}
const RL_MAIN_THEIR_NOTES = {
  1: l('Black claims equal central space, but e5 becomes a target; your Nf3 attacks it immediately.', 'Las negras toman espacio central igualado, pero e5 se vuelve objetivo; tu Cf3 lo ataca de inmediato.'),
  3: l('Black develops and defends e5, but the knight steps onto the pinning square; Bb5 uses it at once.', 'Las negras desarrollan y defienden e5, pero el caballo entra en la casilla de clavada; Ab5 lo usa enseguida.'),
  5: l('Black spends a tempo asking the bishop to decide, gaining space but weakening the queenside slightly; Ba4 keeps the tension.', 'Las negras gastan un tiempo preguntando al alfil, ganan espacio pero debilitan algo el flanco de dama; Aa4 mantiene la tensión.'),
  7: l('Black develops and attacks e4, forcing you to choose a centre; castling first keeps every option open.', 'Las negras desarrollan y atacan e4, obligándote a elegir un centro; enrocar primero mantiene abiertas las opciones.'),
  9: l('Black chooses the solid Closed Defence and prepares castling, but accepts a slightly passive bishop; Re1 quietly strengthens e4.', 'Las negras eligen la sólida Defensa Cerrada y preparan el enroque, pero aceptan un alfil algo pasivo; Te1 fortalece e4 con calma.'),
  11: l('Black gains queenside space and chases the bishop, but creates hooks on a6 and b5; Bb3 simply preserves the piece.', 'Las negras ganan espacio lateral y persiguen al alfil, pero crean ganchos en a6 y b5; Ab3 simplemente conserva la pieza.'),
  13: l('Black reinforces e5 and completes the shell, but remains less active; your next plan is c3 followed by d4.', 'Las negras refuerzan e5 y completan la coraza, pero siguen menos activas; tu próximo plan es c3 seguido de d4.'),
}
const RL_D4 = 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 exd4 Re1 Be7 Bb3 d6 c3 dxc3 Nxc3 O-O'
const RL_D4_NOTES = {
  0: l('e4 claims the centre first.', 'e4 ocupa primero el centro.'),
  2: l('Nf3 develops while attacking e5.', 'Cf3 desarrolla mientras ataca e5.'),
  4: l('Bb5 pins the defender of the central pawn.', 'Ab5 clava al defensor del peón central.'),
  6: l('Ba4 keeps the bishop and the pressure.', 'Aa4 conserva el alfil y la presión.'),
  8: l('Castle first, then strike. The Marshall move order keeps the central break honest.', 'Enroca primero y luego golpea. El orden Marshall mantiene honesta la ruptura central.'),
  10: l('d4 strikes at once. You offer central tension — and sometimes a pawn — for open lines and speed.', 'd4 golpea de inmediato. Ofreces tensión central, y a veces un peón, por líneas abiertas y velocidad.'),
  12: l('Re1 centralizes the rook and reinforces e4. The open file matters more than the pawn on d4.', 'Te1 centraliza la torre y refuerza e4. La columna abierta importa más que el peón de d4.'),
  14: l('Bb3 preserves the Spanish bishop again, still aiming into Black’s kingside.', 'Ab3 conserva otra vez al alfil español, apuntando aún hacia el rey negro.'),
  16: l('c3 undermines the advanced pawn instead of chasing it with the queen. Make Black prove the extra pawn.', 'c3 socava el peón avanzado en vez de perseguirlo con la dama. Haz que las negras demuestren su peón extra.'),
  18: l('Nxc3 recaptures with development. The knight lands centrally while Black still needs time to coordinate.', 'Cxc3 recaptura desarrollando. El caballo cae centralizado mientras las negras aún necesitan tiempo para coordinarse.'),
}
const RL_D4_THEIR_NOTES = {
  1: l('Black claims equal central space, but e5 becomes a target; your Nf3 attacks it immediately.', 'Las negras toman espacio central igualado, pero e5 se vuelve objetivo; tu Cf3 lo ataca de inmediato.'),
  3: l('Black develops and defends e5, but the knight steps onto the pinning square; Bb5 uses it at once.', 'Las negras desarrollan y defienden e5, pero el caballo entra en la casilla de clavada; Ab5 lo usa enseguida.'),
  5: l('Black asks the bishop a question and gains queenside space; Ba4 refuses to release the pressure.', 'Las negras preguntan al alfil y ganan espacio lateral; Aa4 se niega a soltar la presión.'),
  7: l('Black attacks e4 before castling, so your d4 must be a decision rather than a habit.', 'Las negras atacan e4 antes de enrocar, así que tu d4 debe ser una decisión y no una costumbre.'),
  9: l('Black grabs e4 with the knight — the Marshall pawn. Now d4 strikes back in the centre.', 'Las negras toman e4 con el caballo: el peón Marshall. Ahora d4 golpea en el centro.'),
  11: l('Black wins a pawn and reduces the centre, but opens lines while behind in development; castling is your answer.', 'Las negras ganan un peón y reducen el centro, pero abren líneas estando atrasadas en desarrollo; enrocar es tu respuesta.'),
  13: l('Black develops toward safety and keeps the extra pawn, but the queenside pieces remain asleep; Re1 increases the central pressure.', 'Las negras desarrollan hacia la seguridad y conservan el peón, pero el flanco de dama sigue dormido; Te1 aumenta la presión central.'),
  15: l('Black reinforces e5 and prepares castling, but remains cramped; c3 attacks the pawn that is trying to hold the centre.', 'Las negras refuerzan e5 y preparan el enroque, pero siguen apretadas; c3 ataca el peón que intenta mantener el centro.'),
  17: l('Black grabs a second pawn for a moment, but allows your knight into the centre with tempo.', 'Las negras toman un segundo peón por un momento, pero permiten que tu caballo entre al centro con tiempo.'),
  19: l('Black finally castles and keeps material balance near, but your development and central squares tell the real story.', 'Las negras por fin enrocan y se acercan al equilibrio material, pero tu desarrollo y tus casillas centrales cuentan la verdadera historia.'),
}
const RL_SCHLIEMANN = 'e4 e5 Nf3 Nc6 Bb5 f5 Nc3 Nf6 exf5 e4 Nd4 Bc5 Be2 O-O O-O'
const RL_SCHLIEMANN_NOTES = {
  0: l('e4 claims the centre first.', 'e4 ocupa primero el centro.'),
  2: l('Nf3 develops while attacking e5.', 'Cf3 desarrolla mientras ataca e5.'),
  4: l('Bb5 still pins the defender of e5.', 'Ab5 sigue clavando al defensor de e5.'),
  6: l('Nc3 meets the Schliemann calmly. Develop, guard e4, and make Black prove the pawn sacrifice.', 'Cc3 responde al Schliemann con calma. Desarrolla, defiende e4 y haz que las negras demuestren el sacrificio.'),
  8: l('exf5 accepts the challenge. Black’s king shelter is now permanently loosened.', 'exf5 acepta el desafío. La protección del rey negro queda aflojada para siempre.'),
  10: l('Nd4 centralizes the attacked knight. It also hits c6 and stops Black’s central pawns from rolling freely.', 'Cd4 centraliza el caballo atacado. También golpea c6 e impide que los peones centrales negros rueden libres.'),
  12: l('Be2 finishes the kingside shell. Do not chase the advanced pawn before your king is safe.', 'Ae2 completa la coraza de rey. No persigas el peón avanzado antes de que tu rey esté seguro.'),
  14: l('Castle. Black has space, but the missing f-pawn and overextended e-pawn are long-term defects.', 'Enroca. Las negras tienen espacio, pero el peón f ausente y el peón e sobreextendido son defectos duraderos.'),
}
const RL_SCHLIEMANN_THEIR_NOTES = {
  1: l('Black claims equal central space, but e5 becomes a target; your Nf3 attacks it immediately.', 'Las negras toman espacio central igualado, pero e5 se vuelve objetivo; tu Cf3 lo ataca de inmediato.'),
  3: l('Black develops and defends e5, but the knight steps onto the pinning square; Bb5 uses it at once.', 'Las negras desarrollan y defienden e5, pero el caballo entra en la casilla de clavada; Ab5 lo usa enseguida.'),
  5: l('The Schliemann attacks e4 and offers a pawn for open lines, but weakens the black king; Nc3 stays calm.', 'El Schliemann ataca e4 y ofrece un peón por líneas abiertas, pero debilita al rey negro; Cc3 se mantiene calmado.'),
  7: l('Black develops and counterattacks e4 instead of defending f5; exf5 accepts the structural damage.', 'Las negras desarrollan y contraatacan e4 en vez de defender f5; exf5 acepta el daño estructural.'),
  9: l('Black drives your knight away and gains space, but the e-pawn may become overextended; Nd4 chooses the central square.', 'Las negras expulsan a tu caballo y ganan espacio, pero el peón e puede sobreextenderse; Cd4 elige la casilla central.'),
  11: l('Black develops actively toward f2 and the centre, yet leaves the king short of cover; Be2 prepares castling.', 'Las negras desarrollan activamente hacia f2 y el centro, pero dejan al rey con poca cobertura; Ae2 prepara el enroque.'),
  13: l('Black castles into a missing f-pawn. You can castle too, then attack the advanced e-pawn and the open king.', 'Las negras enrocan sin su peón f. Tú también puedes enrocar y luego atacar el peón e avanzado y al rey abierto.'),
}
const RL_CLASSICAL = 'e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O'
const RL_CLASSICAL_NOTES = {
  0: l('e4 claims the centre first.', 'e4 ocupa primero el centro.'),
  2: l('Nf3 develops while attacking e5.', 'Cf3 desarrolla mientras ataca e5.'),
  4: l('Bb5 keeps the Spanish pressure even when Black chooses the Classical bishop.', 'Ab5 mantiene la presión española aunque las negras elijan el alfil clásico.'),
  6: l('c3 prepares d4. Against an active bishop, take the centre before it becomes annoying.', 'c3 prepara d4. Contra un alfil activo, toma el centro antes de que se vuelva molesto.'),
  8: l('d4 is the point of the setup: gain space with tempo while Black is still developing.', 'd4 es la clave de la estructura: gana espacio con tiempo mientras las negras aún se desarrollan.'),
  10: l('cxd4 recaptures toward the centre and keeps the broad pawn mass intact.', 'cxd4 recaptura hacia el centro y mantiene intacta la masa amplia de peones.'),
  12: l('Nc3 blocks the check with development. Do not panic about e4; activity is the compensation.', 'Cc3 bloquea el jaque desarrollando. No entres en pánico por e4; la actividad es la compensación.'),
  14: l('Castle immediately. The open centre punishes Black’s greed faster than any queen chase.', 'Enroca de inmediato. El centro abierto castiga la codicia negra más rápido que cualquier persecución de dama.'),
}
const RL_CLASSICAL_THEIR_NOTES = {
  1: l('Black claims equal central space, but e5 becomes a target; your Nf3 attacks it immediately.', 'Las negras toman espacio central igualado, pero e5 se vuelve objetivo; tu Cf3 lo ataca de inmediato.'),
  3: l('Black develops and defends e5, but the knight steps onto the pinning square; Bb5 uses it at once.', 'Las negras desarrollan y defienden e5, pero el caballo entra en la casilla de clavada; Ab5 lo usa enseguida.'),
  5: l('The Classical bishop eyes f2 and develops actively, but gives you time for c3 and d4.', 'El alfil clásico mira f2 y desarrolla activamente, pero te da tiempo para c3 y d4.'),
  7: l('Black counterattacks e4 and develops, so passive defence would hand over the initiative; d4 fights back.', 'Las negras contraatacan e4 y desarrollan, así que defender pasivamente entregaría la iniciativa; d4 contraataca.'),
  9: l('Black releases the tension before being squeezed, but opens the road for your c-pawn; recapture centrally.', 'Las negras sueltan la tensión antes de ser estranguladas, pero abren el camino a tu peón c; recaptura al centro.'),
  11: l('Black checks to interrupt your development and drag a piece to c3; answer by developing, not hiding.', 'Las negras dan jaque para interrumpir tu desarrollo y arrastrar una pieza a c3; responde desarrollando, no escondiéndote.'),
  13: l('Black grabs e4 and centralizes the knight, but is badly behind in development; castle and use the open centre.', 'Las negras toman e4 y centralizan el caballo, pero van muy atrasadas en desarrollo; enroca y usa el centro abierto.'),
}

const RUY_LOPEZ_SETUP: Lesson = {
  id: 'ruy-lopez-setup',
  category: 'systems',
  system: 'ruy-lopez',
  level: 1,
  side: 'w',
  title: l('Build the Ruy Lopez from move one', 'Construye la Ruy López desde la primera jugada'),
  intro: l(
    'Do not just recognise the Spanish — play it. Build the Closed main line by hand, then repeat it against the central break, the Schliemann and the Classical Defence.',
    'No reconozcas solo la Española: juégala. Construye la línea principal Cerrada con tus manos y repítela contra la ruptura central, el Schliemann y la Defensa Clásica.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(RL_MAIN),
          before: lastMoveOf(RL_MAIN),
      text: l("This is the Closed Spanish position, bishop preserved on b3, rook behind e4, king safe.", "Esta es la posición de la Española Cerrada, alfil conservado en b3."),
      arrows: [...arrows('plan', 'c2c3 d2d4'), ...arrows('route', 'b1d2 d2f1')],
      marks: [marks('key', 'e5')[0], marks('key', 'd4')[0], marks('key', 'b3')[0]],
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'guided', line: RL_MAIN, notes: RL_MAIN_NOTES, theirNotes: RL_MAIN_THEIR_NOTES, text: l("Play the Morphy Closed Defence line against the standard setup.", "Juega la línea Morphy de la Defensa Cerrada contra la.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: RL_MAIN, notes: RL_MAIN_NOTES, theirNotes: RL_MAIN_THEIR_NOTES, text: l("Now rebuild the Closed Spanish from memory.", "Ahora reconstruye la Española Cerrada de memoria.") },
    
    
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'guided', line: RL_D4, notes: RL_D4_NOTES, theirNotes: RL_D4_THEIR_NOTES, text: l("Black allows the early central break.", "Las negras permiten la ruptura central temprana.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: RL_D4, notes: RL_D4_NOTES, theirNotes: RL_D4_THEIR_NOTES, text: l("Repeat the Marshall-flavoured central break from memory, strike, castle.", "Repite de memoria la ruptura central de sabor Marshall, golpea.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: RL_SCHLIEMANN, notes: RL_SCHLIEMANN_NOTES, theirNotes: RL_SCHLIEMANN_THEIR_NOTES, text: l("Black offers the Schliemann Gambit.", "Las negras ofrecen el Gambito Schliemann.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: RL_CLASSICAL, notes: RL_CLASSICAL_NOTES, theirNotes: RL_CLASSICAL_THEIR_NOTES, text: l("Black chooses the Classical …Bc5.", "Las negras eligen la clásica …Ac5.") },
    {
      kind: 'concept',
      fen: after(RL_MAIN),
          before: lastMoveOf(RL_MAIN),
      text: l("Pressure e5, preserve bishop, castle — then c3–d4.", "Presiona e5, conserva el alfil, enroca: luego c3–d4."),
      marks: [marks('key', 'e5')[0], marks('key', 'b3')[0], marks('key', 'd4')[0]],
      arrows: arrows('plan', 'c2c3 d2d4 b1d2'),
    },
  ],
}

export const RUY_LOPEZ: Lesson[] = [
  RUY_LOPEZ_SETUP,
  {
    id: 'ruy-lopez-plans',
    category: 'systems',
    system: 'ruy-lopez',
    level: 2,
    side: 'w',
    title: l('Play the Spanish squeeze', 'Juega la estrangulación española'),
    intro: l(
      'The Ruy Lopez is not a race for cheap pawns. Learn how pressure on e5, the c3–d4 break, and the knight manoeuvre turn a quiet opening into a long-term squeeze.',
      'La Ruy López no es una carrera por peones baratos. Aprende cómo la presión sobre e5, la ruptura c3–d4 y la maniobra de caballo convierten una apertura tranquila en estrangulación duradera.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: E5_PRESSURE,
          before: E5_PRESSURE_LAST,
        text: l("Bb5 is pressure with patience — Nc6 guards e5.", "Bb5 es presión con paciencia: Cc6 protege e5."),
        arrows: [...arrows('key', 'f1b5'), ...arrows('threat', 'b5c6')],
        marks: marks('key', 'c6 e5'),
      },
      
      
      {
        kind: 'puzzle',
        fen: CENTER_READY,
          before: CENTER_READY_LAST,
        text: l('The shell is complete. Release the central lever.', 'La coraza está completa. Libera la palanca central.'),
        moves: uci(CENTER_READY, 'd4'),
        why: l(
          'd4! is the move the whole setup prepared. It challenges e5, gains space, and forces Black to choose between tension, exchange, or passive defence.',
          '¡d4! es la jugada que toda la estructura preparó. Desafía e5, gana espacio y obliga a las negras a elegir entre tensión, cambio o defensa pasiva.',
        ),
        arrows: [...arrows('key', 'd2d4'), ...arrows('threat', 'd4e5')],
        marks: marks('key', 'd4 e5'),
      },
      
      {
        kind: 'puzzle',
        fen: MANEUVER_READY,
          before: MANEUVER_READY_LAST,
        text: l("Improve your worst piece with the classic Spanish manoeuvre.", "Mejora tu peor pieza con la maniobra clásica española."),
        moves: uci(MANEUVER_READY, 'Nbd2 Bf8 Nf1'),
        why: l(
          'Nbd2 and Nf1 reposition the knight before forcing anything. In the Ruy Lopez, the side with more patient piece improvement often owns the break when it finally lands.',
          'Cbd2 y Cf1 recolocan el caballo antes de forzar nada. En la Ruy López, el bando que mejora piezas con más paciencia suele dominar la ruptura cuando por fin llega.',
        ),
        arrows: [...arrows('route', 'b1d2 d2f1'), ...arrows('plan', 'f1g3')],
        marks: marks('key', 'f1 g3'),
      },
      
      {
        kind: 'puzzle',
        fen: CENTRAL_ASK,
          before: CENTRAL_ASK_LAST,
        text: l("Black accepted the central pawn. Answer with development, not greed.", "Responde con desarrollo, no con codicia."),
        moves: uci(CENTRAL_ASK, 'O-O Be7 Re1'),
        why: l(
          'O-O and Re1 put king safety and central pressure first. The pawn on d4 is not going anywhere; Black’s lack of development is the real target.',
          'O-O y Te1 priorizan la seguridad del rey y la presión central. El peón de d4 no se escapa; el atraso de desarrollo negro es el verdadero objetivo.',
        ),
        arrows: [...arrows('key', 'e1g1 f1e1'), ...arrows('threat', 'e1e4')],
        marks: marks('weak', 'd4'),
      },
      {
        kind: 'concept',
        fen: after("O-O Be7 Re1 b5 e5 Nxe5", CENTRAL_ASK),
          before: QUEENSIDE_TENSION_LAST,
        text: l("King safe, rook central — development before greed.", "Rey seguro, torre central: desarrollo antes que codicia."),
        arrows: [...arrows('route', 'b3c2'), ...arrows('plan', 'd2d4')],
        marks: [marks('key', 'c2')[0], marks('weak', 'a5')[0]],
      },
      
    ],
  },
  {
    id: 'ruy-lopez-traps',
    category: 'systems',
    system: 'ruy-lopez',
    level: 3,
    side: 'w',
    title: l('Ruy Lopez traps: greed has a price', 'Trampas de la Ruy López: la codicia tiene precio'),
    intro: l(
      'Spanish tactics usually punish haste: a pawn grabbed too early, a bishop chased too far, or a central break made without development. Learn the sharp moments without abandoning the squeeze.',
      'Las tácticas españolas suelen castigar la prisa: un peón tomado demasiado pronto, un alfil perseguido demasiado lejos o una ruptura central sin desarrollo. Aprende los momentos agudos sin abandonar la estrangulación.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: NOAH_NET,
          before: NOAH_NET_LAST,
        text: l("The Noah’s Ark Trap is the warning label on the Spanish bishop.", "La trampa del Arca de Noé es la etiqueta de advertencia del alfil español."),
        arrows: [...arrows('threat', 'c5c4 c4b3'), ...arrows('route', 'c8e6 e6d7')],
        marks: [marks('weak', 'b3')[0], marks('weak', 'd5')[0]],
      },
      
      {
        kind: 'puzzle',
        fen: NOAH_START,
          before: NOAH_START_LAST,
        text: l("Undermine the pawn and recapture with development.", "Socava el peón y recaptura desarrollando."),
        moves: uci(NOAH_START, 'c3 dxc3 Nxc3'),
        why: l(
          'c3! attacks the advanced pawn without exposing the queen. If Black captures, Nxc3 develops with tempo and keeps the Spanish bishop safe behind the centre.',
          '¡c3! ataca el peón avanzado sin exponer a la dama. Si las negras capturan, Cxc3 desarrolla con tiempo y mantiene seguro al alfil español detrás del centro.',
        ),
        arrows: [...arrows('key', 'c2c3'), ...arrows('route', 'b1c3')],
        marks: marks('weak', 'd4'),
      },
      
      
      {
        kind: 'puzzle',
        fen: CLASSICAL_CROSSFIRE,
          before: CLASSICAL_CROSSFIRE_LAST,
        text: l("Use the pawn lever that opens the crossfire.", "Usa el peón que abre el fuego cruzado."),
        moves: uci(CLASSICAL_CROSSFIRE, 'd5'),
        why: l("d5! hits the knight on c6 while Black’s bishop and e4 knight are still loose.", "¡d5! golpea al caballo de c6 mientras el alfil y el caballo de e4 negros siguen sueltos."),
        arrows: [...arrows('key', 'd4d5'), ...arrows('threat', 'd5c6')],
        marks: [marks('weak', 'c6')[0], marks('weak', 'e4')[0]],
      },
      {
        kind: 'puzzle',
        fen: SCHLIEMANN_PUSH,
          before: SCHLIEMANN_PUSH_LAST,
        text: l("Choose the central response.", "Elige la respuesta central."),
        moves: uci(SCHLIEMANN_PUSH, 'Nh4'),
        why: l(
          'Nh4! keeps the knight in play and eyes f5 and g6. Black cannot profit from the loose centre — the e4 pawn stays a long-term target.',
          '¡Ch4! mantiene el caballo en juego y mira f5 y g6. Las negras no pueden aprovechar el centro suelto: el peón e4 sigue siendo objetivo duradero.',
        ),
        arrows: [...arrows('key', 'f3h4'), ...arrows('threat', 'h4f5')],
        marks: marks('weak', 'e4 f5'),
      },
      {
        kind: 'puzzle',
        fen: QUEENSIDE_TENSION,
          before: QUEENSIDE_TENSION_LAST,
        text: l("Punish the offside knight through the centre.", "Castiga al caballo marginal a través del centro."),
        moves: uci(QUEENSIDE_TENSION, 'd4 cxd4 cxd4'),
        why: l(
          'd4! opens the position while the knight sits on a5. After cxd4 cxd4, your centre is broad and the queenside demonstration has not helped Black defend it.',
          '¡d4! abre la posición mientras el caballo está en a5. Tras cxd4 cxd4, tu centro es amplio y la demostración lateral no ayudó a las negras a defenderlo.',
        ),
        arrows: [...arrows('key', 'd2d4'), ...arrows('route', 'c3d4'), ...arrows('threat', 'd4e5')],
        marks: [marks('weak', 'a5')[0], marks('key', 'd4')[0]],
      },
      {
        kind: 'puzzle',
        fen: OPEN_SPANISH_GREED,
          before: OPEN_SPANISH_GREED_LAST,
        text: l("Use the open file, then question the knight.", "Usa la columna abierta y luego interroga al caballo."),
        moves: uci(OPEN_SPANISH_GREED, 'Re1 d5 Bxc6+'),
        why: l(
          'Re1! attacks the intruder immediately. When …d5 supports it, Bxc6+ removes the defender and leaves Black with a shattered queenside.',
          '¡Te1! ataca al intruso de inmediato. Cuando …d5 lo apoya, Axc6+ elimina al defensor y deja a las negras con el flanco de dama roto.',
        ),
        arrows: [...arrows('key', 'f1e1'), ...arrows('threat', 'e1e4 a4c6')],
        marks: marks('weak', 'e4'),
      },
      {
        kind: 'concept',
        fen: after("Re1 d5 Bxc6+ bxc6 d3 Nf6", OPEN_SPANISH_GREED),
        text: l(
          "Re1! attacks the intruder immediately.",
          "¡Te1! ataca al intruso de inmediato.",
        ),
        arrows: [...arrows('key', 'f1e1'), ...arrows('threat', 'e1e4 a4c6')],
        marks: marks('weak', 'e4'),
      },
    ],
  },
]
