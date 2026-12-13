import type { Arrow, L10n, Lesson, LessonStep, Mark } from '../lessonData'
import { arrows, l, marks, uci } from '../systems/build'

/**
 * Masterclasses: learn principles from the great players' real games, engine-verified.
 * Structure builds up: read the position first (no solution arrows), then find the move,
 * then learn why it worked. Game scores from public PGN records; moments and their
 * continuations were verified with Stockfish at depth 24+ offline. All teaching text is original.
 */

/** A real-game moment to replay: `fen` with the opponent's last move `before` just played. */
const moment = (fen: string, before: [string, string], line: string, text: L10n, why: L10n, ar: Arrow[] = [], mk: Mark[] = []): LessonStep => ({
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

export const MASTERCLASSES: Lesson[] = [
  {
    id: 'masterclass-kasparov-fight',
    category: 'tactics',
    title: l('Kasparov’s School: the unstoppable pawn', 'La escuela de Kaspárov: el peón imparable'),
    intro: l(
      'Garry Kasparov played chess as total war: every piece coordinated, every pawn a battering ram. Karpov, 1993 — watch a single pawn walk to queen because White’s pieces never got organized.',
      'Garry Kaspárov jugaba al ajedrez como una guerra total: cada pieza coordinada, cada peón un ariete. Karpov, 1993: mira cómo un solo peón llega a dama porque las piezas blancas nunca se organizaron.',
    ),
    steps: [
      { kind: 'walk', fen: '2bq1rk1/3n1p1p/6p1/2p1P3/1p2nP1P/1P6/r3N1P1/1N1RKBQR b K - 0 21', text: l('Watch the last moves. Karpov’s knight just retreated to c1 and the rook on a2 is hanging in the air. Kasparov is not reacting to the retreat — he is loading the pawn break.', 'Mira las últimas jugadas. El caballo de Karpov acaba de retroceder a c1 y la torre en a2 está colgando. Kaspárov no reacciona al retroceso: está cargando la ruptura con el peón.'), line: 'c4 Nc1', side: 'b', mode: 'guided' },
      pattern(
        '2bq1rk1/3n1p1p/6p1/4P3/1pp1nP1P/1P6/r5P1/1NNRKBQR b K - 1 22',
        l(
          'White’s knight just retreated to c1 and the rook on a2 is already being hunted. Before striking anything, look at Black’s c-pawn: its path c3-c2-d1 is wide open, and no white piece can reach it in time.',
          'El caballo blanco acaba de retroceder a c1 y la torre en a2 ya está cazada. Antes de golpear nada, mira el peón de c de las negras: su camino c3-c2-d1 está abierto, y ninguna pieza blanca puede llegar a tiempo.',
        ),
        arrows('threat', 'c4c3 a2b2'),
        [marks('weak', 'c1')[0], marks('key', 'c2')[0]],
      ),
      moment(
        '2bq1rk1/3n1p1p/6p1/4P3/1pp1nP1P/1P6/r5P1/1NNRKBQR b K - 1 22',
        ['e2', 'c1'],
        'c3 Nxa2 c2 Qd4 cxd1=Q+',
        l('Black to move — Kasparov, 1993. Find the pawn breakthrough.', 'Juegan las negras — Kaspárov, 1993. Encuentra la ruptura con el peón.'),
        l(
          'c3! Nxa2 c2! Qd4 cxd1=Q+ — the pawn simply walks and promotes with check. White’s knight and rook are too tangled to stop it, and grabbing the pawn on a2 only loses a tempo. Kasparov’s lesson: when enemy pieces are uncoordinated, pawn pushes land like blows.',
          '¡c3! Cxa2 c2! Dd4 cxd1=D+ — el peón simplemente camina y corona con jaque. El caballo y la torre blancos están demasiado enredados para detenerlo, y tomar el peón en a2 solo pierde un tiempo. La lección de Kaspárov: cuando las piezas enemigas no están coordinadas, los empujes de peón golpean como puños.',
        ),
        arrows('key', 'c4c3 c3c2 c2d1'),
        [marks('weak', 'c1')[0], marks('key', 'c2')[0]],
      ),
      pattern(
        '2bq1rk1/3n1p1p/6p1/4P3/1p1QnP1P/1P6/N5P1/1N1qKB1R w K - 0 25',
        l(
          'The logic: the pawn was never really threatened with capture — it was threatened with being too slow to matter. c3! forces the knight to spend its tempo on a2, c2! outruns the queen’s block on d4, and cxd1=Q+ promotes with check. Kasparov first asks what the enemy pieces are doing, not what the material says.',
          'La lógica: el peón nunca estuvo realmente amenazado de captura, sino de llegar tarde. ¡c3! obliga al caballo a gastar su tiempo en a2, ¡c2! gana la carrera al bloqueo de la dama en d4, y cxd1=D+ corona con jaque. Kaspárov pregunta primero qué hacen las piezas enemigas, no qué dice el material.',
        ),
        arrows('key', 'c2d1'),
        [marks('weak', 'c1')[0], marks('key', 'd1')[0]],
      ),
    ],
  },
  {
    id: 'masterclass-fischer-clarity',
    category: 'tactics',
    title: l('Fischer’s School: the clearest move', 'La escuela de Fischer: la jugada más clara'),
    intro: l(
      'Bobby Fischer’s genius was lucidity: one clearly best move, played without drama — the Game of the Century, New York 1956, against Donald Byrne, when he was thirteen.',
      'El genio de Bobby Fischer era la lucidez: una sola jugada claramente mejor, sin drama. La partida del siglo, Nueva York 1956, contra Donald Byrne, cuando tenía trece años.',
    ),
    steps: [
      { kind: 'walk', fen: 'r4rk1/pp2Bpbp/1qp3p1/8/2BPn1b1/Q1P2N2/P4PPP/3RK2R b K - 2 15', text: l('Watch the last moves. Byrne has just driven the king to f1 with checks — grabbing material as he came. Fischer does not grab back. Notice the white queen on c5: the only defender of the kingside.', 'Mira las últimas jugadas. Byrne acaba de conducir al rey a f1 con jaques, tomando material en el camino. Fischer no toma de vuelta. Observa a la dama blanca en c5, la única defensora del flanco de rey.'), line: 'Nxc3 Bc5 Rfe8+ Kf1', side: 'b', mode: 'guided' },
      pattern(
        'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17',
        l(
          'Byrne has just played Kf1, grabbing material and threatening the bishop on c4. Before choosing, notice two things: the white queen on c5 is the only defender of the kingside, and Black’s knight on c3 is one jump away from e2.',
          'Byrne acaba de jugar Rf1, tomando material y amenazando al alfil de c4. Antes de elegir, observa dos cosas: la dama blanca en c5 es la única defensora del flanco de rey, y el caballo negro en c3 está a un salto de e2.',
        ),
        arrows('threat', 'c3e2 c5b6'),
        [marks('weak', 'f1')[0], marks('key', 'c4')[0]],
      ),
      moment(
        'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17',
        ['e1', 'f1'],
        'Be6 Bxb6 Bxc4+ Kg1 Ne2+',
        l('Black to move — Fischer, thirteen years old. Find the move the computers still rank first.', 'Juegan las negras — Fischer, con trece años. Encuentra la jugada que los ordenadores aún consideran la mejor.'),
        l(
          'Be6!! Bxb6 Bxc4+ Kg1 Ne2+ — the bishop is simply offered. Taking it drags White’s queen from c5, and the check on c4 plus the knight harvest drive the king into the open. Clarity, not chaos: one deflection, then forcing checks.',
          '¡Ae6!! Axb6 Axc4+ Rg1 Ce2+ — el alfil se ofrece sin más. Tomarlo arrastra a la dama blanca desde c5, y el jaque en c4 más la cosecha del caballo empujan al rey al descubierto. Claridad, no caos: una desviación y jaques forzados.',
        ),
        arrows('key', 'g4e6 e6c4 c3e2'),
        [marks('weak', 'f1')[0], marks('key', 'c4')[0]],
      ),
      pattern(
        'r3r1k1/pp3pbp/1Bp3p1/8/2bP4/Q4N2/P3nPPP/3R2KR w - - 2 20',
        l(
          'The logic: Be6!! was a deflection, not a combination to calculate to the end. The queen is dragged from c5 — from where she guarded c4 and the kingside — and every subsequent black move is a check. Fischer saw the one move that made all the forcing moves possible.',
          'La lógica: Ae6!! fue una desviación, no una combinación calculada hasta el final. La dama es arrastrada desde c5, desde donde defendía c4 y el flanco de rey, y cada jugada negra posterior es jaque. Fischer vio la jugada que hacía posibles todos los jaques forzados.',
        ),
        arrows('key', 'e6c4'),
        [marks('weak', 'f1')[0], marks('key', 'e2')[0]],
      ),
    ],
  },
  {
    id: 'masterclass-carlsen-closing',
    category: 'endgames',
    title: l('Carlsen’s School: close the game', 'La escuela de Carlsen: cerrar la partida'),
    intro: l(
      'Magnus Carlsen wins games other players draw — not with combinations, but by converting pressure move by move until there is nothing left to defend. Ernst, Wijk aan Zee 2004: the moment squeeze becomes finish.',
      'Magnus Carlsen gana partidas que otros tablas: no con combinaciones, sino convirtiendo la presión jugada a jugada hasta que no queda nada que defender. Ernst, Wijk aan Zee 2004: el momento en que la presión se vuelve remate.',
    ),
    steps: [
      { kind: 'walk', fen: '3r1rk1/pp2b1p1/4pnpp/q1p4P/3P1B2/8/PPP1QPP1/1K1R3R w - - 0 19', text: l('Watch the last moves. Carlsen has just checked with Qxe6+ and hxg6 — Black’s king cover is already shredded. The finish is a matter of moves, not ideas.', 'Mira las últimas jugadas. Carlsen acaba de dar jaque con Dxe6+ y hxg6: la cobertura del rey negro ya está rota. El remate es cuestión de jugadas, no de ideas.'), line: 'Qxe6+ Kh8 hxg6 Ng8', side: 'w', mode: 'guided' },
      pattern(
        '3r1rnk/pp2b1p1/4Q1Pp/q1p5/3P1B2/8/PPP2PP1/1K1R3R w - - 1 21',
        l(
          'Carlsen is already winning — the hard part is proving it. Black’s king on h8 is short of defenders after …h6, and White’s rook and queen already stare at the h-file. Before striking, see what the h6-pawn is really holding together.',
          'Carlsen ya está ganado: lo difícil es demostrarlo. El rey negro en h8 tiene pocos defensores tras …h6, y la torre y la dama blancas ya miran la columna h. Antes de golpear, mira qué sostiene realmente el peón de h6.',
        ),
        arrows('threat', 'h1h6 e6h6'),
        [marks('weak', 'h8 h6')[0], marks('key', 'h6')[0]],
      ),
      moment(
        '3r1rnk/pp2b1p1/4Q1Pp/q1p5/3P1B2/8/PPP2PP1/1K1R3R w - - 1 21',
        ['f6', 'g8'],
        'Bxh6 gxh6 Rxh6+ Nxh6 Qxe7',
        l('White to move — Carlsen, 2004. Find the conversion blow.', 'Juegan las blancas — Carlsen, 2004. Encuentra el golpe de conversión.'),
        l(
          'Bxh6! gxh6 Rxh6+! Nxh6 Qxe7 — the bishop tears open the king’s cover, the rook check forces the knight to take, and Qxe7 wins the bishop back with interest (gxf7 next). Carlsen’s lesson: when you are winning, don’t drift — convert with forcing moves while the advantage is hot.',
          '¡Axh6! gxh6 Txh6+! Cxh6 Dxe7 — el alfil abre la cobertura del rey, el jaque de torre obliga al caballo a tomar, y Dxe7 recupera el alfil con intereses (gxf7 a continuación). La lección de Carlsen: cuando vas ganado, no derives: convierte con jugadas forzadas mientras la ventaja está caliente.',
        ),
        arrows('key', 'f4h6 h1h6 e6e7'),
        [marks('weak', 'h8')[0], marks('key', 'h6')[0]],
      ),
      pattern(
        '3r1r1k/pp2Q3/6Pn/q1p5/3P4/8/PPP2PP1/1K1R4 b - - 0 23',
        l(
          'The logic: Carlsen was already winning, so the sacrifice is not a gamble — it is a conversion technique. Bxh6! removes the cover, Rxh6+ forces the knight to spend itself on h6, and Qxe7 collects the bishop with a pawn next. Winning positions are finished by forcing sequences, not by drifting.',
          'La lógica: Carlsen ya estaba ganado, así que el sacrificio no es una apuesta: es técnica de conversión. ¡Axh6! quita la cobertura, Txh6+ obliga al caballo a gastarse en h6, y Dxe7 cobra el alfil con intereses. Las posiciones ganadas se terminan con secuencias forzadas, no derivando.',
        ),
        arrows('key', 'h1h6'),
        [marks('weak', 'h8')[0], marks('key', 'e7')[0]],
      ),
    ],
  },
]
