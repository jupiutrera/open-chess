import type { Arrow, L10n, Lesson, LessonStep, Mark } from '../lessonData'
import { arrows, l, marks, uci } from '../systems/build'

/**
 * Masterclass: Tal's School — learn principles from the great attackers' real games.
 * Pilot: Tal vs Botvinnik, World Championship match 1961 (game score from the public
 * PGN record; the knight sacrifice Nxe5! and its forcing continuation are engine-verified
 * at depth 22+: +899 for White despite being down material). All teaching text is original.
 *
 * Format v2 (see docs/LESSON-FORMAT.md): one principle, three steps — Principle, Try, Land —
 * then immediate similar-position drills. No lead-in walk, no recap quiz.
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

const ROOT = '1kr1b3/1p3p1p/2P1p2p/1P1pb3/3N2r1/5N2/2R2PPP/R5K1 w - - 0 28'

export const TAL_SCHOOL: Lesson[] = [
  {
    id: 'tal-school-sacrifice',
    category: 'tactics',
    title: l('Tal’s School: the knight sacrifice', 'La escuela de Tal: el sacrificio de caballo'),
    intro: l(
      'Tal’s rule: a king with no escape squares is worth more than a piece. Watch the cage, then spring it.',
      'La regla de Tal: un rey sin casillas de escape vale más que una pieza. Mira la jaula y ábrela.',
    ),
    steps: [
      pattern(
        ROOT,
        l(
          'The black king is caged by its own pawn and rook. Count its escape squares: almost none.',
          'El rey negro está encerrado por su propio peón y su torre. Cuenta sus casillas de escape: casi ninguna.',
        ),
        arrows('key', 'c6d7'),
        [marks('weak', 'b8 b7')[0], marks('key', 'd7')[0]],
      ),
      moment(
        ROOT,
        ['g7', 'e5'],
        'Nxe5 Rxd4 Nd7+ Bxd7 cxd7',
        l('Your move. Sacrifice the knight — open the cage.', 'Tu turno. Sacrifica el caballo: abre la jaula.'),
        l(
          'Nxe5 drags the rook off. Nd7+ drags the bishop. cxd7 — and the pawn runs to queen while the king stays caged.',
          'Cxe5 arrastra a la torre. Cd7+ arrastra al alfil. cxd7: el peón corre a dama mientras el rey sigue encerrado.',
        ),
        arrows('key', 'f3e5 e5d7 c6d7'),
        [marks('weak', 'b8')[0], marks('key', 'd7')[0]],
      ),
      {
        kind: 'walk',
        fen: "1kr5/1p1P1p1p/4p2p/1P1p4/3r4/8/2R2PPP/R5K1 b - - 0 30",
        text: l("Watch the rest: the desperate rook checks fail, and White converts the endgame.", "Mira el resto: los jaques desesperados de torre fallan y las blancas convierten el final."),
        line: "Rd1+ Rxd1 Rd8 b6 Rxd7 Ra1",
        side: 'w',
        mode: 'watch',
        notes: { 1: l("Rook takes the checking rook — the passed pawn did the real work.", "La torre toma a la torre de jaque: el peón pasado hizo el trabajo real."), 3: l("b6! The d-pawn falls whatever White does — the rook on d8 takes it next move — so White starts a second race on the queenside.", "¡b6! El peón de d cae haga lo que haga: la torre en d8 lo toma a la siguiente. Las blancas abren una segunda carrera en el ala de dama."), 5: l("Ra1! The checking rook is gone and Black's last rook is dragged to d7 — White wins the endgame.", "¡Ta1! La torre de jaque ya no está y la última torre negra queda arrastrada a d7: las blancas ganan el final.") },
        theirNotes: { 0: l("Black checks with the rook — a desperado throw.", "Las negras dan jaque con la torre: una jugada desesperada."), 2: l("Rook d8 covers the pawn's square.", "La torre en d8 cubre la casilla del peón."), 4: l("Rook takes the pawn — but it is dragged to d7, away from the queenside pawns, and White stays winning.", "La torre toma el peón, pero queda arrastrada a d7, lejos de los peones del ala de dama: las blancas siguen ganando.") },
      },
    ],
  },
]
