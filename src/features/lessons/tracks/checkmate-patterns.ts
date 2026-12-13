import type { Arrow, L10n, Lesson, LessonStep, Mark } from '../lessonData'
import { arrows, l, marks, uci } from '../systems/build'

// Sources studied: Susan Polgar & Paul Truong, Chess Tactics for Champions (the back-rank,
// castled-king and mixed mate-in-two/three chapters) and Bobby Fischer Teaches Chess (back-rank
// mates and the forcing-move habit). The books' diagrams are not in the extracted text, so the
// puzzles are real-game positions of the same patterns from the app's CC0 Lichess puzzle corpus
// (ids in comments) and well-known opening lines (Légal); the concept boards are teaching
// constructions. All teaching text is original.

/** A mate to find: `fen` after the opponent's move `before`, solved by `line` (SAN, both sides). */
const mate = (fen: string, before: [string, string] | null, line: string, text: L10n, why: L10n, ar: Arrow[] = [], mk: Mark[] = []): LessonStep => ({
  kind: 'puzzle',
  fen,
  before,
  text,
  moves: uci(fen, line),
  why,
  arrows: ar,
  marks: mk,
})

/** The finished pattern on a clean board: what to look for. */
const pattern = (fen: string, text: L10n, ar: Arrow[] = [], mk: Mark[] = []): LessonStep => ({ kind: 'concept', fen, text, arrows: ar, marks: mk })

