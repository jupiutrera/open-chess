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

/**
 * Tal–Smyslov, Candidates 1959 (Bled): five attacking rules from one game — don't trade
 * for free, develop everything first, counterattack instead of retreating, bring the
 * queen to the attack, invade with threats. Game score from the public PGN record;
 * every scripted ply verified at Stockfish depth 22 (played moves kept — the closest,
 * Bd2, is within 36cp of the engine best at depth 26). Teaching text is original.
 */
export const TAL_SMYSLOV_1959: Lesson[] = [
  {
    id: 'masterclass-tal-11',
    category: 'tactics',
    title: l('Tal\'s School: never trade for free', 'La escuela de Tal: nunca cambies gratis'),
    intro: l('Tal–Smyslov, Candidates 1959. Rule 1 of 5: a trade is never free — every capture develops somebody.', 'Tal–Smyslov, Candidatos 1959. Regla 1 de 5: ningún cambio es gratis — cada captura desarrolla a alguien.'),
    steps: [
      pattern(
        'r1bq1rk1/pp1nbppp/2p2n2/6B1/3QN3/5N2/PPP2PPP/2KR1B1R w - - 5 10',
        l('Don\'t trade for free: a trade can develop your opponent. Keep tension, invade.', 'No cambies gratis: un cambio puede desarrollar a tu rival. Mantén la tensión, invade.'),
        arrows('key', 'e4d6'),
        [marks('weak', 'f7')[0], marks('key', 'd6')[0]],
      ),
      moment(
        'r1bq1rk1/pp1nbppp/2p2n2/6B1/3QN3/5N2/PPP2PPP/2KR1B1R w - - 5 10',
        ['e8', 'g8'],
        'Nd6 Qa5 Bc4 b5',
        l('Your move. Refuse the free trade — invade instead.', 'Tu turno. Rechaza el cambio gratis: invade.'),
        l('Nd6! refuses the trade and invades: f7 and b7 are both hit. Bc4 develops the bishop with a threat on f7 — the tension is yours, and Black is still untangling.', '¡Cd6! rechaza el cambio e invade: ataca f7 y b7. Ac4 desarrolla el alfil con amenaza sobre f7: la tensión es tuya y las negras aún se desenredan.'),
        arrows('key', 'e4d6'),
        [marks('weak', 'f7')[0]],
      ),
      {
        kind: 'walk',
        fen: 'r1b2rk1/p2nbppp/q1pN1n2/1p6/2BQ4/5N2/PPPB1PPP/2KR3R w - - 2 13',
        text: l('Watch the rest: Bd2 chased the queen — now invade and offer the bishop.', 'Mira el resto: Ad2 persiguió a la dama; ahora invade y ofrece el alfil.'),
        line: 'Nf5 Bd8 Qh4 bxc4 Qg5 Nh5',
        side: 'w',
        mode: 'watch',
        notes: { 0: l('Nf5! Counterattack instead of retreating: the e7-bishop is hit and Black must answer.', '¡Cf5! Contraataque en vez de retroceder: el alfil de e7 queda tocado y las negras deben responder.'), 2: l('Qh4! The queen joins the attack; the bishop on c4 is offered.', '¡Dh4! La dama entra en el ataque; el alfil de c4 queda ofrecido.'), 4: l('Qg5! Still attacking — the knight on h5 is next.', '¡Dg5! Sigue atacando: el caballo de h5 es el siguiente.') },
        theirNotes: { 1: l('Bd8 retreats the bishop — overworked, and the queen arrives next.', 'Ad8 retrocede el alfil — sobrecargado, y la dama llega a continuación.'), 3: l('bxc4 grabs the bishop — but every white piece now bears down.', 'bxc4 toma el alfil — pero ahora todas tus piezas presionan.'), 5: l('Nh5 guards g7 and blocks the queen — the knight is the toll.', 'Ch5 guarda g7 y bloquea a la dama: el caballo es el peaje.') },
      },
    ],
  },
  {
    id: 'masterclass-tal-12',
    category: 'tactics',
    title: l('Tal\'s School: develop everything first', 'La escuela de Tal: desarrolla todo primero'),
    intro: l('Tal–Smyslov, Candidates 1959. Rule 2 of 5: finish developing first — undeveloped pieces never fight.', 'Tal–Smyslov, Candidatos 1959. Regla 2 de 5: termina de desarrollar primero — las piezas dormidas no luchan.'),
    steps: [
      pattern(
        'r1bqkb1r/pp1n1ppp/2p2n2/8/3QN3/5N2/PPP2PPP/R1B1KB1R w KQkq - 1 8',
        l('Develop every piece before you attack — sleepers lose tempi.', 'Desarrolla todas tus piezas antes de atacar: las dormidas pierden tiempos.'),
        arrows('key', 'c1g5'),
        [marks('weak', 'f6')[0], marks('key', 'g5')[0]],
      ),
      {
        kind: 'puzzle',
        fen: 'r1bqkb1r/pp1n1ppp/2p2n2/8/3QN3/5N2/PPP2PPP/R1B1KB1R w KQkq - 1 8',
        before: ['g8', 'f6'],
        text: l('Your move. Develop with a threat — finish developing first.', 'Tu turno. Desarrolla con amenaza: termina de desarrollar primero.'),
        moves: uci('r1bqkb1r/pp1n1ppp/2p2n2/8/3QN3/5N2/PPP2PPP/R1B1KB1R w KQkq - 1 8', 'Bg5 Be7 O-O-O'),
        also: ['e4d6'],
        why: l('Bg5! develops the bishop, pinning the knight to the queen. After Be7, O-O-O finishes the job — every white piece is out; Black\'s bishop and rook still sleep.', '¡Ag5! desarrolla el alfil y clava el caballo contra la dama. Tras Ae7, O-O-O termina el trabajo: todas tus piezas están fuera; el alfil y la torre negros siguen dormidos.'),
        arrows: arrows('key', 'c1g5'),
        marks: [marks('weak', 'f6')[0]],
      },
      {
        kind: 'walk',
        fen: 'r1bqk2r/pp1nbppp/2p2n2/6B1/3QN3/5N2/PPP2PPP/2KR1B1R b kq - 4 9',
        text: l('Watch the rest: castled and developed — now invade while Black untangles.', 'Mira el resto: enrocado y desarrollado; ahora invade mientras las negras se desenredan.'),
        line: 'O-O Nd6 Qa5 Bc4 b5',
        side: 'w',
        mode: 'watch',
        notes: { 1: l('Nd6! The invasion begins: f7 and b7 are both hit while Black\'s pieces sleep.', '¡Cd6! Empieza la invasión: f7 y b7 quedan tocados mientras las piezas negras duermen.'), 3: l('Bc4! The last bishop develops with a threat on f7.', '¡Ac4! El último alfil se desarrolla con amenaza sobre f7.') },
        theirNotes: { 0: l('Black castles — the queenside pieces still sleep.', 'Las negras enrocan; las piezas de la dama siguen dormidas.'), 2: l('Qa5 threatens the a2-pawn — but White\'s army is already out.', 'Da5 amenaza el peón de a2, pero tu ejército ya está fuera.'), 4: l('b5 attacks the bishop — too late to wake the army.', 'b5 ataca al alfil: demasiado tarde para despertar al ejército.') },
      },
    ],
  },
  {
    id: 'masterclass-tal-13',
    category: 'tactics',
    title: l('Tal\'s School: counterattack, don\'t retreat', 'La escuela de Tal: contraataca, no retrocedas'),
    intro: l('Tal–Smyslov, Candidates 1959. Rule 3 of 5: when your piece is attacked, counterattack — don\'t just retreat.', 'Tal–Smyslov, Candidatos 1959. Regla 3 de 5: si atacan tu pieza, contraataca — no retrocedas sin más.'),
    steps: [
      pattern(
        'r1b2rk1/p2nbppp/q1pN1n2/1p6/2BQ4/5N2/PPPB1PPP/2KR3R w - - 2 13',
        l('Counterattack beats passive retreat: answer a threat with a threat.', 'Contraatacar gana al retroceso pasivo: responde a una amenaza con otra.'),
        arrows('key', 'd6f5'),
        [marks('weak', 'e7')[0], marks('key', 'f5')[0]],
      ),
      moment(
        'r1b2rk1/p2nbppp/q1pN1n2/1p6/2BQ4/5N2/PPPB1PPP/2KR3R w - - 2 13',
        ['d8', 'a6'],
        'Nf5 Bd8 Qh4 bxc4',
        l('Your move. Answer the attack with a counter-threat.', 'Tu turno. Responde al ataque con una contraamenaza.'),
        l('Nf5! Instead of retreating the bishop again, Tal counterattacks: the e7-bishop is hit and the knight eyes h6. Bd8 must retreat — Qh4 invades next.', '¡Cf5! En vez de retroceder el alfil otra vez, Tal contraataca: el alfil de e7 queda tocado y el caballo apunta a h6. Ad8 debe retroceder: Dh4 invade a continuación.'),
        arrows('key', 'd6f5'),
        [marks('weak', 'e7')[0]],
      ),
      {
        kind: 'walk',
        fen: 'r1bb1rk1/p2n1ppp/q1p2n2/5N2/2p4Q/5N2/PPPB1PPP/2KR3R w - - 0 15',
        text: l('Watch the rest: the queen stays in the attack and collects the knight.', 'Mira el resto: la dama se queda en el ataque y recoge el caballo.'),
        line: 'Qg5 Nh5 Nh6+ Kh8 Qxh5 Qxa2',
        side: 'w',
        mode: 'watch',
        notes: { 0: l('Qg5! The queen stays in the attack — the knight on h5 is the target.', '¡Dg5! La dama se queda en el ataque: el caballo de h5 es el objetivo.'), 2: l('Nh6+! Check first — the king moves, the threats remain.', '¡Ch6+! Primero jaque: el rey se mueve, las amenazas permanecen.'), 4: l('Qxh5! The queen collects the knight — deep in Black\'s camp.', '¡Dxh5! La dama recoge el caballo, muy adentro del campo negro.') },
        theirNotes: { 1: l('Nh5 blocks and guards g7 — a desperate toll.', 'Ch5 bloquea y guarda g7: un peaje desesperado.'), 3: l('Kh8 flees the knight check — into the corner.', 'Rh8 huye del jaque de caballo — hacia la esquina.'), 5: l('Qxa2 grabs the pawn with counter-threats — White must answer.', 'Dxa2 toma el peón con contraamenazas: debes responder.') },
      },
    ],
  },
  {
    id: 'masterclass-tal-14',
    category: 'tactics',
    title: l('Tal\'s School: bring the queen to the attack', 'La escuela de Tal: lleva la dama al ataque'),
    intro: l('Tal–Smyslov, Candidates 1959. Rule 4 of 5: bring the queen to the king — she covers the flights.', 'Tal–Smyslov, Candidatos 1959. Regla 4 de 5: lleva la dama junto al rey — ella cubre las casillas de huida.'),
    steps: [
      pattern(
        'r1bb1rk1/p2n1ppp/q1p2n2/1p3N2/2BQ4/5N2/PPPB1PPP/2KR3R w - - 4 14',
        l('Bring the queen to the attack — she covers the flights.', 'Lleva la dama al ataque: ella cubre las casillas de huida.'),
        arrows('key', 'd4h4'),
        [marks('weak', 'h7')[0], marks('key', 'h4')[0]],
      ),
      moment(
        'r1bb1rk1/p2n1ppp/q1p2n2/1p3N2/2BQ4/5N2/PPPB1PPP/2KR3R w - - 4 14',
        ['e7', 'd8'],
        'Qh4 bxc4 Qg5 Nh5 Nh6+',
        l('Your move. The queen belongs in the attack.', 'Tu turno. La dama pertenece al ataque.'),
        l('Qh4! Tal brings the queen next to the king and offers the bishop — he admitted he improvised it. bxc4 wins a piece, but Qg5 and Nh6+ keep the threats coming.', '¡Dh4! Tal lleva la dama junto al rey y ofrece el alfil — admitió que lo improvisó. bxc4 gana una pieza, pero Dg5 y Ch6+ mantienen las amenazas.'),
        arrows('key', 'd4h4'),
        [marks('weak', 'h7')[0]],
      ),
      {
        kind: 'walk',
        fen: 'r1bb1rk1/p2n1ppp/q1p4N/6Qn/2p5/5N2/PPPB1PPP/2KR3R b - - 3 16',
        text: l('Watch the rest: grab the knight, cover the pawn, hit the king.', 'Mira el resto: toma el caballo, cubre el peón y golpea al rey.'),
        line: 'Kh8 Qxh5 Qxa2 Bc3',
        side: 'w',
        mode: 'watch',
        notes: { 1: l('Qxh5! The queen collects the knight — deep in Black\'s camp.', '¡Dxh5! La dama recoge el caballo, muy adentro del campo negro.'), 3: l('Bc3! Covers b2 against the queen — and stares down the diagonal at the king.', '¡Ac3! Cubre b2 contra la dama y mira al rey por la diagonal larga.') },
        theirNotes: { 0: l('Kh8 steps out of the knight\'s check.', 'Rh8 sale del jaque de caballo.'), 2: l('Qxa2 grabs the pawn with counter-threats — White must answer.', 'Dxa2 toma el peón con contraamenazas: debes responder.') },
      },
    ],
  },
  {
    id: 'masterclass-tal-15',
    category: 'tactics',
    title: l('Tal\'s School: invade with threats', 'La escuela de Tal: invade con amenazas'),
    intro: l('Tal–Smyslov, Candidates 1959. Rule 5 of 5: invade with threats — checks and captures force the king out.', 'Tal–Smyslov, Candidatos 1959. Regla 5 de 5: invade con amenazas — jaques y capturas expulsan al rey.'),
    steps: [
      pattern(
        'r1bb1r1k/p4ppp/2p2n1N/7Q/2p5/2B2N2/qPP2PPP/2KR3R w - - 2 19',
        l('Invade with threats: checks and captures force the king out.', 'Invade con amenazas: jaques y capturas expulsan al rey.'),
        arrows('key', 'h5f7'),
        [marks('weak', 'f7')[0], marks('key', 'h6')[0]],
      ),
      moment(
        'r1bb1r1k/p4ppp/2p2n1N/7Q/2p5/2B2N2/qPP2PPP/2KR3R w - - 2 19',
        ['h5', 'f6'],
        'Qxf7 Qa1+ Kd2 Rxf7 Nxf7+ Kg8 Rxa1',
        l('Your move. Pieces hang everywhere — count checks first.', 'Tu turno. Hay piezas colgadas por todas partes: cuenta los jaques primero.'),
        l('Nf6 attacked the queen, but Bc7 was the one defence that holds. Qxf7! — Qa1+ only delays the end: Rxa1 leaves White up the exchange, and the threats never stop.', 'Cf6 atacaba a la dama, pero Ac7 era la única defensa que aguantaba. ¡Dxf7! — Da1+ solo retrasa el final: Txa1 deja a las blancas con la calidad de más, y las amenazas no cesan.'),
        arrows('key', 'h5f7'),
        [marks('weak', 'f7')[0], marks('key', 'h6')[0]],
      ),
      {
        kind: 'walk',
        fen: 'r1bb2k1/p4Npp/2p2n2/8/2p5/2B2N2/1PPK1PPP/R6R b - - 0 22',
        text: l('Watch the rest: keep invading — even the king joins the attack.', 'Mira el resto: sigue invadiendo — hasta el rey entra en el ataque.'),
        line: 'Kxf7 Ne5+ Ke6 Nxc6 Ne4+ Ke3 Bb6+ Bd4',
        side: 'w',
        mode: 'watch',
        notes: { 1: l('Ne5+! Even now, Tal invades with check and wins the c6-pawn.', '¡Ce5+! Aun así, Tal invade con jaque y gana el peón de c6.'), 3: l('Nxc6 grabs the pawn and hits the bishop on d8.', 'Cxc6 toma el peón y golpea al alfil de d8.'), 5: l('Ke3! The king himself attacks the knight — and d8 still hangs.', '¡Re3! El propio rey ataca al caballo — y d8 sigue colgando.'), 7: l('Bd4! Covers the counterplay and threatens Bxb6 — Black resigns.', '¡Ad4! Cubre el contrajuego y amenaza Axb6: las negras se rinden.') },
        theirNotes: { 0: l('Kxf7 recaptures the knight — Black is already down the exchange.', 'Rxf7 recaptura el caballo: las negras ya pierden la calidad.'), 2: l('Ke6 steps into the open; Kg8 loses the same way.', 'Re6 sale al descubierto; Rg8 pierde igual.'), 4: l('Ne4+ is Black\'s counter-check — it only delays.', 'Ce4+ es el contrajaque negro: solo retrasa.'), 6: l('Bb6+ one last check — it rescues nothing.', 'Ab6+ es el último jaque: no rescata nada.') },
      },
    ],
  },
]
