import type { Arrow, L10n, Lesson, LessonStep, Mark } from '../lessonData'
import { arrows, l, marks, uci } from '../systems/build'

/**
 * Masterclasses: learn principles from the great players' real games, engine-verified.
 * Format v2 (see docs/LESSON-FORMAT.md): one principle, three steps — Principle, Try, Land —
 * then immediate similar-position drills. No lead-in walk, no recap quiz. Game scores from
 * public PGN records; moments and their continuations were verified with Stockfish (depth 22+)
 * and, where shown, against the played game score. All teaching text is original.
 */

/** A real-game moment to replay: `fen` with the opponent's last move `before` just played. */
const moment = (fen: string, before: [string, string], line: string, text: L10n, why: L10n, ar: Arrow[] = [], mk: Mark[] = [], cont?: string[]): LessonStep => ({
  kind: 'puzzle',
  fen,
  before,
  text,
  moves: uci(fen, line),
  why,
  arrows: ar,
  marks: mk,
  ...(cont ? { cont } : {}),
})

/** The finished pattern on a clean board: what to look for. */
const pattern = (fen: string, text: L10n, ar: Arrow[] = [], mk: Mark[] = []): LessonStep => ({ kind: 'concept', fen, text, arrows: ar, marks: mk })

export const MASTERCLASSES: Lesson[] = [
  {
    id: 'masterclass-kasparov-fight',
    category: 'tactics',
    title: l('Kasparov’s School: the unstoppable pawn', 'La escuela de Kaspárov: el peón imparable'),
    intro: l(
      'The pawn promotes with check — and loses the new queen on purpose. Watch why taking it still wins.',
      'El peón corona con jaque y pierde la dama nueva a propósito. Mira por qué aun así, tomarla gana.',
    ),
    steps: [
      pattern(
        '2bq1rk1/3n1p1p/6p1/4P3/1pp1nP1P/1P6/r5P1/1NNRKBQR b K - 1 22',
        l(
          'Sacrifice the sprinting pawn: its promotion drags the king out.',
          'Sacrifica el peón que corre: su coronación arrastra al rey fuera.',
        ),
        arrows('threat', 'c4c3 a2b2'),
        [marks('weak', 'c1')[0], marks('key', 'c2')[0]],
      ),
      moment(
        '2bq1rk1/3n1p1p/6p1/4P3/1pp1nP1P/1P6/r5P1/1NNRKBQR b K - 1 22',
        ['e2', 'c1'],
        'c3 Nxa2 c2 Qd4 cxd1=Q+',
        l('Black to move. Let the pawn run — its promotion drags the white king out of position.', 'Negras. Deja correr al peón: su coronación arrastra al rey blanco fuera de posición.'),
        l(
          'c3! Nxa2 c2! Qd4 cxd1=Q+ — the promotion is a decoy: Kxd1, then Ndc5 and queens trade.',
          '¡c3! Cxa2 ¡c2! Dd4 cxd1=D+: la coronación es un señuelo; Rxd1, Cdc5 y cambio de damas.',
        ),
        arrows('key', 'c4c3 c3c2 c2d1'),
        [marks('weak', 'c1')[0], marks('key', 'c2')[0]],
        ['e1d1', 'd7c5', 'd4d8'],
      ),
      {
        kind: 'walk',
        fen: "2bq1rk1/3n1p1p/6p1/4P3/1p1QnP1P/1P6/N5P1/1N1qKB1R w K - 0 25",
        text: l("Watch the rest of the game: the decoy works.", "Mira el resto de la partida: el señuelo funciona."),
        line: "Kxd1 Ndc5 Qxd8 Rxd8+ Kc2 Nf2",
        side: 'b',
        mode: 'watch',
        notes: { 1: l("Knight lands on c5 with tempo — that was the point of the promotion.", "El caballo aterriza en c5 con tempo: ese era el punto de la promoción."), 3: l("Rook recaptures on d8 with check — Black is winning the ending.", "La torre recaptura en d8 con jaque: las negras ganan el final."), 5: l("Knight f2 forks king and rook — the game ends 0-1.", "El caballo en f2 horquilla rey y torre: la partida termina 0-1.") },
        theirNotes: { 0: l("King takes the new queen — exactly as planned.", "El rey toma la dama nueva: exactamente como estaba planeado."), 2: l("Queen takes on d8 — Black recaptures with check.", "La dama toma en d8: las negras recapturan con jaque."), 4: l("King c2 — then the fork comes.", "Rey en c2: entonces llega la horquilla.") },
      },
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
      pattern(
        'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17',
        l(
          'Drag the lone defender away, then check every move.',
          'Arrastra al único defensor y luego da jaque siempre.',
        ),
        arrows('threat', 'c3e2 c5b6'),
        [marks('weak', 'f1')[0], marks('key', 'c4')[0]],
      ),
      moment(
        'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17',
        ['e1', 'f1'],
        'Be6 Bxb6 Bxc4+ Kg1 Ne2+',
        l('Black to move. One piece guards the square everything runs through — find the offer that drags it away.', 'Negras. Una sola pieza defiende la casilla clave de toda la táctica: encuentra la oferta que la arrastre lejos.'),
        l(
          'Be6!! deflects the bishop that guards c4. Bxb6 (the game) accepts — and it was the mistake: best defence Qxc3 resists longer, but Bxc4+ charges in, Kg1 Ne2+ forks queen and rook, and the knight harvests on d4. The deflection idea wins either way; the capture loses more.',
          '¡Ae6! desvía al alfil que guarda c4. Axb6 (la jugada de la partida) acepta, y fue el error: la mejor defensa Cxc3 resiste más, pero Axc4+ entra con fuerza, Rg1 Ce2+ horquilla dama y torre, y el caballo cosecha en d4. La idea del desvío gana en ambos casos; la captura pierde más.',
        ),
        arrows('key', 'g4e6 e6c4 c3e2'),
        [marks('weak', 'f1')[0], marks('key', 'c4')[0]],
        ['g1f1', 'e2d4', 'f1g1'],
      ),
      {
        kind: 'walk',
        fen: "r3r1k1/pp3pbp/1Bp3p1/8/2bP4/Q4N2/P3nPPP/3R2KR w - - 2 20",
        text: l("Watch the rest: the deflection check drives the king off.", "Mira el resto: el jaque de desviación expulsa al rey."),
        line: "Kf1 Nxd4+ Kg1",
        side: 'b',
        mode: 'watch',
        notes: { 1: l("Knight takes d4 with check — the deflection finished, the king has no peace.", "El caballo toma en d4 con jaque: la desviación terminó, el rey no tiene paz.") },
        theirNotes: { 0: l("King f1 steps into the check's path.", "El rey en f1 entra en el camino del jaque."), 2: l("King g1 retreats — Black's attack has won material.", "El rey en g1 retrocede: el ataque negro ha ganado material.") },
      },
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
      pattern(
        '3r1rnk/pp2b1p1/4Q1Pp/q1p5/3P1B2/8/PPP2PP1/1K1R3R w - - 1 21',
        l(
          'Already winning: convert with forcing checks, never drift.',
          'Ya ganas: convierte con jaques forzados, sin derivar.',
        ),
        arrows('threat', 'h1h6 e6h6'),
        [marks('weak', 'h8 h6')[0], marks('key', 'h6')[0]],
      ),
      moment(
        '3r1rnk/pp2b1p1/4Q1Pp/q1p5/3P1B2/8/PPP2PP1/1K1R3R w - - 1 21',
        ['f6', 'g8'],
        'Bxh6 gxh6 Rxh6+ Nxh6 Qxe7',
        l('White to move. Tear open the king’s cover.', 'Turno blanco. Rompe la cobertura del rey.'),
        l(
          'Bxh6! gxh6 Rxh6+! Nxh6 Qxe7 — forcing checks convert the advantage; Nf7 gxf7 follows.',
          '¡Axh6! gxh6 Txh6+! Cxh6 Dxe7: los jaques forzados convierten; sigue Cf7 gxf7.',
        ),
        arrows('key', 'f4h6 h1h6 e6e7'),
        [marks('weak', 'h8')[0], marks('key', 'h6')[0]],
        ['h6f7', 'g6f7', 'h8g7'],
      ),
      {
        kind: 'walk',
        fen: "3r1r1k/pp2Q3/6Pn/q1p5/3P4/8/PPP2PP1/1K1R4 b - - 0 23",
        text: l("Watch the rest: the knight goes, the g-file opens.", "Mira el resto: el caballo se va y la columna g se abre."),
        line: "Nf7 gxf7 Kg7",
        side: 'w',
        mode: 'watch',
        notes: { 1: l("Pawn takes the knight — the g-file and the attack open.", "El peón toma el caballo: la columna g y el ataque se abren.") },
        theirNotes: { 0: l("Black's knight blocks on f7 — White simply takes it.", "El caballo negro bloquea en f7: las blancas simplemente lo toman."), 2: l("King g7 steps out — White's attack continues.", "El rey en g7 sale: el ataque blanco continúa.") },
      },
    ],
  },
]
