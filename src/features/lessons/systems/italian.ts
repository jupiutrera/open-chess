import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Remote Chess Academy's two Italian Game crash courses, Rozman
// "How to Win at Chess" (opening principles and gambit logic), and "Openings for Beginners"
// (the Giuoco Piano/Evans move order). All teaching text is original.

const BISHOP = after('e4 e5 Nf3 Nc6 Bc4')
const BISHOP_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4')
const GIUOCO = after('e4 e5 Nf3 Nc6 Bc4 Bc5')
const GIUOCO_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5')
const PIANISSIMO = after('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O')
const PIANISSIMO_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O')
const PINNED = after('e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Nc3 O-O Bg5 d6 Nd5 h6')
const PINNED_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Nc3 O-O Bg5 d6 Nd5 h6')
const D5_POSITION = after('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3')
const D5_POSITION_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3')
const FRIED = after('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5')
const FRIED_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5')
const TRAXLER = after('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5')
const TRAXLER_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5')
const ITTRAP = after('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Nxc3 bxc3 Bxc3')
const ITTRAP_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Nxc3 bxc3 Bxc3')
const INITIAL = after('')
const INITIAL_LAST = lastMoveOf('')
const SETUP_TARGET = after('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3')
const SETUP_TARGET_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3')
const RECAPTURE_CENTRE = after('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4')
const RECAPTURE_CENTRE_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4')
const PIN_QUESTION = after('e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Nc3 O-O Bg5 d6')
const PIN_QUESTION_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Nc3 O-O Bg5 d6')
const EVANS_ACCEPTED = after('e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4')
const EVANS_ACCEPTED_LAST = lastMoveOf('e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4')

