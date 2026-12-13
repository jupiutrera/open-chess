import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess Caro-Kann videos (transcripts caro-kann__ebfzL_GwiIE,
// caro-kann__rmbU97iftC8), Levy Rozman "How to Win at Chess" volumes 1–2, and
// "Chess Openings for Beginners". All teaching text is original.

const CARO_START = after('e4 c6 d4 d5')
const CARO_START_LAST = lastMoveOf('e4 c6 d4 d5')
const ADVANCE = after('e4 c6 d4 d5 e5')
const ADVANCE_LAST = lastMoveOf('e4 c6 d4 d5 e5')
const ADVANCE_PRESSURE = after('e4 c6 d4 d5 e5 c5 Nf3 Nc6')
const ADVANCE_PRESSURE_LAST = lastMoveOf('e4 c6 d4 d5 e5 c5 Nf3 Nc6')
const PANOV_CHOICE = after('e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 Bd3')
const PANOV_CHOICE_LAST = lastMoveOf('e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 Bd3')
const PANOV_CAPTURED = after('e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 Bd3 dxc4 Bxc4')
const PANOV_CAPTURED_LAST = lastMoveOf('e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 Bd3 dxc4 Bxc4')
const BISHOP_H4 = after('e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4')
const BISHOP_H4_LAST = lastMoveOf('e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4')
const PRETRAP = after('e4 c6 d4 d5 Nd2 dxe4 Nxe4 Nd7 Qe2')
const PRETRAP_LAST = lastMoveOf('e4 c6 d4 d5 Nd2 dxe4 Nxe4 Nd7 Qe2')
const TRAP_POSITION = after('e4 c6 d4 d5 Nd2 dxe4 Nxe4 Nd7 Qe2 Ngf6')
const TRAP_POSITION_LAST = lastMoveOf('e4 c6 d4 d5 Nd2 dxe4 Nxe4 Nd7 Qe2 Ngf6')
const FANTASY = after('e4 c6 d4 d5 f3 dxe4 fxe4')
const FANTASY_LAST = lastMoveOf('e4 c6 d4 d5 f3 dxe4 fxe4')
const FANTASY_TAKE = after('e4 c6 d4 d5 f3 dxe4 fxe4 e5 dxe5')
const FANTASY_TAKE_LAST = lastMoveOf('e4 c6 d4 d5 f3 dxe4 fxe4 e5 dxe5')
const FANTASY_G3 = after('e4 c6 d4 d5 f3 dxe4 fxe4 e5 dxe5 Qh4+ g3')
const FANTASY_G3_LAST = lastMoveOf('e4 c6 d4 d5 f3 dxe4 fxe4 e5 dxe5 Qh4+ g3')
const FANTASY_QE2 = after('e4 c6 d4 d5 f3 dxe4 fxe4 e5 dxe5 Qh4+ g3 Qxe4+ Qe2')
const FANTASY_QE2_LAST = lastMoveOf('e4 c6 d4 d5 f3 dxe4 fxe4 e5 dxe5 Qh4+ g3 Qxe4+ Qe2')
const INITIAL = after('')
const INITIAL_LAST = lastMoveOf('')
const EXCHANGE_BISHOP_CHOICE = after('e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Nf6 Bf4')
const EXCHANGE_BISHOP_CHOICE_LAST = lastMoveOf('e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Nf6 Bf4')

const CARO_CLASSICAL_LINE = 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7 Bd3 Bxd3 Qxd3 e6 O-O Ngf6'
const CARO_CLASSICAL_NOTES = {
  1: l('Support …d5 before White can attack it.', 'Apoya …d5 antes de que las blancas puedan atacarlo.'),
  3: l('Take your share of the centre; c6 is the bodyguard.', 'Toma tu parte del centro; c6 es el guardaespaldas.'),
  5: l('When the knight defends e4, exchange it instead of defending d5 forever.', 'Cuando el caballo defiende e4, cámbialo en vez de defender d5 para siempre.'),
  7: l('The bishop escapes before …e6 closes its diagonal.', 'El alfil escapa antes de que …e6 cierre su diagonal.'),
  9: l('The knight attacked f5: drop back while keeping the active diagonal.', 'El caballo atacó f5: retrocede manteniendo la diagonal activa.'),
  11: l('Develop without blocking anything; from d7 the knight also supports f6.', 'Desarrolla sin bloquear nada; desde d7 el caballo también apoya f6.'),
  13: l('Trade when White’s bishop is the more dangerous minor piece.', 'Cambia cuando el alfil blanco es la pieza menor más peligrosa.'),
  15: l('Only now close the chain — the bishop already did its work outside.', 'Solo ahora cierra la cadena: el alfil ya trabajó fuera.'),
  17: l('Finish development and challenge e4; castling comes next.', 'Termina el desarrollo y desafía e4; el enroque viene después.'),
}
const CARO_ADVANCE_LINE = 'e4 c6 d4 d5 e5 c5 c3 Nc6 Nf3 cxd4 cxd4 Bg4 Be2 e6 O-O Nge7 Na3 Nf5'
const CARO_ADVANCE_NOTES = {
  1: l('Support …d5 before White can attack it.', 'Apoya …d5 antes de que las blancas puedan atacarlo.'),
  3: l('Claim the centre and make White’s space grab cost something.', 'Ocupa el centro y haz que la búsqueda de espacio blanca cueste algo.'),
  5: l('Attack d4 immediately; the base matters more than the proud e5 pawn.', 'Ataca d4 de inmediato; la base importa más que el orgulloso peón e5.'),
  7: l('Add a second attacker to d4 while developing.', 'Añade un segundo atacante contra d4 mientras desarrollas.'),
  9: l('Remove the base before White completes its support.', 'Elimina la base antes de que las blancas completen su apoyo.'),
  11: l('The bishop comes out before …e6 and pins a defender of d4.', 'El alfil sale antes de …e6 y clava a un defensor de d4.'),
  13: l('Now build the solid wall; the bishop is already active.', 'Ahora construye el muro sólido; el alfil ya está activo.'),
  15: l('The knight heads for f5, where it joins the attack on d4.', 'El caballo viaja a f5, donde se suma al ataque contra d4.'),
  17: l('Land on f5 and pressure d4 with almost every piece.', 'Instálate en f5 y presiona d4 con casi todas las piezas.'),
}
const CARO_EXCHANGE_LINE = 'e4 c6 d4 d5 exd5 cxd5 Nf3 Nc6 Nc3 Nf6 Bf4 Bf5 Be2 e6 O-O Be7'
const CARO_EXCHANGE_NOTES = {
  1: l('Support …d5 before White can attack it.', 'Apoya …d5 antes de que las blancas puedan atacarlo.'),
  3: l('Claim the centre; White must now decide the structure.', 'Ocupa el centro; las blancas deben decidir ahora la estructura.'),
  5: l('Recapture with the pawn and keep a central strongpoint.', 'Recaptura con el peón y conserva un punto fuerte central.'),
  7: l('Develop toward the centre and prepare pressure on d4.', 'Desarrolla hacia el centro y prepara presión sobre d4.'),
  9: l('Develop the knight before deciding where the bishops belong.', 'Desarrolla el caballo antes de decidir dónde van los alfiles.'),
  11: l('Bring the bishop outside before …e6 locks it in.', 'Saca el alfil antes de que …e6 lo encierre.'),
  13: l('Now close the structure with a healthy, active bishop already outside.', 'Ahora cierra la estructura con un alfil sano ya fuera.'),
  15: l('Finish the kingside simply; castling is the next move.', 'Termina el flanco de rey con sencillez; el enroque es la próxima jugada.'),
}
const CARO_PANOV_LINE = 'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 Bd3 dxc4 Bxc4 O-O'
const CARO_PANOV_NOTES = {
  1: l('Support …d5 before White can attack it.', 'Apoya …d5 antes de que las blancas puedan atacarlo.'),
  3: l('Claim the centre; White must now decide the structure.', 'Ocupa el centro; las blancas deben decidir ahora la estructura.'),
  5: l('Recapture with the pawn and keep a central strongpoint.', 'Recaptura con el peón y conserva un punto fuerte central.'),
  7: l('Meet c4 with development and pressure on the centre, not panic.', 'Responde a c4 con desarrollo y presión central, no con pánico.'),
  9: l('Support d5 while opening the dark bishop.', 'Apoya d5 mientras abres el alfil de casillas negras.'),
  11: l('Develop the bishop and prepare to castle before touching the tension.', 'Desarrolla el alfil y prepara el enroque antes de tocar la tensión.'),
  13: l('Capture only when Bxc4 costs White a tempo and leaves d4 isolated.', 'Captura solo cuando Axc4 cuesta un tiempo a las blancas y deja d4 aislado.'),
  15: l('Castle, then blockade and attack the isolated d4 pawn.', 'Enrócate y luego bloquea y ataca el peón aislado de d4.'),
}
const CARO_TWO_KNIGHTS_LINE = 'e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 e6 d4 Nf6'
const CARO_TWO_KNIGHTS_NOTES = {
  1: l('Support …d5 before White can attack it.', 'Apoya …d5 antes de que las blancas puedan atacarlo.'),
  3: l('Claim the centre even when White keeps the d-pawn at home.', 'Ocupa el centro aunque las blancas dejen el peón d en casa.'),
  5: l('Pin the knight before it can jump into e4 or e5.', 'Clava al caballo antes de que pueda saltar a e4 o e5.'),
  7: l('Exchange when challenged; your structure and development matter more than the bishop pair here.', 'Cambia cuando te desafíen; aquí tu estructura y desarrollo importan más que la pareja de alfiles.'),
  9: l('Build the solid wall now that the bishop is already outside.', 'Construye ahora el muro sólido, con el alfil ya fuera.'),
  11: l('Develop, attack the queen’s central ideas, and prepare to resolve e4.', 'Desarrolla, incomoda los planes centrales de la dama y prepara resolver e4.'),
}


const CARO_CLASSICAL_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c6 prepares …d5 to challenge it before it settles.', 'Las blancas toman el centro y liberan dama y alfil: tu …c6 prepara …d5 para desafiarlo antes de que se asiente.'),
  2: l('White builds the ideal two-pawn centre — but it becomes a target; your …d5 attacks e4 before the centre hardens.', 'Las blancas construyen el centro ideal de dos peones, pero se vuelve un objetivo: tu …d5 ataca e4 antes de que se endurezca.'),
  4: l("White defends e4 and develops, but the knight blocks the c-pawn.", "Las blancas defienden e4 y desarrollan, pero el caballo bloquea el peón c."),
  6: l("White recaptures with an active knight on e4, but both centre pawns are gone, your …Bf5 develops outside before …e6.", "Las blancas recapturan con un caballo activo en e4, pero ambos peones centrales se fueron."),
  8: l('White attacks your bishop and frees the f-pawn — slow, though; your …Bg6 retreats while keeping the active diagonal.', 'Las blancas atacan tu alfil y liberan el peón f, aunque es lento: tu …Ag6 retrocede manteniendo la diagonal activa.'),
  10: l('White develops and eyes e5 — nothing forced yet; your …Nd7 develops quietly, ready to challenge the e4 knight.', 'Las blancas desarrollan y miran e5; nada forzado aún: tu …Cd7 desarrolla tranquilo, listo para desafiar al caballo de e4.'),
  12: l("White aims the bishop at h7, dreaming of an attack, it costs time.", "Las blancas apuntan a h7, soñando con un ataque, cuesta tiempo."),
  14: l('White recaptures with the queen, central but exposed — your …e6 builds the wall with the dangerous bishop already gone.', 'Las blancas recapturan con la dama, central pero expuesta: tu …e6 construye el muro con el alfil peligroso ya eliminado.'),
  16: l('White castles, planning central piece play — no real threat; your …Ngf6 finishes development and hits the e4 knight.', 'Las blancas enrocan, planeando juego de piezas central; sin amenaza real: tu …Cgf6 completa el desarrollo y golpea al caballo de e4.'),
}

