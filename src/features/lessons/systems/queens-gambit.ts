import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Queen's Gambit" opening guide, Remote Chess Academy
// "Crash Course in the Queen's Gambit", Rozman "How to Win at Chess" (structures),
// Silman "Reassess Your Chess" (Carlsbad and the minority attack). All text is original.

const GAMBIT = after('d4 d5 c4')
const GAMBIT_LAST = lastMoveOf('d4 d5 c4')
const WAITING = after('d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Bd3 dxc4')
const WAITING_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Bd3 dxc4')
const CARLSBAD = after('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O')
const CARLSBAD_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O')
const MINORITY = after('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O Re8 Qc2 Nf8 Rab1 a6 a4 Ng6')
const MINORITY_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O Re8 Qc2 Nf8 Rab1 a6 a4 Ng6')
const E5_BREAK = after('d4 d5 c4 dxc4 e3 e6 Bxc4 Nf6 Nc3 Be7 Nf3 a6 e4 b5 Bd3 Bb7 O-O Nbd7')
const E5_BREAK_LAST = lastMoveOf('d4 d5 c4 dxc4 e3 e6 Bxc4 Nf6 Nc3 Be7 Nf3 a6 e4 b5 Bd3 Bb7 O-O Nbd7')
const ELEPHANT_SETUP = after('d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5')
const ELEPHANT_SETUP_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5')
const ELEPHANT_BLUNDER = after('d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5')
const ELEPHANT_BLUNDER_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5')
const QGA_C6 = after('d4 d5 c4 dxc4 e3 b5 a4 c6')
const QGA_C6_LAST = lastMoveOf('d4 d5 c4 dxc4 e3 b5 a4 c6')
const ZIGZAG = after('d4 d5 c4 dxc4 e3 Nf6 Bxc4 Nc6 Nf3 Bg4')
const ZIGZAG_LAST = lastMoveOf('d4 d5 c4 dxc4 e3 Nf6 Bxc4 Nc6 Nf3 Bg4')

export const QUEENS_GAMBIT_INFO: SystemInfo = {
  id: 'queens-gambit',
  side: 'w',
  family: 'white-d4',
  name: { en: "Queen's Gambit", es: 'Gambito de Dama' },
  tagline: {
    en: 'Win the centre, then squeeze with Carlsbad plans',
    es: 'Gana el centro y luego ahoga con los planes de Carlsbad',
  },
}

const HOME = after('')
const HOME_LAST = lastMoveOf('')
const QG_MAIN_LINE = 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Bd3 c6 O-O'
const QG_TARGET = after(QG_MAIN_LINE)
const QG_TARGET_LAST = lastMoveOf(QG_MAIN_LINE)
const QG_QGA_LINE = 'd4 d5 c4 dxc4 e3 Nf6 Bxc4 e6 Nf3 Be7 Nc3 O-O O-O'
const QG_SLAV_LINE = 'd4 d5 c4 c6 Nc3 Nf6 cxd5 cxd5 Bg5 Nc6 e3 e6 Bd3 Be7 Nf3 O-O O-O'
const QG_TARRASCH_LINE = 'd4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O'
const QG_NF6_LINE = 'd4 Nf6 c4 e6 Nf3 d5 Nc3 Be7 Bg5 O-O e3 Nbd7 Bd3 c6 O-O'
const QG_GREEDY = after('d4 d5 c4 dxc4 e3 b5')
const QG_GREEDY_LAST = lastMoveOf('d4 d5 c4 dxc4 e3 b5')
const QG_MINORITY_A4 = after('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O Re8 Qc2 Nf8 Rab1 a6')
const QG_MINORITY_A4_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O Re8 Qc2 Nf8 Rab1 a6')
const QG_ELEPHANT_CHECK = after('d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8')
const QG_ELEPHANT_CHECK_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8')