const SETUP_MAIN = 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3'
const SETUP_MAIN_NOTES = {
  0: l('e4 claims the centre and opens lines for both bishops.', 'e4 ocupa el centro y abre líneas para ambos alfiles.'),
  2: l('Nf3 attacks e5 while developing the king’s knight.', 'Cf3 ataca e5 mientras desarrolla el caballo del rey.'),
  4: l('Bc4 points at f7, Black’s softest square.', 'Ac4 apunta a f7, la casilla más blanda de las negras.'),
  6: l('c3 prepares d4 without blocking your bishop.', 'c3 prepara d4 sin bloquear tu alfil.'),
  8: l('d4 strikes before Black finishes development.', 'd4 golpea antes de que las negras terminen el desarrollo.'),
  10: l('Recapture toward the centre and open the e-file.', 'Recaptura hacia el centro y abre la columna e.'),
  12: l('Nc3 invests a pawn in rapid development.', 'Cc3 invierte un peón en desarrollo rápido.'),
}
const SETUP_MAIN_THEIR_NOTES = {
  1: l('Black claims centre space and opens the bishops; e5 becomes a target, and your Nf3 attacks it immediately.', 'Las negras toman espacio central y abren los alfiles; e5 queda como objetivo, y tu Cf3 lo ataca de inmediato.'),
  3: l('Black defends e5 and develops, but blocks the c-pawn; Bc4 keeps pointing your bishop at f7.', 'Las negras defienden e5 y desarrollan, pero bloquean el peón c; Ac4 sigue apuntando tu alfil a f7.'),
  5: l('Black mirrors your active bishop and eyes f2, but gives d4 a target; c3 prepares that central strike.', 'Las negras copian tu alfil activo y miran f2, pero dan un objetivo a d4; c3 prepara ese golpe central.'),
  7: l('Black develops and attacks e4, but leaves the centre tense; your d4 strike matters more than defending passively.', 'Las negras desarrollan y atacan e4, pero dejan el centro tenso; tu golpe d4 importa más que defender pasivamente.'),
  9: l('Black releases tension to avoid being squeezed, but opens the c3 pawn’s road; recapture toward the centre.', 'Las negras sueltan la tensión para no ser estranguladas, pero abren el camino del peón c3; recaptura hacia el centro.'),
  11: l('Black checks to disrupt development and pin the knight; Nc3 accepts the pin because castling breaks it.', 'Las negras dan jaque para alterar el desarrollo y clavar el caballo; Cc3 acepta la clavada porque enrocar la rompe.'),
}
const SETUP_TK = 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2'
const SETUP_TK_NOTES = {
  0: l('e4 claims the centre immediately.', 'e4 ocupa el centro de inmediato.'),
  2: l('Nf3 develops while attacking e5.', 'Cf3 desarrolla mientras ataca e5.'),
  4: l('Bc4 is the Italian signature, aimed at f7.', 'Ac4 es la firma italiana, apuntando a f7.'),
  6: l('Against the Two Knights, Ng5 hits f7 first.', 'Contra el Dos Caballos, Cg5 golpea primero f7.'),
  8: l('exd5 opens lines before Black can castle.', 'exd5 abre líneas antes de que las negras enroquen.'),
  10: l('Bb5+ keeps the initiative with check.', 'Ab5+ mantiene la iniciativa con jaque.'),
  12: l('dxc6 tears open Black’s queenside.', 'dxc6 rompe el flanco de dama negro.'),
  14: l('Be2 keeps the bishop safe and completes development.', 'Ae2 mantiene seguro el alfil y completa el desarrollo.'),
}
const SETUP_TK_THEIR_NOTES = {
  1: l('Black claims centre space and opens the bishops; e5 becomes a target, and your Nf3 attacks it immediately.', 'Las negras toman espacio central y abren los alfiles; e5 queda como objetivo, y tu Cf3 lo ataca de inmediato.'),
  3: l('Black defends e5 and develops, but blocks the c-pawn; Bc4 keeps pointing your bishop at f7.', 'Las negras defienden e5 y desarrollan, pero bloquean el peón c; Ac4 sigue apuntando tu alfil a f7.'),
  5: l('Black counterattacks e4 instead of copying, but leaves f7 tender; Ng5 exploits that before castling.', 'Las negras contraatacan e4 en vez de copiar, pero dejan tierno f7; Cg5 lo explota antes del enroque.'),
  7: l('Black blocks the bishop and frees pieces, sacrificing a pawn for speed; exd5 keeps lines opening.', 'Las negras bloquean al alfil y liberan piezas, sacrificando un peón por velocidad; exd5 sigue abriendo líneas.'),
  9: l('Black preserves the knight and attacks your bishop, but lands offside; Bb5+ uses the queenside confusion.', 'Las negras conservan el caballo y atacan tu alfil, pero quedan al margen; Ab5+ usa la confusión del flanco de dama.'),
  11: l('Black tries to trap your advanced pawn and keep material, but weakens d6; dxc6 tears the structure open.', 'Las negras intentan atrapar tu peón avanzado y conservar material, pero debilitan d6; dxc6 rompe la estructura.'),
  13: l('Black keeps pieces active at the cost of broken pawns; Be2 completes development before they untangle.', 'Las negras conservan piezas activas a costa de peones rotos; Ae2 completa el desarrollo antes de que se desenreden.'),
}
const SETUP_BE7 = 'e4 e5 Nf3 Nc6 Bc4 Be7 d4 exd4 Nxd4 Nf6 Nc3 O-O O-O'
const SETUP_BE7_NOTES = {
  0: l('e4 claims the centre immediately.', 'e4 ocupa el centro de inmediato.'),
  2: l('Nf3 develops while attacking e5.', 'Cf3 desarrolla mientras ataca e5.'),
  4: l('Bc4 still points at f7.', 'Ac4 sigue apuntando a f7.'),
  6: l('Against quiet …Be7, strike the centre at once.', 'Contra el tranquilo …Ae7, golpea el centro de inmediato.'),
  8: l('Nxd4 centralizes the knight and keeps pressure.', 'Cxd4 centraliza el caballo y mantiene la presión.'),
  10: l('Nc3 develops and protects the advanced knight.', 'Cc3 desarrolla y protege el caballo avanzado.'),
  12: l('Castle: your king leaves the open centre.', 'Enroca: tu rey abandona el centro abierto.'),
}
const SETUP_BE7_THEIR_NOTES = {
  1: l('Black claims centre space and opens the bishops; e5 becomes a target, and your Nf3 attacks it immediately.', 'Las negras toman espacio central y abren los alfiles; e5 queda como objetivo, y tu Cf3 lo ataca de inmediato.'),
  3: l('Black defends e5 and develops, but blocks the c-pawn; Bc4 keeps pointing your bishop at f7.', 'Las negras defienden e5 y desarrollan, pero bloquean el peón c; Ac4 sigue apuntando tu alfil a f7.'),
  5: l('Black chooses a solid bishop and avoids theory, but passes on counterplay; d4 claims the free centre.', 'Las negras eligen un alfil sólido y evitan teoría, pero renuncian al contrajuego; d4 toma el centro libre.'),
  7: l('Black exchanges before being overrun, yet cedes central influence; Nxd4 develops your knight with tempo.', 'Las negras cambian antes de ser arrolladas, pero ceden influencia central; Cxd4 desarrolla tu caballo con tiempo.'),
  9: l('Black finally attacks e4 and develops, but remains cramped; Nc3 protects everything without slowing down.', 'Las negras por fin atacan e4 y desarrollan, pero siguen apretadas; Cc3 lo protege todo sin frenarse.'),
  11: l('Black secures the king before counterattacking, but concedes you the first move; castle too and keep pressure.', 'Las negras aseguran al rey antes de contraatacar, pero te conceden la iniciativa; enroca también y mantén presión.'),
}
const SETUP_D6 = 'e4 e5 Nf3 Nc6 Bc4 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 O-O'
const SETUP_D6_NOTES = {
  0: l('e4 claims the centre immediately.', 'e4 ocupa el centro de inmediato.'),
  2: l('Nf3 develops while attacking e5.', 'Cf3 desarrolla mientras ataca e5.'),
  4: l('Bc4 still points at f7.', 'Ac4 sigue apuntando a f7.'),
  6: l('Passive …d6 allows an immediate central strike.', 'El pasivo …d6 permite un golpe central inmediato.'),
  8: l('Nxd4 centralizes the knight with tempo.', 'Cxd4 centraliza el caballo con tiempo.'),
  10: l('Nc3 develops and reinforces the centre.', 'Cc3 desarrolla y refuerza el centro.'),
  12: l('Castle before opening more lines.', 'Enroca antes de abrir más líneas.'),
}
const SETUP_D6_THEIR_NOTES = {
  1: l('Black claims centre space and opens the bishops; e5 becomes a target, and your Nf3 attacks it immediately.', 'Las negras toman espacio central y abren los alfiles; e5 queda como objetivo, y tu Cf3 lo ataca de inmediato.'),
  3: l('Black defends e5 and develops, but blocks the c-pawn; Bc4 keeps pointing your bishop at f7.', 'Las negras defienden e5 y desarrollan, pero bloquean el peón c; Ac4 sigue apuntando tu alfil a f7.'),
  5: l('Black reinforces e5 and stays solid, but locks the dark bishop behind pawns; d4 exploits the passivity.', 'Las negras refuerzan e5 y se mantienen sólidas, pero encierran al alfil de casillas oscuras; d4 explota la pasividad.'),
  7: l('Black exchanges before being overrun, yet cedes central influence; Nxd4 develops your knight with tempo.', 'Las negras cambian antes de ser arrolladas, pero ceden influencia central; Cxd4 desarrolla tu caballo con tiempo.'),
  9: l('Black finally attacks e4 and develops, but remains cramped; Nc3 protects everything without slowing down.', 'Las negras por fin atacan e4 y desarrollan, pero siguen apretadas; Cc3 lo protege todo sin frenarse.'),
  11: l('Black finishes development modestly, but accepts less space; castle before opening even more lines.', 'Las negras terminan modestamente el desarrollo, pero aceptan menos espacio; enroca antes de abrir más líneas.'),
}
const SETUP_G6 = 'e4 e5 Nf3 Nc6 Bc4 g6 c3 Bg7 d4 exd4 cxd4 d6 Nc3'
const SETUP_G6_NOTES = {
  0: l('e4 claims the centre immediately.', 'e4 ocupa el centro de inmediato.'),
  2: l('Nf3 develops while attacking e5.', 'Cf3 desarrolla mientras ataca e5.'),
  4: l('Bc4 still points at f7.', 'Ac4 sigue apuntando a f7.'),
  6: l('Against …g6, prepare a broad centre with c3.', 'Contra …g6, prepara un centro amplio con c3.'),
  8: l('d4 occupies the middle before Black is organised.', 'd4 ocupa el centro antes de que las negras se organicen.'),
  10: l('Recapture toward the centre.', 'Recaptura hacia el centro.'),
  12: l('Nc3 develops and defends your broad centre.', 'Cc3 desarrolla y defiende tu centro amplio.'),
}
const SETUP_G6_THEIR_NOTES = {
  1: l('Black claims centre space and opens the bishops; e5 becomes a target, and your Nf3 attacks it immediately.', 'Las negras toman espacio central y abren los alfiles; e5 queda como objetivo, y tu Cf3 lo ataca de inmediato.'),
  3: l('Black defends e5 and develops, but blocks the c-pawn; Bc4 keeps pointing your bishop at f7.', 'Las negras defienden e5 y desarrollan, pero bloquean el peón c; Ac4 sigue apuntando tu alfil a f7.'),
  5: l('Black prepares a fianchetto and long diagonal, but spends time away from the centre; c3 readies d4.', 'Las negras preparan un fianchetto y la gran diagonal, pero gastan tiempo fuera del centro; c3 prepara d4.'),
  7: l('Black develops the bishop toward the long diagonal, yet stays passive; d4 takes the middle.', 'Las negras desarrollan el alfil hacia la gran diagonal, pero siguen pasivas; d4 toma el centro.'),
  9: l('Black releases tension to avoid being squeezed, but opens the c3 pawn’s road; recapture toward the centre.', 'Las negras sueltan la tensión para no ser estranguladas, pero abren el camino del peón c3; recaptura hacia el centro.'),
  11: l('Black consolidates e5 and finishes development, but remains cramped; Nc3 protects your broad centre.', 'Las negras consolidan e5 y terminan el desarrollo, pero siguen apretadas; Cc3 protege tu centro amplio.'),
}