const CARO_ADVANCE_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c6 prepares …d5 to challenge it before it settles.', 'Las blancas toman el centro y liberan dama y alfil: tu …c6 prepara …d5 para desafiarlo antes de que se asiente.'),
  2: l('White builds the ideal two-pawn centre — but it becomes a target; your …d5 attacks e4 before the centre hardens.', 'Las blancas construyen el centro ideal de dos peones, pero se vuelve un objetivo: tu …d5 ataca e4 antes de que se endurezca.'),
  4: l('White grabs space before developing — but the chain’s base at d4 is exposed; your …c5 attacks it immediately.', 'Las blancas ganan espacio antes de desarrollar, pero la base de la cadena en d4 queda expuesta: tu …c5 la ataca de inmediato.'),
  6: l("White reinforces d4, keeping the chain alive, but it is slow and blocks the knight’s best square.", "Las blancas refuerzan d4 y mantienen viva la cadena, pero es lento y bloquea la mejor casilla del caballo."),
  8: l('White develops and defends d4 again — solid but passive; your …cxd4 removes the base before it is fully supported.', 'Las blancas desarrollan y defienden d4 otra vez; sólido pero pasivo: tu …cxd4 elimina la base antes de que esté bien apoyada.'),
  10: l('White recaptures, keeping a central pawn — yet d4 stays loose; your …Bg4 pins the knight that defends it.', 'Las blancas recapturan y conservan un peón central, pero d4 sigue flojo: tu …Ag4 clava al caballo que lo defiende.'),
  12: l('White develops modestly, preparing to castle — unambitious; your …e6 builds the wall with the bishop already active outside.', 'Las blancas desarrollan modestamente, preparando el enroque; sin ambición: tu …e6 construye el muro con el alfil ya activo fuera.'),
  14: l("White castles to safety before the squeeze, no threat created.", "Las blancas enrocan a salvo antes de la presión, sin crear amenazas."),
  16: l("White reroutes the knight via the edge to shore up d4, it costs time.", "Las blancas redirigen el caballo por el borde para apuntalar d4, cuesta tiempo."),
}

