import type { Lesson } from '../lessonData'
import { arrows, l, marks, uci } from '../systems/build'

// Sources studied: Susan Polgar, Chess Tactics for Champions; Bobby Fischer Teaches Chess;
// GothamChess tactics and speedrun-guide transcripts. Puzzle positions are adapted from real-game
// fragments in the app's CC0 Lichess puzzle corpus; all teaching text is original.

const SCAN_CHECKS = '7Q/4k1p1/p7/4r3/8/3q1P2/1P3P1P/R4RK1 b - - 0 39'
const SCAN_ATTACK = 'r4rk1/ppp2ppp/2nbp3/6Bq/7N/2PP1P2/P1PQ2PP/R4RK1 w - - 1 15'
const DOUBLE_QUEEN = 'r1bqk1nr/pp3ppp/2nbp3/1Bp5/3pP3/3P1NN1/PPP2PPP/R1BQK2R b KQkq - 0 7'
const DOUBLE_ROOK = '2rr2k1/p6p/1p4p1/5p2/4pP2/PN2N1P1/1P5P/1K5R b - - 1 25'
const DEFLECT = '1r3r2/Q1qk3p/2pp1npb/2p2P2/8/2N5/PP3PPP/4RRK1 w - - 1 20'
const REMOVE_GUARD = '8/1rk2ppp/1p3q2/2p5/Q2n4/B6P/PPr2PP1/3R1RK1 w - - 0 27'
const DECOY_ROOK = '3r2k1/2R1qpp1/7p/8/5Q2/1PP5/5PPP/3r1RK1 b - - 0 26'
const DECOY_KING = '5r1k/p5pp/1p3qn1/2pBp3/2PpP1Q1/PP6/2K4R/8 w - - 2 31'
const INTERFERENCE = '4r1k1/2q2pp1/2p1b2p/r2pP3/3B4/b4N1P/5PP1/1R1QR1K1 w - - 0 24'
const CLEARANCE = '2rr3k/p3q1pp/b4p2/3Bp3/4Q2N/6P1/P1p1P2P/3R2K1 w - - 0 29'
const XRAY = 'r2r2k1/5pp1/2Q4p/pp6/4P3/PqP5/1P1R1PPP/3R2K1 b - - 0 25'
const ZWISCHENZUG = 'r2b2k1/5p1p/6p1/8/B7/8/P5PP/3R2K1 b - - 0 25'
const BACKRANK_PAWN = '3r2k1/6pp/p4n2/1p6/4B3/1N6/PPp2PPP/2R3K1 b - - 0 25'
const BACKRANK_QUEEN = 'rn3rk1/pp4pp/2p2q2/8/3PR3/2P5/P1P3PP/R1BQ2K1 b - - 0 17'
const NO_LUFT = 'r5k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1'
const NET_ROOK = '1r4r1/2q2ppk/2pb1n2/1p2pN1p/4P3/4Q1RP/PP3PP1/R5K1 w - - 0 26'
const NET_CLEAR = 'r2q1rk1/pp2bpp1/2p1b2p/4P3/3PNn2/1P1Q3P/P4BP1/1BR2RK1 w - - 5 26'
// Fresh hands-on positions adapted from the CC0 Lichess puzzle corpus. Each solution was
// checked with Stockfish before insertion; the comments show the solver-visible line in SAN.
const TSCAN_DRILL_1 = '1R2R3/p7/1p1k3p/1Pb5/P5p1/6P1/5r1P/7K b - - 7 41' // Rf1+ Kg2 Rg1#

const DOUBLE_DRILL_1 = '8/p7/2R3p1/4Nn2/2P2k1p/7K/Pr6/8 w - - 4 51' // Nd3+ Kg5 Nxb2

const DEFENDER_DRILL_1 = '1r2kr2/pp3p1p/2b1p3/4N3/2P1n3/1N1B4/P3KP1P/6R1 w - - 5 22' // Nxc6 bxc6 Bxe4