const ITALIAN_SETUP: Lesson = {
  id: 'italian-setup',
  category: 'systems',
  system: 'italian',
  level: 1,
  side: 'w',
  title: l('Build the Italian from move one', 'Construye la Italiana desde la primera jugada'),
  intro: l(
    'You will play the Italian setup yourself from the first move: guided once, then from memory, then against the main defences Black actually chooses.',
    'Jugarás tú la estructura italiana desde la primera jugada: primero guiado, luego de memoria y después contra las defensas que las negras realmente eligen.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: SETUP_TARGET,
          before: SETUP_TARGET_LAST,
      text: l(
        'Italian setup: Bc4 eyes f7, then c3 and d4 strike.',
        'Estructura italiana: Ac4 apunta a f7, luego c3 y d4 golpean.',
      ),
      arrows: [...arrows('key', 'c4f7'), ...arrows('plan', 'c2c3 d2d4')],
      marks: marks('key', 'd4 f7'),
    },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'guided', line: SETUP_MAIN, notes: SETUP_MAIN_NOTES, theirNotes: SETUP_MAIN_THEIR_NOTES, text: l('Play the main Italian setup against …Bc5. Follow every arrow and read the reason.', 'Juega la estructura principal contra …Ac5. Sigue cada flecha y lee la razón.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_MAIN, notes: SETUP_MAIN_NOTES, theirNotes: SETUP_MAIN_THEIR_NOTES, text: l('Now rebuild the same …Bc5 line from memory.', 'Ahora reconstruye de memoria la misma línea de …Ac5.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'guided', line: SETUP_TK, notes: SETUP_TK_NOTES, theirNotes: SETUP_TK_THEIR_NOTES, text: l('Black chooses the Two Knights with …Nf6. Follow the guided moves through the sharp main line.', 'Las negras eligen el Dos Caballos con …Cf6. Sigue las jugadas guiadas por la línea principal aguda.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_TK, notes: SETUP_TK_NOTES, theirNotes: SETUP_TK_THEIR_NOTES, text: l('Repeat the Two Knights line from memory.', 'Repite de memoria la línea del Dos Caballos.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_BE7, notes: SETUP_BE7_NOTES, theirNotes: SETUP_BE7_THEIR_NOTES, text: l('Black defends quietly with …Be7. From memory, strike the centre cleanly.', 'Las negras defienden tranquilamente con …Ae7. De memoria, golpea el centro con limpieza.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_D6, notes: SETUP_D6_NOTES, theirNotes: SETUP_D6_THEIR_NOTES, text: l('Black chooses passive …d6. From memory, use the extra freedom in the centre.', 'Las negras eligen el pasivo …d6. De memoria, usa la libertad extra en el centro.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_G6, notes: SETUP_G6_NOTES, theirNotes: SETUP_G6_THEIR_NOTES, text: l('Black fianchettoes with …g6. From memory, build the broad centre.', 'Las negras fianchettan con …g6. De memoria, construye el centro amplio.') },
    {
      kind: 'concept',
      fen: SETUP_TARGET,
          before: SETUP_TARGET_LAST,
      text: l(
        'Five answers: c3–d4, Ng5, or direct central play.',
        'Cinco respuestas: c3–d4, Cg5 o juego central directo.',
      ),
      arrows: [...arrows('key', 'c4f7'), ...arrows('plan', 'c2c3 d2d4')],
      marks: marks('key', 'd4 f7'),
    },
  ],
}


export const ITALIAN_INFO: SystemInfo = {
  id: 'italian',
  side: 'w',
  family: 'white-e4',
  name: l('Italian Game', 'Italiana'),
  tagline: l('Point at f7, strike with d4 — and make development your weapon', 'Apunta a f7, golpea con d4 y convierte el desarrollo en tu arma'),
}

export const ITALIAN: Lesson[] = [
  ITALIAN_SETUP,
  {
    id: 'italian-1',
    category: 'systems',
    system: 'italian',
    level: 2,
    side: 'w',
    title: l('The Italian: bishop, centre, f7', 'La Italiana: alfil, centro y f7'),
    intro: l(
      'The Italian is simple to learn and rich to play: develop fast, point the bishop at f7, then hit the centre with c3 and d4 before Black is ready.',
      'La Italiana es sencilla de aprender y rica de jugar: desarrolla rápido, apunta el alfil a f7 y luego golpea el centro con c3 y d4 antes de que las negras estén listas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: BISHOP,
          before: BISHOP_LAST,
        text: l(
          'Bc4 stores pressure on f7 — the king’s only defender.',
          'Ac4 acumula presión sobre f7: el único defensor es el rey.',
        ),
        arrows: arrows('key', 'c4f7'),
        marks: marks('weak', 'f7'),
      },
      {
        kind: 'puzzle',
        fen: GIUOCO,
          before: GIUOCO_LAST,
        text: l('Give the Italian its spine — load the spring before striking.', 'Dale a la Italiana su columna vertebral: carga el muelle antes de golpear.'),
        moves: uci(GIUOCO, 'c3'),
        why: l(
          'c3! You do not attack yet — you load the spring. Next d4 hits the centre, gains space, and forces Black to make decisions before finishing development.',
          '¡c3! Todavía no atacas: cargas el resorte. El próximo d4 golpea el centro, gana espacio y obliga a las negras a decidir antes de terminar el desarrollo.',
        ),
        arrows: [...arrows('key', 'c2c3'), ...arrows('plan', 'd2d4')],
      },
      {
        kind: 'puzzle',
        fen: RECAPTURE_CENTRE,
          before: RECAPTURE_CENTRE_LAST,
        text: l('Keep the centre alive by recapturing toward the middle.', 'Mantén vivo el centro recapturando hacia el medio.'),
        moves: uci(RECAPTURE_CENTRE, 'cxd4'),
        why: l(
          'cxd4! restores the broad centre and opens the c-file for pressure. Recapturing toward the middle is the whole point of playing c3 first.',
          '¡cxd4! restaura el centro amplio y abre la columna c para presionar. Recapturar hacia el centro es la razón misma de jugar antes c3.',
        ),
        arrows: [...arrows('key', 'c3d4'), ...arrows('plan', 'e4e5')],
        marks: marks('key', 'd4'),
      },
      {
        kind: 'concept',
        fen: 'r1bqk2r/pppp1ppp/2n5/8/1bBPn3/5N2/PP1B1PPP/RN1QK2R w KQkq - 0 8',
        text: l(
          'Centre alive: cxd4 keeps tension and pressure.',
          'Centro vivo: cxd4 mantiene tensión y presión.',
        ),
        arrows: [...arrows('key', 'c3d4'), ...arrows('plan', 'e4e5')],
        marks: marks('key', 'd4'),
      },
    ],
  },
  {
    id: 'italian-2',
    category: 'systems',
    system: 'italian',
    level: 3,
    side: 'w',
    title: l('Italian plans: pins and central breaks', 'Planes de la Italiana: clavadas y rupturas'),
    intro: l(
      'The quiet Italian is not passive. You build a flexible centre, pin pieces that cannot escape, and choose the exact moment when d5 changes the whole position.',
      'La Italiana tranquila no es pasiva. Construyes un centro flexible, clavas piezas que no pueden escapar y eliges el momento exacto en que d5 cambia toda la posición.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: PIANISSIMO,
          before: PIANISSIMO_LAST,
        text: l(
          'Giuoco tension: d3 keeps the centre elastic, knights reroute.',
          'Tensión del Giuoco: d3 mantiene elástico el centro y los caballos se reubican.',
        ),
        arrows: arrows('route', 'b1d2 d2f1 f1g3'),
        marks: marks('key', 'd3 e4'),
      },
      {
        kind: 'puzzle',
        fen: PINNED,
          before: PINNED_LAST,
        text: l('Punish the pin — the pinned knight had to be taken.', 'Castiga la clavada: el caballo clavado había que tomarlo.'),
        moves: uci(PINNED, 'Nxf6+ gxf6 Bxh6'),
        why: l(
          'Nxf6+! tears the king open because the pinned knight had to be taken. After …gxf6, Bxh6 wins the pawn and leaves Black’s king naked on the dark squares.',
          '¡Cxf6+! abre al rey porque el caballo clavado debía ser capturado. Tras …gxf6, Axh6 gana el peón y deja al rey negro desnudo en las casillas oscuras.',
        ),
        arrows: [...arrows('key', 'd5f6'), ...arrows('threat', 'g5h6')],
        marks: marks('weak', 'g7 h6'),
      },
      {
        kind: 'puzzle',
        fen: D5_POSITION,
          before: D5_POSITION_LAST,
        text: l('Strike the centre before Black consolidates — the open file is yours.', 'Golpea el centro antes de que Negras se consolide: la columna abierta es tuya.'),
        moves: uci(D5_POSITION, 'd5'),
        why: l(
          'd5! attacks the knight before Black can consolidate with …d5. The open e-file, loose minor pieces, and your space advantage all become part of one attack.',
          '¡d5! ataca el caballo antes de que las negras consoliden con …d5. La columna e abierta, las piezas menores sueltas y tu ventaja de espacio forman un solo ataque.',
        ),
        arrows: [...arrows('key', 'd4d5'), ...arrows('threat', 'd5c6')],
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: PIN_QUESTION,
          before: PIN_QUESTION_LAST,
        text: l('Land a second attacker on the pin — the pinned knight cannot move.', 'Aterriza un segundo atacante sobre la clavada: el caballo clavado no puede moverse.'),
        moves: uci(PIN_QUESTION, 'Nd5'),
        why: l(
          'Nd5! exploits the pin immediately: the f6 knight cannot move without losing the queen, so your knight lands in the centre with tempo.',
          '¡Cd5! explota la clavada de inmediato: el caballo f6 no puede moverse sin perder la dama, así que tu caballo entra al centro con tiempo.',
        ),
        arrows: [...arrows('key', 'c3d5'), ...arrows('threat', 'd5f6')],
        marks: marks('key', 'd5 f6'),
      },
      {
        kind: 'concept',
        fen: 'r2q1rk1/ppp2p1p/2npbp2/2b1p1B1/2B1P3/3P1N2/PPP2PPP/R2QK2R w KQ - 0 9',
        text: l(
          'Nd5 added: pinned knight cannot move, strike lands.',
          'Cd5 añadido: el caballo clavado no puede moverse; el golpe entra.',
        ),
        arrows: [...arrows('key', 'c3d5'), ...arrows('threat', 'd5f6')],
        marks: marks('key', 'd5 f6'),
      },
    ],
  },
  {
    id: 'italian-3',
    category: 'systems',
    system: 'italian',
    level: 4,
    side: 'w',
    title: l('Italian traps: greed gets punished', 'Trampas de la Italiana: la avaricia se castiga'),
    intro: l(
      'The Italian breeds real tactics: the Fried Liver, the Traxler counterattack, the Blackburne Shilling, and Evans Gambit traps. Learn the ideas without becoming a trap-only player.',
      'La Italiana genera tácticas reales: el Hígado Frito, el contrataque Traxler, el Blackburne Shilling y las trampas del Evans. Aprende las ideas sin volverte un jugador que solo busca trampas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: FRIED,
          before: FRIED_LAST,
        text: l(
          '…Nxd5 walks into Fried Liver — never recapture naturally.',
          '…Cxd5 cae en el Hígado Frito: nunca recaptures naturalmente.',
        ),
        arrows: [...arrows('threat', 'g5f7'), ...arrows('key', 'd1f3')],
        marks: marks('weak', 'f7 d5'),
      },
      {
        kind: 'puzzle',
        fen: FRIED,
          before: FRIED_LAST,
        text: l('Drag the king out with the knight sacrifice.', 'Arrastra al rey fuera con el sacrificio de caballo.'),
        moves: uci(FRIED, 'Nxf7 Kxf7 Qf3+'),
        why: l(
          'Nxf7! is a real sacrifice: Kxf7 forced, Qf3+ hits king and knight. Black survives only walking to the centre.',
          '¡Cxf7! es un sacrificio real: Rxf7 forzado, Df3+ golpea rey y caballo. Las negras solo sobreviven caminando al centro.',
        ),
        arrows: [...arrows('key', 'g5f7'), ...arrows('threat', 'd1f3')],
        marks: marks('weak', 'e6 d5'),
      },
      {
        kind: 'puzzle',
        fen: TRAXLER,
          before: TRAXLER_LAST,
        text: l('The counterattack is coming — take on the weak square with check.', 'Viene el contraataque: toma en la casilla débil con jaque.'),
        moves: uci(TRAXLER, 'Bxf7+'),
        why: l(
          'Bxf7+! is the cleaner capture. The knight capture allows the famous …Bxf2+ firestorm; taking with the bishop checks first and keeps the king’s exposure under your control.',
          '¡Axf7+! es la captura más limpia. La captura del caballo permite la famosa tormenta …Axf2+; tomar con el alfil da jaque primero y mantiene bajo tu control la exposición del rey.',
        ),
        arrows: [...arrows('key', 'c4f7'), ...arrows('threat', 'c5f2')],
        marks: marks('weak', 'f7 f2'),
      },
      {
        kind: 'puzzle',
        fen: ITTRAP,
          before: ITTRAP_LAST,
        text: l('Your rook is attacked — ignore it and cut off castling instead.', 'Tu torre está atacada: ignórala y corta el enroque en su lugar.'),
        moves: uci(ITTRAP, 'Ba3'),
        why: l(
          'Ba3! is the point of the whole trap. The bishop cuts off castling, Re1+ comes next, and Black’s king stays in the centre while your pieces flood in.',
          '¡Aa3! es la clave de toda la trampa. El alfil corta el enroque, Te1+ llega después, y el rey negro se queda en el centro mientras tus piezas entran en avalancha.',
        ),
        arrows: [...arrows('key', 'c1a3'), ...arrows('plan', 'f1e1')],
        marks: marks('weak', 'e8 c3'),
      },
      {
        kind: 'puzzle',
        fen: GIUOCO,
          before: GIUOCO_LAST,
        text: l('The boldest weapon — offer the pawn and build the centre under fire.', 'El arma más audaz: ofrece el peón y construye el centro bajo fuego.'),
        moves: uci(GIUOCO, 'b4'),
        why: l(
          'b4! is the Evans Gambit. If the bishop takes, c3 attacks it while building d4; Black is a pawn up but must solve development under fire.',
          '¡b4! es el Gambito Evans. Si el alfil toma, c3 lo ataca mientras construyes d4; las negras tienen un peón de más, pero deben resolver su desarrollo bajo fuego.',
        ),
        arrows: [...arrows('key', 'b2b4'), ...arrows('plan', 'c2c3 d2d4')],
        marks: marks('key', 'd4'),
      },
      {
        kind: 'puzzle',
        fen: EVANS_ACCEPTED,
          before: EVANS_ACCEPTED_LAST,
        text: l('The gambit is accepted — attack the bishop while preparing the centre break.', 'El gambito está aceptado: ataca al alfil preparando la ruptura central.'),
        moves: uci(EVANS_ACCEPTED, 'c3 Ba5 d4'),
        why: l(
          'c3! attacks the bishop while preparing d4. After the retreat, d4 occupies the centre and Black must defend instead of enjoying the extra pawn.',
          '¡c3! ataca al alfil mientras prepara d4. Tras la retirada, d4 ocupa el centro y las negras deben defenderse en vez de disfrutar el peón extra.',
        ),
        arrows: [...arrows('key', 'c2c3'), ...arrows('plan', 'd2d4')],
        marks: marks('key', 'd4'),
      },
      {
        kind: 'concept',
        fen: 'r1b1k1nr/pppq1ppp/2np4/b3p3/2BPP3/1QP2N2/P4PPP/RNB1K2R w KQkq - 2 8',
        text: l(
          'Tempo converted: c3–d4 centre arrives fast.',
          'Tiempo convertido: el centro c3–d4 llega rápido.',
        ),
        arrows: [...arrows('key', 'c2c3'), ...arrows('plan', 'd2d4')],
        marks: marks('key', 'd4'),
      },
    ],
  },
]