const CARO_EXCHANGE_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c6 prepares …d5 to challenge it before it settles.', 'Las blancas toman el centro y liberan dama y alfil: tu …c6 prepara …d5 para desafiarlo antes de que se asiente.'),
  2: l('White builds the ideal two-pawn centre — but it becomes a target; your …d5 attacks e4 before the centre hardens.', 'Las blancas construyen el centro ideal de dos peones, pero se vuelve un objetivo: tu …d5 ataca e4 antes de que se endurezca.'),
  4: l('White exchanges, choosing a simple symmetrical game — it gives up every space advantage; your …cxd5 keeps a central strongpoint.', 'Las blancas cambian, eligiendo una partida simple y simétrica; renuncian a toda ventaja de espacio: tu …cxd5 mantiene un punto fuerte central.'),
  6: l('White develops quietly, eyeing e5 — no pressure on you; your …Nc6 develops and starts the pressure on d4.', 'Las blancas desarrollan tranquilo, mirando e5; sin presión sobre ti: tu …Cc6 desarrolla y empieza la presión sobre d4.'),
  8: l('White mirrors your development — d4 stays a long-term target; your …Nf6 develops before committing either bishop.', 'Las blancas copian tu desarrollo; d4 sigue siendo un objetivo a largo plazo: tu …Cf6 desarrolla antes de comprometer los alfiles.'),
  10: l("White develops the bishop outside the chain, active but slow-burn, your …Bf5 copies the idea before …e6 locks it in.", "Las blancas sacan el alfil fuera de la cadena, activo pero lento."),
  12: l('White prepares to castle, solid but toothless — your …e6 closes the wall with your bishop already active outside.', 'Las blancas preparan el enroque, sólido pero inofensivo: tu …e6 cierra el muro con tu alfil ya activo fuera.'),
  14: l('White castles into a quiet middlegame — nothing threatened; your …Be7 finishes development, ready to castle next.', 'Las blancas enrocan hacia un medio juego tranquilo; nada amenazado: tu …Ae7 completa el desarrollo, listo para enrocar.'),
}