const DECOY_DRILL_1 = '4r1k1/pp2rp1p/5Rp1/1q6/P7/1P4Q1/5PPP/5RK1 b - - 0 22' // Qxf1+ Kxf1 Re1#

const LINES_DRILL_1 = '2b5/p1p2kqp/1p1p2p1/3P4/1PP5/4QPn1/P2K2P1/R3R3 b - - 12 37' // Qb2+ Kd1 Qxa1+

const XRAY_DRILL_1 = '5r1k/3p2bp/p4pp1/qp1Pr3/8/1Q4B1/PP2RPPP/4R1K1 b - - 0 23' // Qxe1+ Rxe1 Rxe1#

const BACKRANK_DRILL_1 = 'rn1q1r1k/p1b3pp/2p4N/P2pp3/1pPP1QP1/7P/1P6/R4RK1 w - - 2 23' // Qxf8+ Qxf8 Rxf8#

const NET_DRILL_1 = '3r1rk1/p3R2p/2p2p2/1pP5/1n1P1P2/1q4P1/1B2Q2P/2K1R3 w - - 4 33' // Qg4+ Kh8 Qg7#

/** Compact authoring helper for the added hands-on drills: arrow the first solver move. */
const practical = (fen: string, en: string, es: string, line: string, whyEn: string, whyEs: string) => {
  const moves = line.split(' ')
  return {
    kind: 'puzzle' as const,
    fen,
    text: l(en, es),
    moves,
    why: l(whyEn, whyEs),
    arrows: arrows('key', moves[0]),
  }
}