export const CHECKMATE_PATTERNS: Lesson[] = [
  {
    id: 'checkmate-patterns-back-rank',
    category: 'checkmates',
    title: l('Back-rank mates', 'Mates del pasillo'),
    intro: l('Three unmoved pawns cage king; back-rank check mates.', 'Tres peones quietos encierran al rey; jaque en la última fila da mate.'),
    steps: [
      pattern(
        '4R1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',
        l('Own pawns cage king: back-rank check mates.', 'Sus peones lo encierran: jaque en la última fila da mate.'),
        arrows('key', 'e8g8'),
        marks('weak', 'f7 g7 h7'),
      ),
      mate(
        '6k1/5ppp/1r6/p7/P1rN4/5P2/6PP/4RK2 w - - 2 36', // Lichess 2eoHI
        ['c5', 'c4'],
        'Re8#',
        l('White to move: punish absent back-rank guards.', 'Blancas: castiga a los guardianes ausentes de la última fila.'),
        l('Re8#: rooks too far to return, f7 g7 h7 block flights. Strike now.', 'Te8#: las torres están lejos para volver y f7 g7 h7 bloquean las salidas. Golpea ya.'),
        arrows('key', 'e1e8'),
        marks('weak', 'f7 g7 h7'),
      ),
      mate(
        '1Q3q1k/1p4pp/p4r2/8/8/1P6/P3K3/5R2 w - - 4 46', // Lichess 1hRU2
        ['f7', 'f8'],
        'Qxf8+ Rxf8 Rxf8#',
        l('White to move: remove only back-rank guard.', 'Blancas: quita al único guardián de la última fila.'),
        l('Qxf8+ Rxf8 Rxf8#: sacrifice removes guard. g7 h7 seal king.', 'Dxf8+ Txf8 Txf8#: el sacrificio quita al guardián. g7 y h7 encierran al rey.'),
        arrows('key', 'b8f8 f1f8'),
        marks('weak', 'g7 h7'),
      ),
      mate(
        'r1b1r1k1/ppp2ppp/8/3p4/8/2PP1Q2/PP2q1PP/R4RK1 w - - 0 15', // Lichess 0isYY
        ['e7', 'e2'],
        'Qxf7+ Kh8 Qf8+ Rxf8 Rxf8#',
        l('White to move: mate in three with checks.', 'Blancas: mate en tres con jaques.'),
        l('Qxf7+ Kh8 Qf8+ Rxf8 Rxf8#: decoy drags rook to f8, pawns seal corner.', 'Dxf7+ Rh8 Df8+ Txf8 Txf8#: el señuelo arrastra la torre a f8 y los peones cierran la esquina.'),
        arrows('key', 'f3f7 f7f8 f1f8'),
        marks('weak', 'g7 h7'),
      ),
      pattern(
        'r1b2R1k/ppp3pp/8/3p4/8/2PP4/PP2q1PP/R5K1 b - - 0 17',
        l('Decoy dragged rook out: back-rank mate.', 'El señuelo sacó a la torre: mate en la última fila.'),
        arrows('key', 'f1f8'),
        marks('weak', 'g7 h7'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-anastasia',
    category: 'checkmates',
    title: l('Anastasia’s mate', 'Mate de Anastasia'),
    intro: l('Knight beside king, rook checks edge file.', 'Caballo al lado del rey; torre jaquea por el borde.'),
    steps: [
      pattern(
        '5r2/4N1pk/8/7R/8/8/6PP/6K1 b - - 0 1',
        l('Knight covers g8 g6; rook checks h-file.', 'El caballo cubre g8 y g6; la torre jaquea por la columna h.'),
        [...arrows('key', 'h5h7'), ...arrows('plan', 'e7g8 e7g6')],
        marks('weak', 'g7'),
      ),
      mate(
        '8/Q4pkp/6p1/4r3/P7/8/1P2nPPK/5R2 b - - 0 30', // Lichess 3PimD
        ['h1', 'h2'],
        'Rh5#',
        l('Black to move: knight already covers flights.', 'Negras: el caballo ya cubre las salidas.'),
        l('Rh5#: knight covers g1 g3, own pawn blocks g2. Edge-file mate.', 'Th5#: el caballo cubre g1 y g3 y su peón bloquea g2. Mate por la columna del borde.'),
        [...arrows('key', 'e5h5'), ...arrows('plan', 'e2g1 e2g3')],
        marks('weak', 'g2'),
      ),
      mate(
        '6r1/pp6/3pN1pk/3Pp1b1/4P3/5R2/PPP5/1K6 w - - 3 29', // Lichess 3j9Sq
        ['g7', 'h6'],
        'Rh3+ Bh4 Rxh4#',
        l('White to move: rook checks h-file.', 'Blancas: la torre jaquea por la columna h.'),
        l('Rh3+ Bh4 Rxh4#: bishop blocks only. Knight covers g5 g7, pawn blocks g6.', 'Th3+ Ah4 Txh4#: el alfil solo bloquea. El caballo cubre g5 y g7; su peón bloquea g6.'),
        [...arrows('key', 'f3h3 h3h4'), ...arrows('plan', 'e6g5 e6g7')],
        marks('weak', 'g6'),
      ),
      mate(
        '3r1rk1/1b3pp1/2p5/1p3NP1/p3PR2/PB6/1qP5/4R1K1 w - - 0 25', // Lichess 1Mr4A
        ['a5', 'a4'],
        'Ne7+ Kh7 Rh4#',
        l('White to move: knight check pushes king out.', 'Blancas: jaque de caballo empuja al rey hacia fuera.'),
        l('Ne7+ Kh7 Rh4#: knight covers g8 g6, own pawn blocks g7.', 'Ce7+ Rh7 Th4#: el caballo cubre g8 y g6 y su peón bloquea g7.'),
        [...arrows('key', 'f5e7 f4h4'), ...arrows('plan', 'e7g8 e7g6')],
        marks('weak', 'g7'),
      ),
      pattern(
        '3r1r2/1b2Nppk/2p5/1p4P1/p3P2R/PB6/1qP5/4R1K1 b - - 3 26',
        l('King stuck on h-file: knight seals flights.', 'Rey atrapado en la columna h: el caballo cierra las salidas.'),
        arrows('key', 'f4h4'),
        marks('weak', 'g7'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-boden',
    category: 'checkmates',
    title: l('Boden’s mate: two bishops cross', 'Mate de Boden: dos alfiles en cruz'),
    intro: l('Two bishops cross diagonals; own pieces block king.', 'Dos alfiles cruzan diagonales; sus piezas bloquean al rey.'),
    steps: [
      pattern(
        '2kr4/p2n4/B7/8/5B2/8/8/6K1 b - - 0 1',
        l('Crossing bishops check; own pieces block flights.', 'Alfiles cruzados dan jaque; sus piezas bloquean las salidas.'),
        [...arrows('key', 'a6c8'), ...arrows('plan', 'f4b8')],
        marks('weak', 'd7 d8'),
      ),
      mate(
        'rk5r/p5pp/B1pppnb1/4B3/4P3/2N2P2/PP4PP/4K2R w K - 0 19', // Lichess 51Ey8
        ['c7', 'd6'],
        'Bxd6#',
        l('White to move: bring second bishop in.', 'Blancas: trae al segundo alfil.'),
        l('Bxd6#: bishops cross, a6 covers b7 c8. a7 a8 are own pieces.', 'Axd6#: los alfiles se cruzan, a6 cubre b7 y c8. a7 y a8 son sus piezas.'),
        [...arrows('key', 'e5d6'), ...arrows('plan', 'a6c8')],
        marks('weak', 'a7 a8'),
      ),
      mate(
        '3k3r/p3b3/2p4p/3p4/4pP2/1P1bP3/P2P1Q1P/2KR1BR1 b - - 1 26', // Lichess 126NU
        ['g2', 'f1'],
        'Ba3#',
        l('Black to move: cross bishops, mate long-castled king.', 'Negras: cruza tus alfiles y mate al rey enroque largo.'),
        l('Ba3#: d3-bishop covers c2 b1, own rook pawn block d1 d2.', 'Aa3#: el alfil de d3 cubre c2 y b1; torre y peón propios bloquean d1 y d2.'),
        [...arrows('key', 'e7a3'), ...arrows('plan', 'd3b1')],
        marks('weak', 'd1 d2'),
      ),
      mate(
        '2kr1b2/p2n1p1p/4p3/1Bp2p2/3P1B2/5P2/PPP2P1P/2KR2r1 w - - 0 17', // Lichess 0zim0
        ['g8', 'g1'],
        'Ba6#',
        l('White to move: ignore rook theft, mate.', 'Blancas: ignora la torre robada y da mate.'),
        l('Ba6#: checks through b7, f4 covers c7 b8. d7 d8 wall king in.', 'Aa6#: jaque por b7, f4 cubre c7 y b8. d7 y d8 encierran al rey.'),
        [...arrows('key', 'b5a6 a6c8'), ...arrows('plan', 'f4b8')],
        marks('weak', 'd7 d8'),
      ),
      pattern(
        '2kr1b2/p2n1p1p/B3p3/2p2p2/3P1B2/5P2/PPP2P1P/2KR2r1 b - - 1 17',
        l('Crossed bishops mate: own pieces wall king.', 'Alfiles cruzados dan mate: sus piezas encierran al rey.'),
        arrows('key', 'b5a6'),
        marks('weak', 'd7 d8'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-epaulette',
    category: 'checkmates',
    title: l('Epaulette and swallow’s tail', 'Hombreras y cola de golondrina'),
    intro: l('King crowded by own pieces; one queen check mates.', 'Rey rodeado por sus piezas; un jaque de dama da mate.'),
    steps: [
      pattern(
        '3rkr2/8/4Q3/8/8/8/8/4K3 b - - 0 1',
        l('Own pieces crowd king; queen check in front mates.', 'Sus piezas rodean al rey; un jaque de dama al frente da mate.'),
        [...arrows('key', 'e6e8'), ...arrows('plan', 'e6d7 e6f7')],
        marks('weak', 'd8 f8'),
      ),
      mate(
        '6nB/pppk3p/5p2/8/2PP1b2/1Pq2N2/P3K2P/3Q1R2 b - - 5 27', // Lichess 1H8ON
        ['e1', 'e2'],
        'Qe3#',
        l('Black to move: queen lands in front.', 'Negras: la dama aterriza al frente.'),
        l('Qe3#: queen guarded by f4-bishop, own queen rook block d1 f1.', 'De3#: la dama está guardada por el alfil de f4 y sus piezas bloquean d1 y f1.'),
        [...arrows('key', 'c3e3'), ...arrows('plan', 'f4e3')],
        marks('weak', 'd1 f1'),
      ),
      mate(
        'r6r/ppp2pk1/2np3p/4p1q1/2B1P1b1/2NP1Q2/PPP2P2/R3K2R w KQ - 0 14', // Lichess 1Gzgx
        ['c8', 'g4'],
        'Qxf7#',
        l('White to move: queen takes beside king.', 'Blancas: la dama toma junto al rey.'),
        l('Qxf7#: c4-bishop guards queen, own rook pawn block h8 h6.', 'Dxf7#: el alfil de c4 guarda la dama y torre y peón propios bloquean h8 y h6.'),
        [...arrows('key', 'f3f7'), ...arrows('plan', 'c4f7')],
        marks('weak', 'h8 h6'),
      ),
      mate(
        '3r1r2/2p2kp1/3p1p1p/1Q3P2/2P5/6q1/PP6/5R1K w - - 1 31', // Lichess 0Pm9s
        ['e7', 'f7'],
        'Qd5+ Ke8 Qe6#',
        l('White to move: drive king between rooks.', 'Blancas: lleva al rey entre sus torres.'),
        l('Qd5+ Ke8 Qe6#: queen two squares front covers d7 e7 f7.', 'Dd5+ Re8 De6#: la dama a dos casillas cubre d7 e7 y f7.'),
        [...arrows('key', 'b5d5 d5e6'), ...arrows('plan', 'f5e6')],
        marks('weak', 'd8 f8'),
      ),
      pattern(
        '3rkr2/2p3p1/3pQp1p/5P2/2P5/6q1/PP6/5R1K b - - 4 32',
        l('Between own rooks: queen check mates.', 'Entre sus torres: el jaque de dama da mate.'),
        arrows('key', 'd5e6'),
        marks('weak', 'd8 f8'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-damiano-greco',
    category: 'checkmates',
    title: l('Damiano’s and Greco’s mates', 'Mates de Damiano y de Greco'),
    intro: l('Pawn guards Qh7; bishop guards g8 on h-file mates.', 'El peón guarda Dh7; el alfil guarda g8 en mates de la columna h.'),
    steps: [
      pattern(
        '5rk1/5p1Q/6P1/8/8/8/8/6K1 b - - 0 1',
        l('g6-pawn guards Qh7; bishop guards g8, queen checks h-file.', 'Peón en g6 guarda Dh7; alfil guarda g8, dama jaquea por h.'),
        [...arrows('key', 'h7g8'), ...arrows('plan', 'g6h7')],
        marks('weak', 'f8 f7'),
      ),
      mate(
        'rnbq1rk1/2p2pp1/p5P1/1p1pb2Q/3P4/4B3/PPP2P1P/R3K2R w KQ - 0 15', // Lichess 1DBUk
        ['d6', 'e5'],
        'Qh7#',
        l('White to move. A pawn already guards the mating square beside the king — land the queen on it.', 'Blancas. Un peón ya guarda la casilla de mate junto al rey: aterriza la dama en ella.'),
        l('Qh7#: g6 guards queen, own rook pawn block f8 f7. Damiano mate.', 'Dh7#: g6 guarda a la dama y torre y peón propios bloquean f8 y f7. Mate Damiano.'),
        [...arrows('key', 'h5h7'), ...arrows('plan', 'g6h7')],
        marks('weak', 'f8 f7'),
      ),
      mate(
        'r2q1r1k/1ppb2p1/p1n5/4P1p1/5p2/1B4NP/PP3PP1/R2QR1K1 w - - 0 20', // Lichess 0xnuZ
        ['h6', 'g5'],
        'Qh5#',
        l('White to move: bishop already covers g8.', 'Blancas: tu alfil ya cubre g8.'),
        l('Qh5#: b3-bishop covers g8, own pawn blocks g7. Greco h-file mate.', 'Dh5#: el alfil de b3 cubre g8 y su peón bloquea g7. Mate Greco por la columna h.'),
        [...arrows('key', 'd1h5'), ...arrows('plan', 'b3g8')],
        marks('weak', 'g7'),
      ),
      mate(
        '5rk1/p5q1/1p4P1/3p4/2pP3Q/2P5/PPr4P/5RK1 w - - 0 27', // Lichess 0m6qa
        ['e8', 'f8'],
        'Rxf8+ Qxf8 Qh7#',
        l('White to move. Remove the back-rank guard with check first.', 'Blancas. Primero elimina con jaque al guardián de la última fila.'),
        l('Rxf8+ Qxf8 Qh7#: recapture blocks f8 herself. g6 guards h7.', 'Txf8+ Dxf8 Dh7#: la recaptura bloquea f8. g6 guarda h7.'),
        [...arrows('key', 'f1f8 h4h7'), ...arrows('plan', 'g6h7')],
        marks('weak', 'f8'),
      ),
      pattern(
        '5qk1/p6Q/1p4P1/3p4/2pP4/2P5/PPr4P/6K1 b - - 1 28',
        l('Guard removed: g6-pawn guards Damiano mate.', 'Guardián quitado: el peón de g6 guarda el mate Damiano.'),
        arrows('key', 'h4h7'),
        marks('weak', 'f8'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-hook',
    category: 'checkmates',
    title: l('The hook mate', 'Mate del gancho'),
    intro: l('Pawn guards knight guards rook: chain mates beside king.', 'Peón guarda al caballo, caballo a la torre: la cadena da mate junto al rey.'),
    steps: [
      pattern(
        '2R5/2kr4/1p1N4/4P3/8/8/8/6K1 b - - 0 1',
        l('Pawn guards knight guards rook beside king.', 'El peón guarda al caballo y este a la torre junto al rey.'),
        [...arrows('key', 'c8c7'), ...arrows('plan', 'd6c8 e5d6')],
        marks('weak', 'b6 d7'),
      ),
      mate(
        '1r5r/pN2kppp/2nNp3/4P3/5R2/4P2P/6P1/2K2B1n w - - 8 27', // Lichess 1wkuz
        ['f2', 'h1'],
        'Rxf7#',
        l('White to move: rook lands beside king.', 'Blancas: la torre aterriza junto al rey.'),
        l('Rxf7#: d6-knight guards rook, e5 guards knight. Own pawn blocks e6.', 'Txf7#: el caballo de d6 guarda la torre y e5 al caballo. Su peón bloquea e6.'),
        [...arrows('key', 'f4f7'), ...arrows('plan', 'd6f7 e5d6')],
        marks('weak', 'e6'),
      ),
      mate(
        '3q1r2/6k1/p1r2Np1/1pp1P3/7R/1PP5/P2P2PP/1b5K w - - 0 35', // Lichess 4CSAV
        ['f7', 'g6'],
        'Rh7#',
        l('White to move. Your knight already guards the mating square — bring the rook to it.', 'Blancas. Tu caballo ya guarda la casilla de mate: trae la torre hasta ella.'),
        l('Rh7#: f6 guards rook, e5 guards knight. g6 f8 are own pieces.', 'Th7#: f6 guarda la torre y e5 al caballo. g6 y f8 son sus piezas.'),
        [...arrows('key', 'h4h7'), ...arrows('plan', 'f6h7 e5f6')],
        marks('weak', 'g6 f8'),
      ),
      mate(
        '6r1/R4p2/4pk1p/2ppN3/3n1PP1/4K3/8/8 w - - 2 44', // Lichess 11Gje
        ['e7', 'f6'],
        'Rxf7#',
        l('White to move: king walked to f6. Hook it.', 'Blancas: el rey llegó a f6. Engánchalo.'),
        l('Rxf7#: e5-knight guards rook, f4 guards knight. e6 is own pawn.', 'Txf7#: el caballo de e5 guarda la torre y f4 al caballo. e6 es su peón.'),
        [...arrows('key', 'a7f7'), ...arrows('plan', 'e5f7 f4e5')],
        marks('weak', 'e6'),
      ),
      pattern(
        '6r1/5R2/4pk1p/2ppN3/3n1PP1/4K3/8/8 b - - 0 44',
        l('Hook chain holds: pawn guards knight guards rook.', 'La cadena aguanta: peón guarda al caballo y este a la torre.'),
        arrows('key', 'a7f7'),
        marks('weak', 'e6'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-lolli-morphy-pillsbury',
    category: 'checkmates',
    title: l('Lolli, Morphy and Pillsbury', 'Lolli, Morphy y Pillsbury'),
    intro: l('Pawn wedge on f6, or rook plus bishop on g-file.', 'Peón clavado en f6, o torre y alfil en la columna g.'),
    steps: [
      pattern(
        '6k1/5pQp/5Pp1/8/8/8/8/6K1 b - - 0 1',
        l('f6-pawn guards Qg7; rook and bishop share g-file.', 'El peón de f6 guarda Dg7; torre y alfil comparten la columna g.'),
        [...arrows('key', 'g7g8'), ...arrows('plan', 'f6g7')],
        marks('weak', 'g6'),
      ),
      mate(
        'r7/pb2kp1p/1p2pp2/2b5/2BN4/4P3/PP3P1P/3R1RK1 b - - 0 17', // Lichess 14key
        ['h1', 'g1'],
        'Rg8#',
        l('Black to move: bishop already seals h1.', 'Negras: tu alfil ya sella h1.'),
        l('Rg8#: rook checks g-file, b7 seals h1. Own pieces block flights.', 'Tg8#: la torre jaquea por la columna g y b7 sella h1. Sus piezas bloquean las salidas.'),
        [...arrows('key', 'a8g8'), ...arrows('plan', 'b7h1')],
        marks('weak', 'f1 f2 h2'),
      ),
      mate(
        'r4rk1/2q2p1p/p3pp2/1p1p4/2nR4/P1B5/BPP2PPP/R5K1 w - - 0 21', // Lichess 0XnNA
        ['g7', 'f6'],
        'Rg4+ Kh8 Bxf6#',
        l('White to move: rook check first, bishop mates.', 'Blancas: jaque de torre primero, el alfil da mate.'),
        l('Rg4+ Kh8 Bxf6#: rook seals g8 g7, own pawn blocks h7. Morphy mate.', 'Tg4+ Rh8 Axf6#: la torre sella g8 y g7 y su peón bloquea h7. Mate Morphy.'),
        [...arrows('key', 'd4g4 c3f6'), ...arrows('plan', 'f6h8')],
        marks('weak', 'h7'),
      ),
      mate(
        '7k/4pp2/5Pp1/p1q1r3/1p1r2p1/1P1BQ1P1/P1P2K2/8 w - - 0 36', // Lichess 0zKlq
        ['g8', 'h8'],
        'Qh6+ Kg8 Qg7#',
        l('White to move: f6-pawn is wedge.', 'Blancas: tu peón de f6 es la cuña.'),
        l('Qh6+ Kg8 Qg7#: f6 guards queen on g7. Lolli mate.', 'Dh6+ Rg8 Dg7#: f6 guarda a la dama en g7. Mate Lolli.'),
        [...arrows('key', 'e3h6 h6g7'), ...arrows('plan', 'f6g7')],
        marks('weak', 'g6'),
      ),
      pattern(
        '6k1/4ppQ1/5Pp1/p1q1r3/1p1r2p1/1P1BQ1P1/P1P2K2/8 b - - 3 37',
        l('Pawn wedge guards queen: Lolli mates on g7.', 'La cuña guarda a la dama: Lolli da mate en g7.'),
        arrows('key', 'h6g7'),
        marks('weak', 'g6'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-legal',
    category: 'checkmates',
    title: l('Légal’s mate', 'Mate de Légal'),
    intro: l('Pinned knight may move if it mates king.', 'Un caballo clavado puede moverse si da mate.'),
    steps: [
      pattern(
        'rn1q1bnr/ppp1kB1p/3p2p1/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7',
        l('Pinned knight moves if it builds mate net.', 'El caballo clavado se mueve si arma la red de mate.'),
        [...arrows('key', 'd5e7'), ...arrows('plan', 'e5f7 e5d7 d5f8 d5f6')],
        marks('key', 'f7'),
      ),
      mate(
        'r2qkbnr/1pp2ppp/p1np4/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 7', // Lichess 0tmdr
        ['g4', 'd1'],
        'Bxf7+ Ke7 Nd5#',
        l('White to move: do not retake bishop.', 'Blancas: no recuperes el alfil.'),
        l('Bxf7+ Ke7 Nd5#: e5-knight guards bishop, d5-knight completes net.', 'Axf7+ Re7 Cd5#: el caballo de e5 guarda al alfil y el de d5 completa la red.'),
        [...arrows('key', 'c4f7 c3d5'), ...arrows('plan', 'e5f7 e5d7 d5f8')],
        marks('key', 'f7'),
      ),
      mate(
        'r1bBk2r/pppp1ppp/2n5/2b1p3/4n3/P2P2P1/1PP2P1P/RN1QKBNR b KQkq - 0 6', // Lichess 07KkQ
        ['g5', 'd8'],
        'Bxf2+ Ke2 Nd4#',
        l('Black to move: same net, colours reversed.', 'Negras: la misma red con colores cambiados.'),
        l('Bxf2+ Ke2 Nd4#: e4-knight guards bishop, c6-knight lands mate.', 'Axf2+ Re2 Cd4#: el caballo de e4 guarda al alfil y el de c6 aterriza con mate.'),
        [...arrows('key', 'c5f2 c6d4'), ...arrows('plan', 'e4f2 e4d2 d4e2')],
        marks('key', 'f2'),
      ),
      mate(
        'rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5',
        null,
        'Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',
        l('White to move: pinned knight jumps anyway.', 'Blancas: el caballo clavado salta igual.'),
        l('Nxe5!: Bxd1 loses to Bxf7+ Ke7 Nd5#. Pin ignores mate threat.', 'Cxe5!: Bxd1 pierde ante Axf7+ Re7 Cd5#. La clavada ignora la amenaza de mate.'),
        [...arrows('key', 'f3e5 d1g4'), ...arrows('threat', 'c4f7 c3d5')],
        marks('key', 'g4'),
      ),
      pattern(
        'rn1q1bnr/ppp1kB1p/3p2p1/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7',
        l('Greedy bishop dies: pinned knight mates.', 'El alfil codicioso muere: el caballo clavado da mate.'),
        arrows('key', 'c3d5'),
        marks('key', 'f7'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-queen-knight',
    category: 'checkmates',
    title: l('Queen-and-knight mates', 'Mates de dama y caballo'),
    intro: l('Queen lands beside king; knight keeps her safe.', 'La dama aterriza junto al rey; el caballo la mantiene segura.'),
    steps: [
      pattern(
        '6k1/5pQp/8/5N2/8/8/8/6K1 b - - 0 1',
        l('Knight guards queen landing beside king.', 'El caballo guarda a la dama que aterriza junto al rey.'),
        [...arrows('key', 'g7g8'), ...arrows('plan', 'f5g7')],
        marks('weak', 'f7 h7'),
      ),
      mate(
        'r1bq1rk1/p4ppn/2n4p/1pp1pP1N/3pP1Qb/P1PP4/BP4P1/RNB2RK1 w - - 0 15', // Lichess 15Z82
        ['g5', 'h4'],
        'Qxg7#',
        l('White to move. Your knight already guards the square beside the king — land the queen there.', 'Blancas. Tu caballo ya guarda la casilla junto al rey: aterriza la dama allí.'),
        l('Qxg7#: h5-knight guards queen, own pieces block f8 h7.', 'Dxg7#: el caballo de h5 guarda a la dama y sus piezas bloquean f8 y h7.'),
        [...arrows('key', 'g4g7'), ...arrows('plan', 'h5g7')],
        marks('weak', 'f8 h7'),
      ),
      mate(
        'rnbq1k1r/pp4pp/3bpp2/2ppN2Q/3P1P2/2P5/PP1N1PPP/R3KB1R w KQ - 2 10', // Lichess 2rL0m
        ['e8', 'f8'],
        'Qf7#',
        l('White to move. Your knight already guards the square beside the king — mate with the queen there.', 'Blancas. Tu caballo ya guarda la casilla junto al rey: da mate con la dama allí.'),
        l('Qf7#: queen beside king, e5-knight guards her. Mate, not material.', 'Df7#: dama junto al rey y el caballo de e5 la guarda. Mate, no material.'),
        [...arrows('key', 'h5f7'), ...arrows('plan', 'e5f7')],
        marks('key', 'f7'),
      ),
      mate(
        'rn2k2r/pp2q1pp/2p5/5QB1/4n3/2P2p2/P1P2PPP/2KR1B1R b kq - 3 14', // Lichess 05Cbv
        ['d2', 'c1'],
        'Qa3+ Kb1 Nxc3+ Ka1 Qxa2#',
        l('Black to move: knight protects a2 landing.', 'Negras: el caballo protege el aterrizaje en a2.'),
        l('Qa3+ Kb1 Nxc3+ Ka1 Qxa2#: knight guards queen beside king.', 'Da3+ Rb1 Cxc3+ Ra1 Dxa2#: el caballo guarda a la dama junto al rey.'),
        [...arrows('key', 'e7a3 e4c3 a3a2'), ...arrows('plan', 'c3a2')],
        marks('key', 'a2'),
      ),
      pattern(
        'rn2k2r/pp4pp/2p5/5QB1/8/2n2p2/q1P2PPP/K2R1B1R w kq - 0 17',
        l('Queen beside king, knight guards: mate.', 'Dama junto al rey y caballo guardando: mate.'),
        arrows('key', 'a3a2'),
        marks('key', 'a2'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-two-rooks-opera',
    category: 'checkmates',
    title: l('Two rooks and the opera mate', 'Dos torres y el mate de la ópera'),
    intro: l('Rooks cut ranks; or rook checks, bishop guards.', 'Las torres cortan filas; o una jaquea y el alfil la guarda.'),
    steps: [
      pattern(
        'R6k/1R6/8/8/8/8/8/6K1 b - - 0 1',
        l('Two rooks cut ranks; bishop guards rook from afar.', 'Las torres cortan filas; el alfil guarda la torre desde lejos.'),
        [...arrows('key', 'a8h8'), ...arrows('plan', 'b7h7')],
        marks('weak', 'g7 h7'),
      ),
      mate(
        '4Rr1k/p1R4p/8/P2r4/6p1/5P1b/1P5P/6K1 w - - 2 34', // Lichess 2cAVm
        ['f4', 'f8'],
        'Rxf8#',
        l('White to move: remove last back-rank defender.', 'Blancas: quita al último defensor de la última fila.'),
        l('Rxf8#: c7-rook owns seventh rank, own pawn blocks h7.', 'Txf8#: la torre de c7 domina la séptima fila y su peón bloquea h7.'),
        [...arrows('key', 'e8f8'), ...arrows('plan', 'c7h7')],
        marks('weak', 'g7 h7'),
      ),
      mate(
        'Q7/5ppk/5n1p/5P2/N1R5/6RP/r6r/5K2 b - - 2 45', // Lichess 0ckrm
        ['f3', 'g3'],
        'Ra1+ Rc1 Rxc1#',
        l('Black to move: which rook checks first?', 'Negras: ¿qué torre jaquea primero?'),
        l('Ra1+ Rc1 Rxc1#: h2-rook seals second rank. Wrong rook allows Qxh1.', 'Ta1+ Tc1 Txc1#: la torre de h2 sella la segunda fila. La torre mala permite Dxh1.'),
        [...arrows('key', 'a2a1 a1c1'), ...arrows('plan', 'h2f2')],
        marks('key', 'e2 f2 g2'),
      ),
      mate(
        '4r1k1/5rpp/p4pq1/1pBb4/3P4/P1P2P2/2P3PP/1R2R1K1 w - - 0 25', // Lichess 36E0J
        ['c8', 'e8'],
        'Rxe8+ Rf8 Rxf8#',
        l('White to move: rook checks, bishop guards.', 'Blancas: la torre jaquea y el alfil guarda.'),
        l('Rxe8+ Rf8 Rxf8#: c5-bishop guards rook through e7. Opera mate.', 'Txe8+ Tf8 Txf8#: el alfil de c5 guarda la torre por e7. Mate de la ópera.'),
        [...arrows('key', 'e1e8 e8f8'), ...arrows('plan', 'c5f8')],
        marks('weak', 'g7 h7'),
      ),
      pattern(
        '5Rk1/6pp/p4pq1/1pBb4/3P4/P1P2P2/2P3PP/1R4K1 b - - 0 26',
        l('Bishop guards rook from afar: opera mate.', 'El alfil guarda la torre desde lejos: mate de la ópera.'),
        arrows('key', 'e8f8'),
        marks('weak', 'g7 h7'),
      ),
    ],
  },
  {
    id: 'checkmate-patterns-forcing-lines',
    category: 'checkmates',
    title: l('Mate in two and three: forcing lines', 'Mate en dos y tres: líneas forzadas'),
    intro: l('Every move check: defender never gets a turn.', 'Cada jugada jaque: el defensor nunca tiene turno.'),
    steps: [
      pattern(
        'r3rb1k/6pp/pq1p1p2/1p2pP2/7Q/1B3R2/PPP1p1PP/R6K w - - 0 24',
        l('All checks: defender only answers, never counters.', 'Todo jaques: el defensor solo responde, nunca contraataca.'),
        arrows('key', 'h4h7 f3h3'),
        marks('key', 'h7 h3'),
      ),
      mate(
        '2R2nk1/5ppp/4p3/1p1pP1Q1/3q4/r6P/3N1PP1/6K1 w - - 0 25', // Lichess 0c15W
        ['b4', 'd4'],
        'Rxf8+ Kxf8 Qd8#',
        l('White to move. Remove the back-rank guard with check.', 'Blancas. Elimina con jaque al guardián de la última fila.'),
        l('Rxf8+ Kxf8 Qd8#: drags king to f8 where queen mates.', 'Txf8+ Txf8 Dd8#: arrastra al rey a f8 donde la dama da mate.'),
        [...arrows('key', 'c8f8 g5d8'), ...arrows('plan', 'd8f8')],
        marks('weak', 'f7 g7'),
      ),
      mate(
        'Q3nk1r/p3ppbp/6p1/B4b2/8/8/q1r1NPPP/3RKB1R w K - 0 19', // Lichess 0X4ES
        ['e6', 'a2'],
        'Qxe8+ Kxe8 Rd8#',
        l('White to move. Remove the blocker on the back rank with check.', 'Blancas. Elimina con jaque al bloqueador de la última fila.'),
        l('Qxe8+ Kxe8 Rd8#: a5-bishop guards d8. Every reply was forced.', 'Dxe8+ Txe8 Td8#: el alfil de a5 guarda d8. Cada respuesta fue forzada.'),
        [...arrows('key', 'a8e8 d1d8'), ...arrows('plan', 'a5d8')],
        marks('key', 'e8'),
      ),
      mate(
        '4q3/5r1p/ppp2Qpk/3pP1R1/7P/4P3/PP4P1/6K1 w - - 1 31', // Lichess 0zThi
        ['e7', 'f7'],
        'Rh5+ Kxh5 Qg5#',
        l('White to move: sacrifice rook, keep checking.', 'Blancas: sacrifica la torre y sigue con jaques.'),
        l('Rh5+! Kxh5 Qg5#: h4-pawn guards queen. Checks chose every reply.', 'Th5+ Txh5 Dg5#: el peón de h4 guarda a la dama. Los jaques eligieron cada respuesta.'),
        [...arrows('key', 'g5h5 f6g5'), ...arrows('plan', 'h4g5')],
        marks('key', 'g5'),
      ),
      pattern(
        '4q3/5r1p/ppp3p1/3pP1Qk/7P/4P3/PP4P1/6K1 b - - 1 32',
        l('All checks forced mate: king never countered.', 'Todos jaques forzaron el mate: el rey nunca contraatacó.'),
        arrows('key', 'f6g5'),
        marks('key', 'g5'),
      ),
    ],
  },
]