const CARO_PANOV_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c6 prepares …d5 to challenge it before it settles.', 'Las blancas toman el centro y liberan dama y alfil: tu …c6 prepara …d5 para desafiarlo antes de que se asiente.'),
  2: l('White builds the ideal two-pawn centre — but it becomes a target; your …d5 attacks e4 before the centre hardens.', 'Las blancas construyen el centro ideal de dos peones, pero se vuelve un objetivo: tu …d5 ataca e4 antes de que se endurezca.'),
  4: l('White exchanges, choosing a simple symmetrical game — it gives up every space advantage; your …cxd5 keeps a central strongpoint.', 'Las blancas cambian, eligiendo una partida simple y simétrica; renuncian a toda ventaja de espacio: tu …cxd5 mantiene un punto fuerte central.'),
  6: l("White attacks d5 again, heading for an isolated queen’s pawn, active but the d4 pawn will be weak.", "Las blancas atacan d5 otra vez, camino de un peón de dama aislado, activo pero el peón d4 será débil."),
  8: l('White defends d4 and develops — committed to the isolani now; your …e6 supports d5 and opens the dark bishop.', 'Las blancas defienden d4 y desarrollan, ya comprometidas con el peón aislado: tu …e6 apoya d5 y abre el alfil negro.'),
  10: l('White develops, guarding e5 and d4 — no threat yet; your …Be7 prepares to castle before touching the tension.', 'Las blancas desarrollan, guardando e5 y d4; aún sin amenazas: tu …Ae7 prepara el enroque antes de tocar la tensión.'),
  12: l("White aims at h7 but leaves c4 loose, your …dxc4 makes the bishop move twice and isolates the d4 pawn.", "Las blancas apuntan a h7 pero dejan c4 flojo."),
  14: l('White recaptures with the bishop, active but stuck with the isolated d4 pawn — your …O-O castles, then blockades d4.', 'Las blancas recapturan con el alfil, activo pero atado al peón aislado d4: tu …O-O enroca y luego bloquea d4.'),
}