const QG_MAIN_NOTES = {
  0: l('d4 takes a central square before asking Black the gambit question.', 'd4 toma una casilla central antes de plantear la pregunta del gambito.'),
  2: l('c4 attacks d5 from the flank. It is pressure, not a pawn you expect to lose.', 'c4 ataca d5 desde el flanco. Es presión, no un peón que esperas perder.'),
  4: l('The queen’s knight adds a second attacker to d5 and guards e4.', 'El caballo de dama añade un segundo atacante a d5 y protege e4.'),
  6: l('The bishop leaves before e3 closes its diagonal, and it pins the f6 knight.', 'El alfil sale antes de que e3 cierre su diagonal, y clava al caballo f6.'),
  8: l('e3 supports the centre and opens the light-squared bishop.', 'e3 sostiene el centro y abre al alfil de casillas blancas.'),
  10: l('Nf3 develops naturally and keeps both central breaks under control.', 'Cf3 desarrolla naturalmente y controla ambas rupturas centrales.'),
  12: l('The bishop chooses d3: active, centralised, and ready to recover on c4 if needed.', 'El alfil elige d3: activo, centralizado y listo para recuperar en c4 si hace falta.'),
  14: l('Castle before opening anything. The centre is strong only when your king is safe.', 'Enroca antes de abrir nada. El centro es fuerte solo cuando tu rey está seguro.'),
}
const QG_QGA_NOTES = {
  0: QG_MAIN_NOTES[0],
  2: QG_MAIN_NOTES[2],
  4: l('Not automatic Nc3: recovering the loan comes first, so e3 opens the bishop for immediate Bxc4.', 'No el automático Cc3: recuperar el préstamo va primero, así que e3 abre el alfil para Axc4 inmediato.'),
  6: l('Take back at once. Never chase the pawn while ignoring development.', 'Recupera enseguida. Nunca persigas el peón olvidando el desarrollo.'),
  8: l('Nf3 controls e5 and develops before the central expansion.', 'Cf3 controla e5 y desarrolla antes de la expansión central.'),
  10: l('The knight supports e4, the pawn break that turns space into pressure.', 'El caballo apoya e4, la ruptura que convierte espacio en presión.'),
  12: l('Castle, then use the half-open files instead of forcing the issue.', 'Enroca y luego usa las columnas semiabiertas en vez de forzar.'),
}
const QG_SLAV_NOTES = {
  0: QG_MAIN_NOTES[0],
  2: QG_MAIN_NOTES[2],
  4: QG_MAIN_NOTES[4],
  6: l('Not automatic Bg5: against …c6 the exchange is cleaner, so cxd5 makes Black declare a static centre.', 'No el automático Ag5: contra …c6 el cambio es más limpio, así que cxd5 obliga a las negras a declarar un centro estático.'),
  8: l('Develop outside the coming e3 chain and eye the kingside.', 'Desarrolla fuera de la futura cadena e3 y mira al flanco de rey.'),
  10: l('e3 builds the solid base behind d4.', 'e3 construye la base sólida detrás de d4.'),
  12: l('The bishop belongs on d3, watching h7 and the centre.', 'El alfil pertenece a d3, vigilando h7 y el centro.'),
  14: l('Nf3 completes development without blocking the c-file.', 'Cf3 completa el desarrollo sin bloquear la columna c.'),
  16: l('Castle, then use the Carlsbad pawn map to choose a side.', 'Enroca y luego usa el mapa de peones Carlsbad para elegir un flanco.'),
}
const QG_TARRASCH_NOTES = {
  0: QG_MAIN_NOTES[0],
  2: QG_MAIN_NOTES[2],
  4: QG_MAIN_NOTES[4],
  6: l('Not quiet development: …c5 attacks d4 now, so cxd5 fixes an isolated-pawn target before pieces move.', 'No desarrollo tranquilo: …c5 ataca d4 ahora, así que cxd5 fija un peón aislado como objetivo antes de mover piezas.'),
  8: l('Nf3 guards d4 and prevents the centre from becoming a free lunch.', 'Cf3 protege d4 y evita que el centro sea un regalo.'),
  10: l('Fianchetto only after the centre is fixed: the bishop will watch d5.', 'Fianchetta solo cuando el centro está fijo: el alfil vigilará d5.'),
  12: l('The bishop completes the pressure system against the isolated pawn.', 'El alfil completa el sistema de presión contra el peón aislado.'),
  14: l('Castle, then attack the d5 pawn with pieces rather than pawn moves.', 'Enroca y luego ataca el peón d5 con piezas, no con peones.'),
}
const QG_NF6_NOTES = {
  0: QG_MAIN_NOTES[0],
  2: QG_MAIN_NOTES[2],
  4: l('Not automatic Nc3: without …d5 there is nothing to attack, so Nf3 develops and waits for the transposition.', 'No el automático Cc3: sin …d5 no hay nada que atacar, así que Cf3 desarrolla y espera la transposición.'),
  6: QG_MAIN_NOTES[4],
  8: QG_MAIN_NOTES[6],
  10: QG_MAIN_NOTES[8],
  12: QG_MAIN_NOTES[12],
  14: QG_MAIN_NOTES[14],
}
const QG_MAIN_THEIRS = {
  1: l('Black claims the centre and accepts a target on d5; c4 immediately uses that pawn as your leverage point.', 'Las negras toman el centro y aceptan un objetivo en d5; c4 usa enseguida ese peón como tu punto de apoyo.'),
  3: l('Black reinforces d5 and opens the f8-bishop; the c8-bishop is locked inside, while Nc3 adds more pressure.', 'Las negras refuerzan d5 y abren el alfil f8; el alfil c8 queda encerrado, mientras Cc3 añade más presión.'),
  5: l('Black develops, controls e4 and prepares castling; it does not solve c8, so Bg5 pins the defender before e3.', 'Las negras desarrollan, controlan e4 y preparan el enroque; no solucionan c8, así que Ag5 clava al defensor antes de e3.'),
  7: l('Black unpins the knight and prepares castling; the bishop stays passive, while e3 opens your own bishop.', 'Las negras desclavan al caballo y preparan el enroque; el alfil queda pasivo, mientras e3 abre tu propio alfil.'),
  9: l('Black secures the king before striking back; it gives you a tempo, and Nf3 develops while watching central breaks.', 'Las negras ponen seguro al rey antes de golpear; te regalan un tiempo, y Cf3 desarrolla vigilando las rupturas centrales.'),
  11: l('Black completes development and supports central breaks; it keeps c8 shut, while Bd3 finishes your active setup.', 'Las negras completan el desarrollo y apoyan rupturas centrales; mantienen cerrado c8, mientras Ad3 termina tu estructura activa.'),
  13: l('Black reinforces the centre and waits; it is passive, so castling keeps your lead in development.', 'Las negras refuerzan el centro y esperan; es pasivo, así que el enroque conserva tu ventaja de desarrollo.'),
}
const QG_QGA_THEIRS = {
  1: QG_MAIN_THEIRS[1],
  3: l('Black grabs the pawn, hoping you chase it; e3 opens the bishop and reclaims it.', 'Las negras toman el peón esperando que lo persigas; e3 abre el alfil y lo recupera.'),
  5: l('Black develops and controls e4 before you expand; it abandons c4’s defence, so Bxc4 restores material with development.', 'Las negras desarrollan y controlan e4 antes de tu expansión; abandonan la defensa de c4, así que Axc4 recupera material desarrollando.'),
  7: l('Black solidifies and frees the f8-bishop; it locks in c8, while Nf3 keeps your development lead.', 'Las negras consolidan y liberan el alfil f8; encierran c8, mientras Cf3 conserva tu ventaja de desarrollo.'),
  9: l('Black prepares castling and stays compact; it concedes the centre, so Nc3 builds toward e4.', 'Las negras preparan el enroque y se mantienen compactas; ceden el centro, así que Cc3 construye hacia e4.'),
  11: l('Black gets safe before counterplay; it allows your central majority, and castling connects your rooks for e4.', 'Las negras se ponen seguras antes del contrajuego; permiten tu mayoría central, y el enroque conecta tus torres para e4.'),
}
const QG_SLAV_THEIRS = {
  1: QG_MAIN_THEIRS[1],
  3: l('Black supports d5 without blocking c8; it costs a tempo and cedes the initiative, so Nc3 keeps development simple.', 'Las negras apoyan d5 sin bloquear c8; cuesta un tiempo y ceden la iniciativa, así que Cc3 mantiene simple el desarrollo.'),
  5: l('Black develops and controls e4; it allows the exchange structure, so cxd5 makes Black declare the centre.', 'Las negras desarrollan y controlan e4; permiten la estructura de cambio, así que cxd5 obliga a declarar el centro.'),
  7: l('Black recaptures symmetrically and avoids structural damage; the position becomes static, and Bg5 develops outside your chain.', 'Las negras recapturan simétricamente y evitan daño estructural; la posición se vuelve estática, y Ag5 desarrolla fuera de tu cadena.'),
  9: l('Black develops actively and pressures d4; it delays kingside completion, while e3 keeps your centre safe.', 'Las negras desarrollan activamente y presionan d4; retrasan completar el flanco de rey, mientras e3 mantiene seguro tu centro.'),
  11: l('Black solidifies d5 and frees the f8-bishop; c8 still has little scope, so Bd3 takes the active diagonal.', 'Las negras afirman d5 y liberan el alfil f8; c8 sigue con poco alcance, así que Ad3 toma la diagonal activa.'),
  13: l('Black prepares castling without counterplay; the setup is passive, and Nf3 completes your harmonious development.', 'Las negras preparan el enroque sin contrajuego; la estructura es pasiva, y Cf3 completa tu desarrollo armonioso.'),
  15: l('Black reaches safety but accepts a quiet position; castling too connects your rooks for the Carlsbad minority plan.', 'Las negras alcanzan seguridad pero aceptan una posición tranquila; enrocar también conecta tus torres para el plan de minoría Carlsbad.'),
}
const QG_TARRASCH_THEIRS = {
  1: QG_MAIN_THEIRS[1],
  3: QG_MAIN_THEIRS[3],
  5: l('Black challenges your centre immediately for active piece play; it accepts an isolated pawn, so cxd5 fixes that target.', 'Las negras desafían tu centro enseguida por juego activo; aceptan un peón aislado, así que cxd5 fija ese objetivo.'),
  7: l('Black recaptures toward the centre and keeps pieces active; the isolated d5-pawn remains, while Nf3 attacks and defends.', 'Las negras recapturan hacia el centro y mantienen piezas activas; el peón aislado d5 permanece, mientras Cf3 ataca y defiende.'),
  9: l('Black develops and defends d5; it ties pieces to the pawn, so g3 prepares long-diagonal pressure.', 'Las negras desarrollan y defienden d5; atan piezas al peón, así que g3 prepara presión de gran diagonal.'),
  11: l('Black develops and protects d5 again; it uses time on defence, while Bg2 adds another attacker.', 'Las negras desarrollan y protegen otra vez d5; usan tiempo en defensa, mientras Ag2 añade otro atacante.'),
  13: l('Black finishes kingside development without solving d5; castling first keeps your pressure safe and permanent.', 'Las negras terminan el desarrollo de rey sin resolver d5; enrocar primero mantiene tu presión segura y permanente.'),
  15: l('Black reaches safety, yet the isolated pawn remains a lifelong target; your pieces already surround it.', 'Las negras alcanzan seguridad, pero el peón aislado sigue siendo un objetivo permanente; tus piezas ya lo rodean.'),
}
const QG_NF6_THEIRS = {
  1: l('Black develops flexibly and delays ...d5; it concedes a central tempo, so c4 claims space immediately.', 'Las negras desarrollan con flexibilidad y retrasan ...d5; ceden un tiempo central, así que c4 reclama espacio enseguida.'),
  3: l('Black keeps a compact centre and opens the bishop; it locks c8 inside, while Nf3 develops without commitment.', 'Las negras mantienen un centro compacto y abren el alfil; encierran c8, mientras Cf3 desarrolla sin compromiso.'),
  5: l('Black finally occupies the centre and transposes to the Queen’s Gambit; the delay costs flexibility, and Nc3 increases the pressure.', 'Las negras por fin ocupan el centro y transponen al Gambito; la demora cuesta flexibilidad, y Cc3 aumenta la presión.'),
  7: l('Black prepares castling with a solid bishop; it stays passive, and Bg5 pins the key defender outside your chain.', 'Las negras preparan el enroque con un alfil sólido; siguen pasivas, y Ag5 clava al defensor clave fuera de tu cadena.'),
  9: l('Black reaches safety before central counterplay; the position stays passive, and e3 opens your bishop while supporting d4.', 'Las negras alcanzan seguridad antes del contrajuego central; la posición sigue pasiva, y e3 abre tu alfil mientras apoya d4.'),
  11: l('Black finishes development but buries c8 behind e6 and d7; Bd3 takes the active square unopposed.', 'Las negras terminan el desarrollo pero entierran c8 tras e6 y d7; Ad3 toma sin oposición la casilla activa.'),
  13: QG_MAIN_THEIRS[13],
}