export const TACTICS_LESSONS: Lesson[] = [
  {
    id: 'tactics-scan',
    category: 'tactics',
    title: l('Scan checks, captures, threats', 'Revisa jaques, capturas y amenazas'),
    intro: l(
      'Find forcing moves first: checks, captures, threats.',
      'Busca primero jugadas forzadas: jaques, capturas, amenazas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: SCAN_CHECKS,
        text: l('Scan checks, captures, threats, in that order.', 'Revisa jaques, capturas y amenazas, en ese orden.'),
        arrows: [...arrows('route', 'e5g5'), ...arrows('threat', 'd3f3')],
        marks: marks('weak', 'h1'),
      },
      {
        kind: 'puzzle',
        fen: SCAN_CHECKS,
        text: l('Black to move: check, check, mate.', 'Negras: jaque, jaque y mate.'),
        moves: uci(SCAN_CHECKS, 'Rg5+ Kh1 Qxf3#'),
        why: l('Rg5+ Kh1 Qxf3#: checks force every reply; scan checks until none remains.', 'Tg5+ Rh1 Dxf3#: cada jaque fuerza una respuesta; sigue hasta quedarte sin jaque.'),
        arrows: [...arrows('route', 'e5g5'), ...arrows('key', 'd3f3')],
        marks: marks('weak', 'h1'),
      },
      {
        kind: 'puzzle',
        fen: SCAN_ATTACK,
        text: l('White to move: trap the queen cheaply.', 'Blancas: atrapa la dama con un peón.'),
        moves: uci(SCAN_ATTACK, 'g4 Qxg5 Qxg5'),
        why: l('g4 attacks the queen; Qxg5 takes her if she grabs the bishop. Threat tier wins when checks fail.', 'g4 ataca la dama; Dxg5 la captura si toma el alfil. La amenaza gana cuando los jaques fallan.'),
        arrows: [...arrows('key', 'g2g4'), ...arrows('threat', 'h5g5 d2g5')],
      },
      practical(
        TSCAN_DRILL_1,
        'Black to move: only checks can mate.',
        'Negras: solo los jaques dan mate.',
        'f2f1 h1g2 f1g1',
        'Rf1+ Kg2 Rg1#: the sealed box leaves no exit. Scan checks all the way down.',
        'Tf1+ Rg2 Tg1#: la caja cerrada no deja salida. Revisa jaques hasta el mate.',
      ),
      {
        kind: 'concept',
        fen: '1R2R3/p7/1p1k3p/1Pb5/P5p1/6P1/6KP/6r1 w - - 10 43',
        text: l('Mate in the sealed corner: scan checks, finish mate.', 'Mate en la esquina sellada: revisa jaques y remata.'),
        arrows: arrows('key', 'f1g1'),
        marks: marks('weak', 'g2'),
      },
    ],
  },
  {
    id: 'tactics-double-attacks',
    category: 'tactics',
    title: l('Double attacks beyond forks', 'Ataques dobles más allá de horquillas'),
    intro: l(
      'One move, two threats: loose pieces cannot both be saved.',
      'Una jugada, dos amenazas: no se salvan las dos piezas sueltas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: DOUBLE_QUEEN,
        text: l('One move makes two threats: loose pieces cannot both escape.', 'Una jugada crea dos amenazas: lo suelto no escapa dos veces.'),
        arrows: arrows('route', 'd8a5'),
        marks: marks('weak', 'b5 e1'),
      },
      {
        kind: 'puzzle',
        fen: DOUBLE_QUEEN,
        text: l('Black to move: check and hit loose bishop.', 'Negras: jaque y ataca el alfil suelto.'),
        moves: uci(DOUBLE_QUEEN, 'Qa5+ Nd2 Qxb5'),
        why: l('Qa5+ checks while attacking b5. White answers the check, so Qxb5 collects bishop.', 'Da5+ da jaque y ataca b5. Las blancas responden al jaque y Dxb5 gana el alfil.'),
        arrows: [...arrows('key', 'd8a5'), ...arrows('threat', 'a5e1 a5b5')],
      },
      {
        kind: 'puzzle',
        fen: DOUBLE_ROOK,
        text: l('Black to move: attack both loose knights.', 'Negras: ataca los dos caballos sueltos.'),
        moves: uci(DOUBLE_ROOK, 'Rd3 Re1 Rxb3'),
        why: l('Rd3 attacks b3 and e3 together. Re1 rescues one; the other knight falls.', 'Td3 ataca b3 y e3 a la vez. Te1 rescata uno; el otro caballo cae.'),
        arrows: [...arrows('key', 'd8d3'), ...arrows('threat', 'd3b3 d3e3')],
      },
      practical(
        DOUBLE_DRILL_1,
        'White to move: check, then grab rook.',
        'Blancas: jaque y luego captura la torre.',
        'e5d3 f4g5 d3b2',
        'Nd3+ checks king while aiming at b2. Kg5 moves, then Nxb2 wins rook.',
        'Cd3+ da jaque al rey y apunta a b2. Rg5 se mueve y Cxb2 gana la torre.',
      ),
      {
        kind: 'concept',
        fen: '8/p7/3R2p1/5nk1/2P4p/7K/PN6/8 w - - 3 54',
        text: l('Knight won the rook: two threats, one answer.', 'El caballo ganó la torre: dos amenazas, una respuesta.'),
        arrows: arrows('key', 'f5d4'),
        marks: marks('weak', 'g6'),
      },
    ],
  },
  {
    id: 'tactics-defenders',
    category: 'tactics',
    title: l('Break the overloaded defender', 'Rompe al defensor sobrecargado'),
    intro: l(
      'Remove the guard first; then the target falls.',
      'Quita primero al guardián; luego cae el objetivo.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: DEFLECT,
        text: l('Target too well guarded? Drag its defender away first.', '¿Objetivo muy defendido? Arrastra primero a su defensor.'),
        arrows: [...arrows('threat', 'e1e7'), ...arrows('route', 'd7e7')],
        marks: marks('weak', 'c7'),
      },
      {
        kind: 'puzzle',
        fen: DEFLECT,
        text: l('White to move: deflect king, take queen.', 'Blancas: desvía al rey y toma la dama.'),
        moves: uci(DEFLECT, 'Re7+ Kxe7 Qxc7+'),
        why: l('Re7+ forces Kxe7, away from c7. Now Qxc7+ wins queen: defender changed squares.', 'Te7+ fuerza Rxe7, lejos de c7. Ahora Dxc7+ gana la dama: el defensor cambió de casilla.'),
        arrows: [...arrows('key', 'e1e7'), ...arrows('threat', 'a7c7')],
      },
      {
        kind: 'puzzle',
        fen: REMOVE_GUARD,
        text: l('White to move: remove guard, take rook.', 'Blancas: quita al guardián y toma la torre.'),
        moves: uci(REMOVE_GUARD, 'Rxd4 Qxd4 Qxc2'),
        why: l('Rxd4 removes knight guarding c2. Qxd4 recaptures, then Qxc2 wins rook.', 'Txd4 quita el caballo que guardaba c2. Dxd4 recaptura y Dxc2 gana la torre.'),
        arrows: [...arrows('key', 'd1d4'), ...arrows('threat', 'a4c2')],
      },
      practical(
        DEFENDER_DRILL_1,
        'White to move: remove bishop guarding e4.',
        'Blancas: quita el alfil que guardaba e4.',
        'e5c6 b7c6 d3e4',
        'Nxc6 removes defender, not just a piece. After bxc6, Bxe4 wins loose knight.',
        'Cxc6 quita al defensor, no solo una pieza. Tras bxc6, Axe4 gana el caballo suelto.',
      ),
      {
        kind: 'concept',
        fen: '4kr2/p4p1p/4p3/2N5/2P1B3/8/Pr2KP1P/6R1 w - - 1 25',
        text: l('Bxe4 won a piece; guard is gone.', 'Axe4 ganó una pieza; el guardián ya no está.'),
        arrows: arrows('key', 'b3c5'),
        marks: marks('key', 'c5'),
      },
    ],
  },
  {
    id: 'tactics-decoys',
    category: 'tactics',
    title: l('Decoys: invite the king in', 'Señuelos: invita al rey a entrar'),
    intro: l(
      'Offer bait that drags king onto fatal square.',
      'Ofrece un cebo que arrastre al rey a la casilla fatal.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: DECOY_ROOK,
        text: l('Bait piece drags king onto your mating square.', 'El cebo arrastra al rey a tu casilla de mate.'),
        arrows: [...arrows('route', 'd1f1'), ...arrows('threat', 'd8d1')],
        marks: marks('key', 'f1'),
      },
      {
        kind: 'puzzle',
        fen: DECOY_ROOK,
        text: l('Black to move: sacrifice, mate next.', 'Negras: sacrifica y da mate.'),
        moves: uci(DECOY_ROOK, 'Rxf1+ Kxf1 Rd1#'),
        why: l('Rxf1+ Kxf1 Rd1#: taking bait puts king in rook’s line. Decoy first, mate second.', 'Txf1+ Rxf1 Td1#: tomar el cebo mete al rey en la línea de la torre. Cebo primero, mate después.'),
        arrows: [...arrows('key', 'd1f1'), ...arrows('threat', 'd8d1')],
      },
      {
        kind: 'puzzle',
        fen: DECOY_KING,
        text: l('White to move. Bait a piece the king must take, dragging him onto your mating square.', 'Blancas. Ofrece una pieza que el rey debe tomar, atrayéndolo a tu casilla de mate.'),
        moves: uci(DECOY_KING, 'Rxh7+ Kxh7 Qh5#'),
        why: l('Rxh7+ Kxh7 Qh5#: bait puts king where queen mates. Taking creates target.', 'Txh7+ Rxh7 Dh5#: el cebo deja al rey donde la dama da mate. Tomar crea el objetivo.'),
        arrows: [...arrows('key', 'h2h7'), ...arrows('threat', 'g4h5')],
      },
      practical(
        DECOY_DRILL_1,
        'Black to move: offer queen, mate.',
        'Negras: ofrece la dama y mate.',
        'b5f1 g1f1 e7e1',
        'Qxf1+ Kxf1 Re1#: king steps into rook’s file to take bait.',
        'Dxf1+ Rxf1 Te1#: el rey entra en la columna de la torre al tomar el cebo.',
      ),
      {
        kind: 'concept',
        fen: '4r1k1/pp2rp1p/5Rp1/8/P7/1P4Q1/5PPP/4rK2 w - - 1 24',
        text: l('King took bait, rook mates on rank.', 'El rey tomó el cebo: la torre da mate en la fila.'),
        arrows: arrows('key', 'e7e1'),
        marks: marks('weak', 'f1'),
      },
    ],
  },
  {
    id: 'tactics-lines',
    category: 'tactics',
    title: l('Interference and clearance', 'Interferencia y despeje'),
    intro: l(
      'Cut defender’s line, or vacate square with tempo.',
      'Corta la línea del defensor o vacía una casilla con tempo.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: INTERFERENCE,
        text: l('Step between defender and target; or vacate with check.', 'Métete entre defensor y objetivo; o vacía con jaque.'),
        arrows: [...arrows('route', 'c7b6 b6a5'), ...arrows('key', 'd4b6')],
        marks: marks('key', 'b6'),
      },
      {
        kind: 'puzzle',
        fen: INTERFERENCE,
        text: l('White to move: cut queen’s defence line.', 'Blancas: corta la línea de la dama.'),
        moves: uci(INTERFERENCE, 'Bb6 Qc8 Bxa5'),
        why: l('Bb6 blocks queen’s diagonal, rook protects it. Qc8 retreats, Bxa5 wins rook.', 'Ab6 bloquea la diagonal de la dama y la torre lo protege. Dc8 retrocede y Axa5 gana la torre.'),
        arrows: [...arrows('key', 'd4b6'), ...arrows('threat', 'b6a5')],
      },
      {
        kind: 'puzzle',
        fen: CLEARANCE,
        text: l('White to move: vacate h4 with check.', 'Blancas: vacía h4 con jaque.'),
        moves: uci(CLEARANCE, 'Ng6+ hxg6 Qh4#'),
        why: l('Ng6+ clears h4 with tempo, hxg6 opens corner. Qh4 mates on vacated square.', 'Cg6+ vacía h4 con tempo y hxg6 abre la esquina. Dh4 da mate en la casilla vaciada.'),
        arrows: [...arrows('key', 'h4g6'), ...arrows('threat', 'e4h4')],
      },
      practical(
        LINES_DRILL_1,
        'Black to move: step into crowded lines.',
        'Negras: entra en las líneas congestionadas.',
        'g7b2 d2d1 b2a1',
        'Qb2+ Kd1 Qxa1+: queen invades crowded corner and harvests rook.',
        'Db2+ Rd1 Dxa1+: la dama invade la esquina congestionada y cosecha la torre.',
      ),
      {
        kind: 'concept',
        fen: '2b5/p1p2k1p/1p1p2p1/3P4/1PP5/4QPn1/q5P1/2K1R3 b - - 1 40',
        text: l('Rook harvested: crowded corner, queen inside.', 'Torre cosechada: dama dentro de la esquina congestionada.'),
        arrows: arrows('key', 'a1a2'),
        marks: marks('weak', 'a2'),
      },
    ],
  },
  {
    id: 'tactics-xray-zwischenzug',
    category: 'tactics',
    title: l('X-rays and in-between moves', 'Rayos X y jugadas intermedias'),
    intro: l(
      'Look through pieces; insert check before capturing.',
      'Mira a través de las piezas; intercala un jaque antes de capturar.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: XRAY,
        text: l('Attack through pieces; insert check before recapture.', 'Ataca a través de piezas; intercala un jaque antes de recapturar.'),
        arrows: [...arrows('route', 'd8d1'), ...arrows('threat', 'b3d1')],
        marks: marks('key', 'd1'),
      },
      {
        kind: 'puzzle',
        fen: XRAY,
        text: l('Black to move: queen first, rook reloads.', 'Negras: dama primero, la torre recarga.'),
        moves: uci(XRAY, 'Qxd1+ Rxd1 Rxd1#'),
        why: l('Qxd1+ Rxd1 Rxd1#: rook behind x-rays d1 all along. First ram opens door.', 'Dxd1+ Txd1 Txd1#: la torre de atrás ya apuntaba a d1. El primer ariete abre la puerta.'),
        arrows: [...arrows('key', 'b3d1'), ...arrows('threat', 'd8d1')],
      },
      {
        kind: 'puzzle',
        fen: ZWISCHENZUG,
        text: l('Black to move: insert saving check first.', 'Negras: intercala primero el jaque salvador.'),
        moves: uci(ZWISCHENZUG, 'Bb6+ Kh1 Rxa4'),
        why: l('Bb6+ saves loose bishop with tempo. Kh1, then Rxa4 is safe now.', 'Ab6+ salva el alfil suelto con tempo. Rh1 y Axa4 ya es seguro.'),
        arrows: [...arrows('key', 'd8b6'), ...arrows('threat', 'a8a4')],
      },
      practical(
        XRAY_DRILL_1,
        'Black to move: sacrifice into x-rayed square.',
        'Negras: entra en la casilla apuntada por la torre.',
        'a5e1 e2e1 e5e1',
        'Qxe1+ Rxe1 Rxe1#: hidden rook reloads. X-ray becomes real mate.',
        'Dxe1+ Txe1 Txe1#: la torre escondida recarga. El rayo X se vuelve mate real.',
      ),
      {
        kind: 'concept',
        fen: '5r1k/3p2bp/p4pp1/1p1P4/8/1Q4B1/PP3PPP/4r1K1 w - - 0 25',
        text: l('Hidden rook reloads: x-ray square mates.', 'La torre oculta recarga y da mate en e1.'),
        arrows: arrows('key', 'e5e1'),
        marks: marks('weak', 'e1'),
      },
    ],
  },
  {
    id: 'tactics-backrank',
    category: 'tactics',
    title: l('Back-rank weakness and luft', 'Debilidad de última fila y luft'),
    intro: l(
      'King caged by own pawns: back-rank check mates.',
      'Rey encerrado por sus peones: jaque en la última fila da mate.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: NO_LUFT,
        text: l('King’s own pawns cage him; one luft step frees him.', 'Los peones del rey lo encierran; un paso de luft lo libera.'),
        arrows: arrows('threat', 'a8a1'),
        marks: marks('weak', 'f2 g2 h2'),
      },
      {
        kind: 'puzzle',
        fen: BACKRANK_PAWN,
        text: l('Black to move: break back rank, promote mate.', 'Negras: rompe la última fila y corona con mate.'),
        moves: uci(BACKRANK_PAWN, 'Rd1+ Rxd1 cxd1=Q#'),
        why: l('Rd1+ Rxd1 cxd1=Q#: pawn promotes with mate. Caged king has no luft.', 'Td1+ Txd1 cxd1=D#: el peón corona con mate. El rey encerrado no tiene luft.'),
        arrows: [...arrows('key', 'd8d1'), ...arrows('threat', 'c2d1')],
        marks: marks('weak', 'g1'),
      },
      {
        kind: 'puzzle',
        fen: BACKRANK_QUEEN,
        text: l('Black to move: peel defenders with checks.', 'Negras: quita defensores con jaques.'),
        moves: uci(BACKRANK_QUEEN, 'Qf2+ Kh1 Qf1+ Qxf1 Rxf1#'),
        why: l('Qf2+ Kh1 Qf1+ Qxf1 Rxf1#: each check drags defender away.', 'Df2+ Rh1 Df1+ Dxf1 Txf1#: cada jaque arrastra a un defensor.'),
        arrows: [...arrows('route', 'f6f2 f2f1'), ...arrows('key', 'f8f1')],
        marks: marks('weak', 'h1'),
      },
      practical(
        BACKRANK_DRILL_1,
        'White to move: remove defender, rook mates.',
        'Blancas: quita al defensor y la torre da mate.',
        'f4f8 d8f8 f1f8',
        'Qxf8+ Qxf8 Rxf8#: queen drags queen to fatal square. No luft, mate.',
        'Dxf8+ Dxf8 Txf8#: la dama arrastra a la dama a la casilla fatal. Sin luft, mate.',
      ),
      {
        kind: 'concept',
        fen: 'rn3R1k/p1b3pp/2p4N/P2pp3/1pPP2P1/7P/1P6/R5K1 b - - 0 24',
        text: l('No luft: rook mates on back rank.', 'Sin luft: la torre da mate en la última fila.'),
        arrows: arrows('key', 'f1f8'),
        marks: marks('weak', 'g7 h7'),
      },
    ],
  },
  {
    id: 'tactics-mating-net',
    category: 'tactics',
    title: l('Mating nets and combinations', 'Redes de mate y combinaciones'),
    intro: l(
      'Cover every exit first, then close net with checks.',
      'Cubre primero cada salida y luego cierra la red con jaques.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: NET_ROOK,
        text: l('Cover every exit before sacrificing anything.', 'Cubre cada salida antes de sacrificar nada.'),
        arrows: [...arrows('route', 'f5g7 f5h6'), ...arrows('threat', 'g3g7')],
        marks: marks('key', 'g7 h6'),
      },
      {
        kind: 'puzzle',
        fen: NET_ROOK,
        text: l('White to move: tear cover, close net.', 'Blancas: quita la cobertura y cierra la red.'),
        moves: uci(NET_ROOK, 'Rxg7+ Rxg7 Qh6+ Kg8 Qxg7#'),
        why: l('Rxg7+ Rxg7 Qh6+ Kg8 Qxg7#: every exit already owned. Net closes.', 'Txg7+ Txg7 Dh6+ Rg8 Dxg7#: cada salida ya está controlada. La red se cierra.'),
        arrows: [...arrows('key', 'g3g7'), ...arrows('threat', 'e3h6 h6g7')],
      },
      {
        kind: 'puzzle',
        fen: NET_CLEAR,
        text: l('White to move: clear diagonal, mate h7.', 'Blancas: despeja la diagonal y mate en h7.'),
        moves: uci(NET_CLEAR, 'Nf6+ gxf6 Qh7#'),
        why: l('Nf6+ vacates e4, removes h7 guard. gxf6 opens king, Qh7 mates.', 'Cf6+ vacía e4 y quita al guardián de h7. gxf6 abre al rey y Dh7 da mate.'),
        arrows: [...arrows('key', 'e4f6'), ...arrows('threat', 'd3h7')],
      },
      practical(
        NET_DRILL_1,
        'White to move: count exits, close net.',
        'Blancas: cuenta las salidas y cierra la red.',
        'e2g4 g8h8 g4g7',
        'Qg4+ Kh8 Qg7#: corner king, every flight square covered.',
        'Dg4+ Rh8 Dg7#: rey en la esquina, cada salida cubierta.',
      ),
      {
        kind: 'concept',
        fen: '3r1r1k/p3R1Qp/2p2p2/1pP5/1n1P1P2/1q4P1/1B5P/2K1R3 b - - 7 34',
        text: l('Net closed: every exit covered, queen mates.', 'Red cerrada: cada salida cubierta, la dama da mate.'),
        arrows: arrows('key', 'g4g7'),
        marks: marks('weak', 'h8'),
      },
    ],
  },
]