const CARO_TWO_KNIGHTS_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c6 prepares …d5 to challenge it before it settles.', 'Las blancas toman el centro y liberan dama y alfil: tu …c6 prepara …d5 para desafiarlo antes de que se asiente.'),
  2: l('White defends e4 but keeps the d-pawn at home — less central control; your …d5 claims the centre anyway.', 'Las blancas defienden e4 pero dejan el peón d en casa; menos control central: tu …d5 reclama el centro de todos modos.'),
  4: l('White develops, eyeing e5 — no immediate threat; your …Bg4 pins the knight before it jumps forward.', 'Las blancas desarrollan, mirando e5; sin amenaza inmediata: tu …Ag4 clava al caballo antes de que salte adelante.'),
  6: l('White spends a tempo questioning the bishop — time conceded; your …Bxf3 exchanges and keeps developing with a healthy structure.', 'Las blancas gastan un tiempo interrogando al alfil; tiempo concedido: tu …Axf3 cambia y sigue desarrollando con estructura sana.'),
  8: l('White recaptures with the queen, active but exposed early — your …e6 builds the wall, unbothered by the queen’s outing.', 'Las blancas recapturan con la dama, activa pero expuesta temprano: tu …e6 construye el muro, sin molestarte por la salida de dama.'),
  10: l("White finally builds the centre, but with the queen out and no c-pawn support.", "Las blancas por fin construyen el centro, pero con la dama fuera y sin apoyo del peón c."),
}


export const CARO_KANN_INFO: SystemInfo = {
  id: 'caro-kann',
  side: 'b',
  family: 'vs-e4',
  name: { en: 'Caro-Kann Defence', es: 'Defensa Caro-Kann' },
  tagline: {
    en: 'A rock-solid centre — and a bishop that escapes first',
    es: 'Un centro sólido como una roca, y un alfil que escapa primero',
  },
}