const QUEENS_GAMBIT_SETUP: Lesson = {
  id: 'queens-gambit-setup',
  category: 'systems',
  system: 'queens-gambit',
  level: 1,
  side: 'w',
  title: l('Build the Queen’s Gambit from move one', 'Construye el Gambito de Dama desde la primera jugada'),
  intro: l(
    'The Queen’s Gambit is a question asked move by move. Build the answer with your own hands: guided first, then from memory, then against the main ways Black replies.',
    'El Gambito de Dama es una pregunta hecha jugada a jugada. Construye la respuesta con tus propias manos: primero guiado, luego de memoria y después contra las respuestas principales negras.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: QG_TARGET,
          before: QG_TARGET_LAST,
      text: l(
        'Target: c4 pressure, both knights out, bishop outside the chain, king castled.',
        'Objetivo: presión de c4, ambos caballos fuera, alfil fuera de la cadena, rey enrocado.',
      ),
      arrows: arrows('key', 'c4d5 g5f6'),
      marks: marks('key', 'd5 e4'),
    },
    { kind: 'walk', fen: HOME,
          before: HOME_LAST, side: 'w', mode: 'guided', line: QG_MAIN_LINE, notes: QG_MAIN_NOTES, theirNotes: QG_MAIN_THEIRS, text: l('Play the classical Queen’s Gambit setup — every move has a reason.', 'Juega la estructura clásica del Gambito: cada jugada tiene una razón.') },
    { kind: 'walk', fen: HOME,
          before: HOME_LAST, side: 'w', mode: 'recall', line: QG_MAIN_LINE, notes: QG_MAIN_NOTES, theirNotes: QG_MAIN_THEIRS, text: l('Now from memory. Same question, same development, no arrows.', 'Ahora de memoria. La misma pregunta y el mismo desarrollo, sin flechas.') },
    { kind: 'walk', fen: HOME,
          before: HOME_LAST, side: 'w', mode: 'guided', line: QG_QGA_LINE, notes: QG_QGA_NOTES, theirNotes: QG_QGA_THEIRS, text: l('Black accepts with …dxc4. Follow the arrows: recover the loan without losing time.', 'Las negras aceptan con …dxc4. Sigue las flechas: recupera el préstamo sin perder tiempo.') },
    { kind: 'walk', fen: HOME,
          before: HOME_LAST, side: 'w', mode: 'recall', line: QG_QGA_LINE, notes: QG_QGA_NOTES, theirNotes: QG_QGA_THEIRS, text: l('The Queen’s Gambit Accepted line from memory.', 'La línea del Gambito Aceptado de memoria.') },
    { kind: 'walk', fen: HOME,
          before: HOME_LAST, side: 'w', mode: 'recall', line: QG_SLAV_LINE, notes: QG_SLAV_NOTES, theirNotes: QG_SLAV_THEIRS, text: l('Black chooses the Slav …c6. From memory — use the clean exchange setup.', 'Las negras eligen el eslavo …c6. De memoria: usa la estructura limpia del cambio.') },
    { kind: 'walk', fen: HOME,
          before: HOME_LAST, side: 'w', mode: 'recall', line: QG_TARRASCH_LINE, notes: QG_TARRASCH_NOTES, theirNotes: QG_TARRASCH_THEIRS, text: l('Black strikes with the Tarrasch …c5. From memory — exchange, then pressure d5.', 'Las negras golpean con el Tarrasch …c5. De memoria: cambia y luego presiona d5.') },
    { kind: 'walk', fen: HOME,
          before: HOME_LAST, side: 'w', mode: 'recall', line: QG_NF6_LINE, notes: QG_NF6_NOTES, theirNotes: QG_NF6_THEIRS, text: l('Black starts with …Nf6 and transposes later. From memory — recognise the same setup.', 'Las negras empiezan con …Cf6 y transponen después. De memoria: reconoce la misma estructura.') },
    {
      kind: 'concept',
      fen: QG_TARGET,
          before: QG_TARGET_LAST,
      text: l(
        'Five Black replies, one answer: c4 pressure, then develop around it.',
        'Cinco respuestas negras, una respuesta: presión de c4 y desarrollo a su alrededor.',
      ),
      marks: marks('key', 'c4 d4 e4'),
    },
  ],
}