export const CARO_KANN: Lesson[] = [
  {
    id: 'caro-kann-setup',
    category: 'systems',
    system: 'caro-kann',
    level: 1,
    side: 'b',
    title: l('Build the Caro from move one', 'Construye la Caro desde la primera jugada'),
    intro: l(
      'You will build the Caro-Kann with your own hands: guided first, then from memory, then against the five White tries you actually meet.',
      'Construirás la Caro-Kann con tus propias manos: primero guiado, luego de memoria y después contra las cinco opciones blancas que realmente verás.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after(CARO_CLASSICAL_LINE),
          before: lastMoveOf(CARO_CLASSICAL_LINE),
        text: l("Solid Caro wall: …c6, …d5, bishop out, knights hit e4.", "Muro Caro sólido: …c6, …d5, alfil fuera, caballos contra e4."),
        arrows: arrows('route', 'c8f5 f5g6'),
        marks: marks('key', 'e4 e6'),
      },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'guided', line: CARO_CLASSICAL_LINE, notes: CARO_CLASSICAL_NOTES, theirNotes: CARO_CLASSICAL_THEIR_NOTES, text: l("Play the Classical knight setup.", "Juega la disposición clásica contra Cc3.") },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: CARO_CLASSICAL_LINE, notes: CARO_CLASSICAL_NOTES, theirNotes: CARO_CLASSICAL_THEIR_NOTES, text: l('Now build the Classical setup from memory.', 'Ahora construye la estructura clásica de memoria.') },
      
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'guided', line: CARO_ADVANCE_LINE, notes: CARO_ADVANCE_NOTES, theirNotes: CARO_ADVANCE_THEIR_NOTES, text: l("White grabs space with the Advance.", "Las blancas ganan espacio con el Avance.") },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: CARO_ADVANCE_LINE, notes: CARO_ADVANCE_NOTES, theirNotes: CARO_ADVANCE_THEIR_NOTES, text: l("The Advance setup from memory, hit d4, bishop out.", "La estructura contra el Avance de memoria, golpea d4.") },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: CARO_EXCHANGE_LINE, notes: CARO_EXCHANGE_NOTES, theirNotes: CARO_EXCHANGE_THEIR_NOTES, text: l("White chooses the Exchange.", "Las blancas eligen el Cambio.") },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: CARO_PANOV_LINE, notes: CARO_PANOV_NOTES, theirNotes: CARO_PANOV_THEIR_NOTES, text: l("White tries the Panov.", "Las blancas prueban el Panov.") },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: CARO_TWO_KNIGHTS_LINE, notes: CARO_TWO_KNIGHTS_NOTES, theirNotes: CARO_TWO_KNIGHTS_THEIR_NOTES, text: l("White uses the Two Knights.", "Las blancas usan los Dos Caballos.") },
      {
        kind: 'concept',
        fen: after(CARO_CLASSICAL_LINE),
          before: lastMoveOf(CARO_CLASSICAL_LINE),
        text: l("…c6 and …d5 never change — timing does the rest.", "…c6 y …d5 nunca cambian: el momento lo hace todo."),
        marks: marks('key', 'c6 e4 e6'),
      },
    ],
  },
  {
    id: 'caro-kann-1',
    category: 'systems',
    system: 'caro-kann',
    level: 2,
    side: 'b',
    title: l('Caro-Kann: the c6 idea', 'Caro-Kann: la idea de c6'),
    intro: l(
      'The Caro-Kann builds a centre pawn with a bodyguard. Learn why …c6 comes first, why the light-squared bishop leaves before …e6, and how to answer White’s three choices.',
      'La Caro-Kann construye un peón central con guardaespaldas. Aprende por qué …c6 va primero, por qué el alfil de casillas claras sale antes de …e6 y cómo responder a las tres opciones blancas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: CARO_START,
          before: CARO_START_LAST,
        text: l("…c6 bodyguards …d5 — your centre arrives protected.", "…c6 protege …d5: tu centro llega defendido."),
        arrows: [...arrows('plan', 'c6d5'), ...arrows('threat', 'd5e4')],
        marks: marks('key', 'd5'),
      },
      
      
      
      
      
      {
        kind: 'concept',
        fen: ADVANCE,
          before: ADVANCE_LAST,
        text: l("The Advance grab for space looks scary because …Nf6 is impossible.", "El Avance, que busca espacio, parece temible porque …Cf6 es imposible."),
        arrows: arrows('plan', 'c6c5'),
        marks: [...marks('key', 'd4'), ...marks('weak', 'e5')],
      },
      {
        kind: 'puzzle',
        fen: ADVANCE,
          before: ADVANCE_LAST,
        text: l("Counterattack the base of the pawn chain right now.", "Contraataca ahora mismo la base de la cadena de peones."),
        moves: uci(ADVANCE, 'c5'),
        why: l("…c5! uses the c-pawn a second time, but for a purpose: it attacks d4 before White is ready.", "¡…c5! usa el peón c por segunda vez, pero con un propósito: ataca d4 antes de que las blancas estén listas."),
        arrows: [...arrows('plan', 'c5d4'), ...arrows('threat', 'f7f6')],
        marks: marks('weak', 'd4 e5'),
      },
      
      {
        kind: 'puzzle',
        fen: EXCHANGE_BISHOP_CHOICE,
          before: EXCHANGE_BISHOP_CHOICE_LAST,
        text: l("Use the Caro move order before the door closes.", "Usa el orden Caro antes de que se cierre."),
        moves: uci(EXCHANGE_BISHOP_CHOICE, 'Bf5'),
        why: l(
          '…Bf5! is the whole point of the Caro: the bishop becomes active before …e6. Wait one move and the door can shut for the rest of the opening.',
          '¡…Af5! es la clave de la Caro: el alfil se activa antes de …e6. Espera una jugada y la puerta puede cerrarse durante toda la apertura.',
        ),
        arrows: arrows('key', 'c8f5'),
        marks: marks('key', 'f5'),
      },
      {
        kind: 'concept',
        fen: after("Bf5 Ne5 Nd7 g4", EXCHANGE_BISHOP_CHOICE),
        text: l(
          "…Bf5! is the whole point of the Caro: the bishop becomes active before …e6.",
          "¡…Af5! es la clave de la Caro: el alfil se activa antes de …e6.",
        ),
        arrows: arrows('key', 'c8f5'),
        marks: marks('key', 'f5'),
      },
    ],
  },
  {
    id: 'caro-kann-2',
    category: 'systems',
    system: 'caro-kann',
    level: 3,
    side: 'b',
    title: l('Caro-Kann middlegame plans', 'Planes de la Caro-Kann'),
    intro: l(
      'Once the setup is built, the Caro becomes a pressure machine: undermine the Advance chain, use the isolani in the Panov, and turn the Classical doubled pawns into a fortress.',
      'Una vez construida la estructura, la Caro se convierte en una máquina de presión: socava la cadena del Avance, usa el peón aislado del Panov y convierte los peones doblados de la Clásica en una fortaleza.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: ADVANCE_PRESSURE,
          before: ADVANCE_PRESSURE_LAST,
        text: l("Against the Advance wedge your pieces aim at d4 and e5.", "Contra la cuña del Avance, tus piezas apuntan a d4 y e5."),
        arrows: [...arrows('threat', 'c6d4 c5d4'), ...arrows('route', 'c8g4')],
        marks: marks('weak', 'd4 e5'),
      },
      
      
      {
        kind: 'puzzle',
        fen: PANOV_CHOICE,
          before: PANOV_CHOICE_LAST,
        text: l("Make it move again while your structure stays healthy.", "Oblígalo a moverse otra vez mientras tu estructura sigue sana."),
        moves: uci(PANOV_CHOICE, 'dxc4'),
        why: l(
          '…dxc4! gains a tempo because Bxc4 is forced. Just as important, White’s d4 pawn is now isolated: it must be defended for the rest of the middlegame.',
          '¡…dxc4! gana un tiempo porque Axc4 es forzado. Igual de importante: el peón blanco de d4 ahora está aislado y deberá defenderse durante todo el medio juego.',
        ),
        arrows: arrows('key', 'd5c4'),
        marks: marks('weak', 'd4'),
      },
      
      
      {
        kind: 'puzzle',
        fen: BISHOP_H4,
          before: BISHOP_H4_LAST,
        text: l("Make its escape square before continuing development.", "Crea su casilla de escape antes de seguir desarrollando."),
        moves: uci(BISHOP_H4, 'h6 h5 Bh7'),
        why: l(
          '…h6! is not slow — it is survival. After h5 the bishop drops back to h7 and stays active instead of being trapped behind enemy pawns.',
          '¡…h6! no es lento: es supervivencia. Tras h5, el alfil retrocede a h7 y sigue activo en vez de quedar atrapado detrás de los peones enemigos.',
        ),
        arrows: arrows('route', 'g6h7'),
        marks: marks('key', 'h6 h7'),
      },
      
      {
        kind: 'puzzle',
        fen: PANOV_CAPTURED,
          before: PANOV_CAPTURED_LAST,
        text: l("Develop toward the isolani immediately.", "Desarrolla hacia el peón aislado de inmediato."),
        moves: uci(PANOV_CAPTURED, 'Nc6'),
        why: l(
          '…Nc6! attacks d4 before White can consolidate. In the Panov, every developing move should ask the isolated pawn a question.',
          '¡…Cc6! ataca d4 antes de que las blancas consoliden. En el Panov, cada jugada de desarrollo debe hacerle una pregunta al peón aislado.',
        ),
        arrows: arrows('key', 'b8c6 c6d4'),
        marks: marks('weak', 'd4'),
      },
      {
        kind: 'concept',
        fen: after("Nc6 a3 a6 O-O", PANOV_CAPTURED),
        text: l(
          "…Nc6! attacks d4 before White can consolidate.",
          "¡…Cc6! ataca d4 antes de que las blancas consoliden.",
        ),
        arrows: arrows('key', 'b8c6 c6d4'),
        marks: marks('weak', 'd4'),
      },
    ],
  },
  {
    id: 'caro-kann-3',
    category: 'systems',
    system: 'caro-kann',
    level: 4,
    side: 'b',
    title: l('Caro-Kann traps and tactics', 'Trampas y táctica Caro-Kann'),
    intro: l(
      'The Caro is solid, not sleepy. These tactics punish careless development and greedy pawn grabs — including the famous Nd6 smothered mate that catches even experienced players.',
      'La Caro es sólida, no adormilada. Estas tácticas castigan el desarrollo descuidado y la avaricia por peones, incluido el famoso mate ahogado de Cd6 que atrapa incluso a jugadores experimentados.',
    ),
    steps: [
      
      {
        kind: 'concept',
        fen: TRAP_POSITION,
        text: l(
          "Your own pieces can cage your king — never allow Nd6 mate.",
          "Tus propias piezas pueden encerrar a tu rey: nunca permitas Nd6 mate.",
        ),
        arrows: arrows('key', 'e4d6'),
        marks: marks('weak', 'd6 e8'),
      },
      {
        kind: 'puzzle',
        fen: TRAP_POSITION,
          before: TRAP_POSITION_LAST,
        text: l("White to move: deliver the pattern you must never allow.", "Juegan las blancas: ejecuta el patrón que nunca debes permitir."),
        moves: uci(TRAP_POSITION, 'Nd6#'),
        why: l("Nd6 is checkmate. The knight checks the king and covers f7, while Black’s own pieces occupy d7, d8, e7 and f8.", "Cd6 es jaque mate. El caballo da jaque y cubre f7, mientras las propias piezas negras ocupan d7, d8, e7 y f8."),
        arrows: arrows('key', 'e4d6'),
        marks: marks('weak', 'd6 e8'),
      },
      {
        kind: 'concept',
        fen: FANTASY,
          before: FANTASY_LAST,
        text: l("The Fantasy variation builds a big centre with f3.", "La variante Fantasía construye un gran centro con f3."),
        arrows: [...arrows('plan', 'e7e5'), ...arrows('threat', 'd8h4')],
        marks: marks('weak', 'e1'),
      },
      {
        kind: 'puzzle',
        fen: FANTASY_TAKE,
          before: FANTASY_TAKE_LAST,
        text: l("Sound the alarm on the open diagonal.", "Toca alarma en la diagonal abierta."),
        moves: uci(FANTASY_TAKE, 'Qh4+'),
        why: l(
          '…Qh4+! is the point of the counter. Because f3 weakened e1–h4, White must answer a check while the e4 pawn and the rook on h1 become loose.',
          '¡…Dh4+! es la clave del contragolpe. Como f3 debilitó e1–h4, las blancas deben responder al jaque mientras el peón de e4 y la torre de h1 quedan flojos.',
        ),
        arrows: arrows('key', 'd8h4'),
        marks: marks('weak', 'e1 e4 h1'),
      },
      {
        kind: 'puzzle',
        fen: FANTASY_G3,
          before: FANTASY_G3_LAST,
        text: l("Keep the attack moving.", "Mantén el ataque en movimiento."),
        moves: uci(FANTASY_G3, 'Qxe4+'),
        why: l(
          '…Qxe4+! wins back the pawn with check. White’s king cannot settle, and the h1 rook is now exposed along the diagonal — the real cost of the greedy capture.',
          '¡…Dxe4+! recupera el peón con jaque. El rey blanco no puede estabilizarse y la torre de h1 ahora queda expuesta en la diagonal: el verdadero coste de la captura avara.',
        ),
        arrows: [...arrows('key', 'h4e4'), ...arrows('threat', 'e4h1')],
        marks: marks('weak', 'e1 h1'),
      },
      {
        kind: 'puzzle',
        fen: FANTASY_QE2,
          before: FANTASY_QE2_LAST,
        text: l("Collect the loose material the diagonal exposed.", "Cobra el material flojo que expuso la diagonal."),
        moves: uci(FANTASY_QE2, 'Qxh1'),
        why: l(
          '…Qxh1 wins the rook. The tactic worked because White’s f-pawn abandoned the king: one loosening move created the check, the loose centre and finally the loose rook.',
          '…Dxh1 gana la torre. La táctica funcionó porque el peón f blanco abandonó al rey: una sola jugada debilitadora creó el jaque, el centro flojo y finalmente la torre floja.',
        ),
        arrows: arrows('key', 'e4h1'),
        marks: marks('weak', 'h1 e1'),
      },
      
      
      {
        kind: 'puzzle',
        fen: PRETRAP,
          before: PRETRAP_LAST,
        text: l("Choose the knight move that survives and fights back.", "Elige la jugada de caballo que sobrevive y contraataca."),
        moves: uci(PRETRAP, 'Ndf6'),
        why: l(
          '…Ndf6! challenges e4 without walking into Nd6 mate. The natural-looking …Ngf6 loses because your own pieces become the walls of the mating net.',
          '¡…Cdf6! desafía e4 sin caer en el mate de Cd6. La natural …Cgf6 pierde porque tus propias piezas se convierten en las paredes de la red de mate.',
        ),
        arrows: [...arrows('key', 'd7f6'), ...arrows('threat', 'e4d6')],
        marks: marks('weak', 'd6 f7'),
      },
      {
        kind: 'concept',
        fen: after("Ndf6 Nf3 Nxe4 Qxe4", PRETRAP),
        text: l(
          "…Ndf6! challenges e4 without walking into Nd6 mate.",
          "¡…Cdf6! desafía e4 sin caer en el mate de Cd6.",
        ),
        arrows: [...arrows('key', 'd7f6'), ...arrows('threat', 'e4d6')],
        marks: marks('weak', 'd6 f7'),
      },
    ],
  },
]