export const QUEENS_GAMBIT: Lesson[] = [
  QUEENS_GAMBIT_SETUP,
  {
    id: 'queens-gambit-1',
    category: 'systems',
    system: 'queens-gambit',
    level: 2,
    side: 'w',
    title: l("Queen's Gambit: the real point", 'Gambito de Dama: la verdadera idea'),
    intro: l(
      'Learn why 2.c4 is pressure rather than a real pawn sacrifice, how to punish greedy pawn-grabbing, and which central breaks decide the Queen’s Gambit.',
      'Aprende por qué 2.c4 es presión y no un verdadero sacrificio, cómo castigar la avaricia y qué rupturas centrales deciden el Gambito de Dama.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: GAMBIT,
          before: GAMBIT_LAST,
        text: l(
          'c4 asks: capture and lose the centre, or decline under pressure.',
          'c4 pregunta: captura y pierdes el centro, o declina bajo presión.',
        ),
        arrows: arrows('threat', 'c4d5'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: WAITING,
          before: WAITING_LAST,
        text: l('Recover the pawn cleanly and keep development flowing.', 'Recupera el peón limpiamente y mantén el desarrollo.'),
        moves: uci(WAITING, 'Bxc4'),
        why: l(
          'Bxc4 restores material equality and keeps development flowing. Black’s point was tempo: your bishop moved twice, so next you must use your active pieces rather than drift.',
          'Axc4 restaura la igualdad material y mantiene fluido el desarrollo. La idea negra fue ganar tiempo: tu alfil se movió dos veces, así que ahora debes usar tus piezas activas.',
        ),
        arrows: arrows('key', 'd3c4'),
      },
      {
        kind: 'puzzle',
        fen: QG_GREEDY,
          before: QG_GREEDY_LAST,
        text: l('Punish the pawn-grab by sawing at the pawn that protects it.', 'Castiga el robo de peón serrando el peón que lo protege.'),
        moves: uci(QG_GREEDY, 'a4'),
        why: l(
          'a4! saws at the pawn that protects c4. Black must weaken the queenside or hand the pawn back, which is why the gambit pawn is only a loan.',
          '¡a4! sierra el peón que protege c4. Las negras deben debilitar el flanco de dama o devolver el peón; por eso el peón del gambito es solo un préstamo.',
        ),
        arrows: arrows('key', 'a2a4'),
        marks: marks('weak', 'b5 c4'),
      },
      {
        kind: 'concept',
        fen: 'rnbqkbnr/p3pppp/2p5/8/PppP4/4PQ2/1P3PPP/RNB1KBNR w KQkq - 0 6',
        text: l(
          'a4! saws the pawn loose: …b5 falls, …c4 returns.',
          '¡a4! serra el peón: …b5 cae y …c4 vuelve.',
        ),
        arrows: arrows('key', 'a2a4'),
        marks: marks('weak', 'b5 c4'),
      },
    ],
  },
  {
    id: 'queens-gambit-2',
    category: 'systems',
    system: 'queens-gambit',
    level: 3,
    side: 'w',
    title: l('Carlsbad plans and pawn breaks', 'Planes de Carlsbad y rupturas'),
    intro: l(
      'The Queen’s Gambit becomes dangerous when you know the structure: minority attack on the queenside, central breaks, and the isolated-pawn trade-off.',
      'El Gambito de Dama se vuelve peligroso cuando conoces la estructura: ataque de minoría, rupturas centrales y el equilibrio del peón aislado.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: CARLSBAD,
          before: CARLSBAD_LAST,
        text: l(
          'Carlsbad map: you own the c-file, Black the e-file. Play where your pawns point.',
          'Mapa Carlsbad: tú mandas en la columna c, las negras en la e. Juega hacia donde apuntan tus peones.',
        ),
        arrows: [...arrows('plan', 'c1c7'), ...arrows('threat', 'e8e1')],
        marks: marks('key', 'c6 d5'),
      },
      {
        kind: 'puzzle',
        fen: MINORITY,
          before: MINORITY_LAST,
        text: l('Start the minority attack before Black’s knights settle.', 'Inicia el ataque de minoría antes de que los caballos negros se instalen.'),
        moves: uci(MINORITY, 'b4'),
        why: l(
          'b4 begins the march to b5. If Black exchanges there, a backward c6-pawn or an open queenside file remains as a long-term target.',
          'b4 inicia la marcha hasta b5. Si las negras cambian allí, queda un peón c6 retrasado o una columna abierta como objetivo a largo plazo.',
        ),
        arrows: arrows('plan', 'b4b5'),
        marks: marks('weak', 'c6'),
      },
      {
        kind: 'puzzle',
        fen: E5_BREAK,
          before: E5_BREAK_LAST,
        text: l('Your centre is ready — strike while the king still stands in the middle.', 'Tu centro está listo: golpea mientras el rey sigue en el centro.'),
        moves: uci(E5_BREAK, 'e5'),
        why: l(
          'e5 drives the f6-knight away before Black castles or strikes with ...c5. Opening the centre while the king sits on e8 makes every developed white piece stronger.',
          'e5 expulsa al caballo de f6 antes de que las negras enroquen o golpeen con ...c5. Abrir el centro con el rey en e8 fortalece cada pieza blanca desarrollada.',
        ),
        arrows: arrows('plan', 'e4e5'),
        marks: marks('key', 'e8'),
      },
      {
        kind: 'puzzle',
        fen: QG_MINORITY_A4,
          before: QG_MINORITY_A4_LAST,
        text: l('Fix the queenside target before the pawn contact — stop the break first.', 'Fija el objetivo de dama antes del contacto de peones: detén primero la ruptura.'),
        moves: uci(QG_MINORITY_A4, 'a4'),
        why: l(
          'a4! stops …b5 and prepares b4–b5 under your control. The minority attack succeeds because Black’s queenside is fixed before the pawn contact.',
          '¡a4! impide …b5 y prepara b4-b5 bajo tu control. El ataque de minoría funciona porque el flanco de dama negro queda fijado antes del contacto.',
        ),
        arrows: arrows('plan', 'a2a4 b2b4 b4b5'),
        marks: marks('weak', 'c6 b6'),
      },
      {
        kind: 'concept',
        fen: 'r1bqr1k1/1p3ppp/p1pb1nn1/3p2B1/PP1P4/2NBPN2/2Q2PPP/1R3RK1 w - - 1 14',
        text: l(
          'Fixed target: b4–b5 softens c6.',
          'Objetivo fijado: b4-b5 ablanda c6.',
        ),
        arrows: arrows('plan', 'a2a4 b2b4 b4b5'),
        marks: marks('weak', 'c6 b6'),
      },
    ],
  },
  {
    id: 'queens-gambit-3',
    category: 'systems',
    system: 'queens-gambit',
    level: 4,
    side: 'w',
    title: l('Traps, greed and punishment', 'Trampas, codicia y castigo'),
    intro: l(
      'The Queen’s Gambit punishes players who grab pawns or believe pins blindly. Learn the Elephant Trap, the Cambridge Springs warning, and White’s fastest counterattacks.',
      'El Gambito de Dama castiga a quienes toman peones o creen ciegamente en las clavadas. Aprende la trampa del Elefante, la advertencia de Cambridge Springs y los contrataques más rápidos.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: ELEPHANT_SETUP,
          before: ELEPHANT_SETUP_LAST,
        text: l(
          'The pin can be a mirage: the queen on the long diagonal is bait, not a prize.',
          'La clavada puede ser un espejismo: la dama de la diagonal larga es cebo, no un premio.',
        ),
        arrows: [...arrows('threat', 'c3d5'), ...arrows('key', 'g5d8')],
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: ELEPHANT_BLUNDER,
          before: ELEPHANT_BLUNDER_LAST,
        text: l('Black to move: punish the Elephant Trap.', 'Juegan las negras: castiga la trampa del Elefante.'),
        moves: uci(ELEPHANT_BLUNDER, 'Nxd5'),
        why: l(
          'Nxd5! offers the queen. If Bxd8, then ...Bb4+ forces Qd2, ...Bxd2+ and only after Kxd2 does Black play ...Kxd8 — Black wins a piece.',
          '¡Cxd5! ofrece la dama. Si Axd8, entonces ...Ab4+ obliga Dd2, ...Axd2+ y solo tras Rxd2 las negras juegan ...Rxd8: ganan una pieza.',
        ),
        arrows: arrows('key', 'f6d5 f8b4'),
      },
      {
        kind: 'puzzle',
        fen: QGA_C6,
          before: QGA_C6_LAST,
        text: l('Break Black’s queenside chain.', 'Rompe la cadena de flanco de dama negra.'),
        moves: uci(QGA_C6, 'axb5'),
        why: l(
          'axb5 tears the support away. If Black recaptures, both b7 and c6 leave the long diagonal, so Qf3 ideas can spear the rook on a8 — greed becomes a structural disaster.',
          'axb5 arranca el soporte. Si las negras retoman, b7 y c6 abandonan la gran diagonal, y las ideas con Df3 pueden ensartar la torre a8; la codicia se vuelve un desastre estructural.',
        ),
        arrows: arrows('key', 'a4b5'),
        marks: marks('weak', 'a8 c6'),
      },
      {
        kind: 'puzzle',
        fen: ZIGZAG,
          before: ZIGZAG_LAST,
        text: l('Zigzag the queen to hit both soft points at once.', 'Haz zigzag con la dama para golpear ambos puntos débiles a la vez.'),
        moves: uci(ZIGZAG, 'Qb3'),
        why: l(
          'Qb3! hits b7 and f7 while the bishop is away from the queenside. Black cannot chase the queen and defend both soft points at once.',
          '¡Db3! golpea b7 y f7 mientras el alfil está lejos del flanco de dama. Las negras no pueden expulsar la dama y defender ambos puntos blandos a la vez.',
        ),
        arrows: arrows('threat', 'b3b7 b3f7'),
        marks: marks('weak', 'b7 f7'),
      },
      {
        kind: 'puzzle',
        fen: QG_ELEPHANT_CHECK,
          before: QG_ELEPHANT_CHECK_LAST,
        text: l('Black: the check that springs the trap.', 'Negras: el jaque que dispara la trampa.'),
        moves: uci(QG_ELEPHANT_CHECK, 'Bb4+'),
        why: l(
          'Bb4+! is the point. The check forces a block or capture sequence in which Black wins the queen back with interest before recapturing on d8.',
          '¡Ab4+! es la clave. El jaque obliga una secuencia de interposición o captura en la que las negras recuperan la dama con intereses antes de retomar en d8.',
        ),
        arrows: arrows('key', 'f8b4'),
        marks: marks('weak', 'd2 d8'),
      },
      {
        kind: 'concept',
        fen: 'r1bk3r/pppn1ppp/8/3n4/1b1PP3/8/PP1Q1PPP/R3KBNR b KQ - 0 9',
        text: l(
          '…Bb4+! springs it: Qd2 falls, then …Bxd2+.',
          '…Ab4+! la dispara: Dd2 cae y luego …Axd2+.',
        ),
        arrows: arrows('key', 'f8b4'),
        marks: marks('weak', 'd2 d8'),
      },
    ],
  },
]
