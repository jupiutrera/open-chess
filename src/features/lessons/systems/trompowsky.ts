import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Chess.com and Hindsight Trompowsky guides for the main structures;
// Kryakvin/Hodgson-style Trompowsky coverage for the f3 centre, doubled-pawn plans and b2 tactics.
// All teaching text is original.

export const TROMPOWSKY_INFO: SystemInfo = {
  id: 'trompowsky',
  side: 'w',
  family: 'white-d4',
  name: { en: 'Trompowsky Attack', es: 'Ataque Trompowsky' },
  tagline: { en: 'Question f6, damage the structure, then build with f3 and e4', es: 'Interroga f6, daña la estructura y construye con f3 y e4' },
}

const DAMAGE = after('d4 Nf6 Bg5 d5 Bxf6 gxf6 e3')
const DAMAGE_LAST = lastMoveOf('d4 Nf6 Bg5 d5 Bxf6 gxf6 e3')
const C4_STRIKE = after('d4 Nf6 Bg5 d5 Bxf6 gxf6 e3 Bf5')
const C4_STRIKE_LAST = lastMoveOf('d4 Nf6 Bg5 d5 Bxf6 gxf6 e3 Bf5')
const E6_PIN = after('d4 Nf6 Bg5 e6')
const E6_PIN_LAST = lastMoveOf('d4 Nf6 Bg5 e6')
const PIN_GREED = after('d4 Nf6 Bg5 e6 e4 Nxe4')
const PIN_GREED_LAST = lastMoveOf('d4 Nf6 Bg5 e6 e4 Nxe4')
const POISONED_B2 = after('d4 Nf6 Bg5 c5 d5 Qb6 Nc3 Qxb2')
const POISONED_B2_LAST = lastMoveOf('d4 Nf6 Bg5 c5 d5 Qb6 Nc3 Qxb2')
const NXC3_GREED = after('d4 Nf6 Bg5 Ne4 Bf4 c5 Nc3 Nxc3 bxc3')
const NXC3_GREED_LAST = lastMoveOf('d4 Nf6 Bg5 Ne4 Bf4 c5 Nc3 Nxc3 bxc3')
const QUEEN_GREED = after('d4 Nf6 Bg5 Ne4 Bf4 c5 Nc3 Nxc3 bxc3 Qa5 e3 Qxc3+')
const QUEEN_GREED_LAST = lastMoveOf('d4 Nf6 Bg5 Ne4 Bf4 c5 Nc3 Nxc3 bxc3 Qa5 e3 Qxc3+')
const E5_BLUNDER = after('d4 Nf6 Bg5 Ne4 Bf4 d5 f3 Nf6 e3 e5')
const E5_BLUNDER_LAST = lastMoveOf('d4 Nf6 Bg5 Ne4 Bf4 d5 f3 Nf6 e3 e5')
const CASTLE_INTO_IT = after('d4 Nf6 Bg5 d5 Bxf6 gxf6 e3 e6 c4 Bb4+ Nc3 O-O')
const CASTLE_INTO_IT_LAST = lastMoveOf('d4 Nf6 Bg5 d5 Bxf6 gxf6 e3 e6 c4 Bb4+ Nc3 O-O')

const START = after('')
const START_LAST = lastMoveOf('')
const T_MAIN = 'd4 Nf6 Bg5 Ne4 Bf4 d5 f3 Nf6 e3'
const T_MAIN_NOTES = {
  0: l('Claim central space first. d4 also clears c1, so the dark-squared bishop can ask its question immediately.', 'Ocupa primero el centro. d4 también despeja c1, así que el alfil de casillas negras puede hacer su pregunta de inmediato.'),
  2: l('Attack the knight before developing normally — Black must answer at once.', 'Ataca el caballo antes de desarrollar normalmente: las negras deben responder ya.'),
  4: l('Slide to f4, not back home: active bishop watches e5, may return to g5.', 'Retira a f4, no a casa: alfil activo vigila e5 y puede volver a g5.'),
  6: l('Kick with f3: win back the stolen tempo and prepare e4.', 'Expulsa con f3: recupera el tiempo robado y prepara e4.'),
  8: l('e3 plus f3 supports d4 and aims at e4 — a real plan now.', 'e3 más f3 apoya d4 y apunta a e4: ya es un plan real.'),
}
const T_MAIN_THEIR_NOTES = {
  1: l('Black develops toward the centre and prevents e4, but puts the knight exactly where your bishop can question it.', 'Las negras desarrollan hacia el centro e impiden e4, pero colocan el caballo justo donde tu alfil puede interrogarlo.'),
  3: l('Black attacks your bishop and occupies e4. The cost is moving the same knight twice before development is complete.', 'Las negras atacan tu alfil y ocupan e4. El coste es mover dos veces el mismo caballo antes de completar el desarrollo.'),
  5: l('Black claims d5 and gives the knight a retreat square, but fixes a central target for your e4 break.', 'Las negras toman d5 y dan al caballo una retirada, pero fijan un objetivo central para tu ruptura e4.'),
  7: l('The knight retreats to f6. Black has a solid centre, but you have gained time to prepare e4.', 'El caballo retrocede a f6. Las negras tienen un centro sólido, pero tú ganaste tiempo para preparar e4.'),
}
const T_D5 = 'd4 Nf6 Bg5 d5 Bxf6 gxf6 e3'
const T_D5_NOTES = {
  0: l('Start with d4. The Trompowsky still begins by claiming the centre.', 'Empieza con d4. El Trompowsky sigue empezando por ocupar el centro.'),
  2: l('Bg5 puts the question before Black is ready for it. …d5 ignores the attack, so now the exchange is real.', 'Ag5 plantea la pregunta antes de que las negras estén listas. …d5 ignora el ataque, así que ahora el cambio es real.'),
  4: l('Take on f6: doubled f-pawns stay weak, king cover suffers.', 'Toma en f6: los peones f doblados quedan débiles y sufre la cobertura.'),
  6: l('Stay solid with e3; damage stays, then c4 hits fixed d5.', 'Mantén solidez con e3; el daño queda y c4 golpea el d5 fijo.'),
}
const T_D5_THEIR_NOTES = {
  1: l('Black develops and stops e4, but accepts that the knight can become a structural target.', 'Las negras desarrollan e impiden e4, pero aceptan que el caballo pueda convertirse en objetivo estructural.'),
  3: l('Black ignores your threat for centre and bishop pair.', 'Las negras ignoran tu amenaza por el centro y la pareja de alfiles.'),
  5: l('Recapture toward centre: …gxf6 controls e5, but f-file weakens.', 'Recaptura al centro: …gxf6 controla e5, pero debilita la columna f.'),
}
const T_G6 = 'd4 Nf6 Bg5 g6 Bxf6 exf6 e3'
const T_G6_NOTES = {
  0: l('The same central claim. Do not change the first move just because Black may fianchetto.', 'La misma toma del centro. No cambies la primera jugada solo porque las negras puedan fianchettar.'),
  2: l('Bg5 is still the point. Black’s …g6 says the structure is less important than completing the fianchetto.', 'Ag5 sigue siendo la clave. El …g6 negro dice que la estructura importa menos que completar el fianchetto.'),
  4: l('Take immediately. Because the e-pawn must recapture, Black gets doubled f-pawns before the fianchetto bishop even reaches g7.', 'Toma de inmediato. Como el peón e debe recapturar, las negras quedan con peones f doblados antes incluso de que el alfil llegue a g7.'),
  6: l('Consolidate with e3. Against the damaged structure you want a stable centre, quick development and later c4 pressure.', 'Consolida con e3. Contra la estructura dañada quieres un centro estable, desarrollo rápido y presión posterior con c4.'),
}
const T_G6_THEIR_NOTES = {
  1: l('Black develops the knight and keeps the position flexible, but does not yet reveal how the centre will be built.', 'Las negras desarrollan el caballo y mantienen flexible la posición, pero aún no revelan cómo construirán el centro.'),
  3: l('…g6 prepares fianchetto but abandons the f6 knight.', '…g6 prepara el fianchetto pero abandona el caballo de f6.'),
  5: l('The e-pawn recaptures because the bishop cannot. Black keeps central influence, but the doubled f-pawns are fixed before development begins.', 'El peón e recaptura porque el alfil no puede. Las negras conservan influencia central, pero los peones f doblados quedan fijados antes del desarrollo.'),
}

const TROMPOWSKY_SETUP: Lesson = {
  id: 'trompowsky-setup',
  category: 'systems',
  system: 'trompowsky',
  level: 1,
  side: 'w',
  title: l('Build the Trompowsky from move one', 'Construye el Trompowsky desde la primera jugada'),
  intro: l(
    'Do not memorise a bishop move — learn the question it asks. Play the main …Ne4 line by hand, then repeat the structural branches after …d5 and …g6.',
    'No memorices una jugada de alfil: aprende la pregunta que hace. Juega la línea principal de …Ce4 con tus manos y repite las ramas estructurales tras …d5 y …g6.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(T_MAIN),
          before: lastMoveOf(T_MAIN),
      text: l(
        'Trompowsky bargain: …Ne4 chase, f3 kick, e4 break prepared.',
        'El trueque Trompowsky: persecución …Ce4, expulsión f3, ruptura e4 preparada.',
      ),
      arrows: [...arrows('route', 'c1g5 g5f4'), ...arrows('plan', 'e3e4')],
      marks: [marks('key', 'e4')[0], marks('key', 'd4')[0]],
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'guided', line: T_MAIN, notes: T_MAIN_NOTES, theirNotes: T_MAIN_THEIR_NOTES, text: l('Play the main …Ne4 line — follow the arrows and the reasons.', 'Juega la línea principal de …Ce4: sigue las flechas y las razones.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: T_MAIN, notes: T_MAIN_NOTES, theirNotes: T_MAIN_THEIR_NOTES, text: l('Now from memory. Same question, same tempo fight, no arrows.', 'Ahora de memoria. La misma pregunta, la misma lucha de tiempos, sin flechas.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'guided', line: T_D5, notes: T_D5_NOTES, theirNotes: T_D5_THEIR_NOTES, text: l('Black ignores you with …d5. Follow the arrows and inflict the structural damage.', 'Las negras te ignoran con …d5. Sigue las flechas e inflige el daño estructural.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: T_D5, notes: T_D5_NOTES, theirNotes: T_D5_THEIR_NOTES, text: l('The …d5 structural branch from memory.', 'La rama estructural de …d5 de memoria.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'guided', line: T_G6, notes: T_G6_NOTES, theirNotes: T_G6_THEIR_NOTES, text: l('Black prepares a fianchetto with …g6. Follow the arrows: take before the structure escapes.', 'Las negras preparan el fianchetto con …g6. Sigue las flechas: toma antes de que escape la estructura.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: T_G6, notes: T_G6_NOTES, theirNotes: T_G6_THEIR_NOTES, text: l('The …g6 structural branch from memory.', 'La rama estructural de …g6 de memoria.') },
    {
      kind: 'concept',
      fen: DAMAGE,
          before: DAMAGE_LAST,
      text: l(
        'Three prices: tempo after …Ne4, damage after …d5/…g6.',
        'Tres precios: tiempo tras …Ce4, daño tras …d5/…g6.',
      ),
      marks: [marks('weak', 'f6')[0], marks('key', 'd4')[0], marks('key', 'e4')[0]],
      arrows: arrows('plan', 'c2c4 e3e4'),
    },
  ],
}

export const TROMPOWSKY: Lesson[] = [
  TROMPOWSKY_SETUP,
  {
    id: 'trompowsky-1',
    category: 'systems',
    system: 'trompowsky',
    level: 2,
    side: 'w',
    title: l('Trompowsky plans: centre and structure', 'Planes del Trompowsky: centro y estructura'),
    intro: l(
      'The opening question is only the start. Learn when to build f3–e4, how c4 attacks damaged pawn structures, why the pin after …e6 matters, and why b2 is the price of the bishop sortie.',
      'La pregunta inicial solo es el comienzo. Aprende cuándo construir f3–e4, cómo c4 ataca las estructuras dañadas, por qué importa la clavada tras …e6 y por qué b2 es el precio de la salida del alfil.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after(T_MAIN),
          before: lastMoveOf(T_MAIN),
        text: l(
          'The small pawn moves prepare the break: support it, do not rush it.',
          'Los pequeños avances preparan la ruptura: apóyala, no la apresures.',
        ),
        arrows: [...arrows('plan', 'e3e4'), ...arrows('key', 'f3e4')],
        marks: [marks('key', 'e4')[0], marks('key', 'd4')[0]],
      },
      {
        kind: 'puzzle',
        fen: C4_STRIKE,
          before: C4_STRIKE_LAST,
        text: l('Strike the fixed centre — question it while the bishops are uncoordinated.', 'Golpea el centro fijo: cuestionarlo mientras los alfiles están descoordinados.'),
        moves: uci(C4_STRIKE, 'c4'),
        why: l(
          'c4! is the point of the f6 exchange: question d5 while Black’s bishops are uncoordinated. Structural damage only matters if you attack it.',
          '¡c4! es la clave del cambio en f6: interroga d5 mientras los alfiles negros no se coordinan. El daño estructural solo importa si lo atacas.',
        ),
        arrows: arrows('key', 'c2c4 c4d5'),
        marks: [marks('key', 'd5')[0], marks('weak', 'f6')[0]],
      },
      {
        kind: 'puzzle',
        fen: E6_PIN,
          before: E6_PIN_LAST,
        text: l('Pinned knight — take the centre while the pin lasts.', 'Caballo clavado: toma el centro mientras dura la clavada.'),
        moves: uci(E6_PIN, 'e4'),
        why: l(
          'e4! exploits the pin immediately. The knight attacks the pawn in theory, but capturing it drags Black into the queen-for-piece trap you will see in the tactics level.',
          '¡e4! aprovecha la clavada de inmediato. El caballo ataca el peón en teoría, pero capturarlo arrastra a las negras a la trampa de dama por piezas que verás en el nivel táctico.',
        ),
        arrows: [...arrows('key', 'e2e4'), ...arrows('threat', 'g5f6')],
        marks: marks('key', 'e4'),
      },
      {
        kind: 'concept',
        fen: 'rnb1kb1r/pppp1pp1/4pq1p/8/3PP3/8/PPP2PPP/RN1QKBNR w KQkq - 0 5',
        text: l(
          'e4 with pin secured: centre taken safely.',
          'e4 con la clavada asegurada: centro tomado con seguridad.',
        ),
        arrows: [...arrows('key', 'e2e4'), ...arrows('threat', 'g5f6')],
        marks: marks('key', 'e4'),
      },
    ],
  },
  {
    id: 'trompowsky-2',
    category: 'systems',
    system: 'trompowsky',
    level: 3,
    side: 'w',
    title: l('Trompowsky traps: greed and loose kings', 'Trampas del Trompowsky: codicia y reyes sueltos'),
    intro: l(
      'Trompowsky tactics appear when Black grabs material too early, opens the centre before developing, or castles behind damaged pawns. Learn the triggers and the exact punishments.',
      'Las tácticas del Trompowsky aparecen cuando las negras toman material demasiado pronto, abren el centro sin desarrollar o enrocan tras peones dañados. Aprende los detonantes y los castigos exactos.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: NXC3_GREED,
          before: NXC3_GREED_LAST,
        text: l(
          '…Nxc3 doubles you — but bxc3 opens the b-file and centres.',
          '…Cxc3 te dobla, pero bxc3 abre la columna b y centra.',
        ),
        arrows: [...arrows('key', 'b2c3'), ...arrows('plan', 'e2e4 a1b1')],
        marks: [marks('key', 'c3')[0], marks('key', 'd4')[0]],
      },
      {
        kind: 'puzzle',
        fen: QUEEN_GREED,
          before: QUEEN_GREED_LAST,
        text: l('Step out of check — ignore the bait queen and develop at leisure.', 'Sal del jaque: ignora a la dama cebo y desarróllate con calma.'),
        moves: uci(QUEEN_GREED, 'Ke2'),
        why: l(
          'Ke2! leaves the diagonal and lets the queen sit on c3. Ignore the bait: develop, castle, and hunt the offside queen at leisure.',
          '¡Re2! sale de la diagonal y deja a la dama en c3. Ignora el cebo: desarrolla, enroca y caza a la dama fuera de juego con calma.',
        ),
        arrows: arrows('key', 'e1e2'),
        marks: marks('weak', 'c3'),
      },
      {
        kind: 'puzzle',
        fen: E5_BLUNDER,
          before: E5_BLUNDER_LAST,
        text: l('Collect the central pawn — nothing recaptures there.', 'Cobra el peón central: nada recaptura allí.'),
        moves: uci(E5_BLUNDER, 'Bxe5'),
        why: l(
          'Bxe5! wins the pawn: nothing recaptures on e5. That is why Bf4 was active — the exact diagonal punishing careless breaks.',
          '¡Axe5! gana el peón: nada recaptura en e5. Por eso Af4 era activo: la diagonal exacta que castiga rupturas descuidadas.',
        ),
        arrows: arrows('key', 'f4e5'),
        marks: marks('weak', 'e5'),
      },
      {
        kind: 'puzzle',
        fen: CASTLE_INTO_IT,
          before: CASTLE_INTO_IT_LAST,
        text: l('Attack the cracked shelter at once.', 'Ataca enseguida el refugio agrietado.'),
        moves: uci(CASTLE_INTO_IT, 'Qh5 dxc4 Bxc4'),
        why: l(
          'Qh5! immediately attacks the fragile kingside. If Black uses …dxc4 to seek counterplay, Bxc4 recaptures with tempo on f7 and completes the attacking setup.',
          '¡Dh5! ataca de inmediato el frágil flanco de rey. Si las negras buscan contrajuego con …dxc4, Axc4 recaptura con tiempo contra f7 y completa la estructura de ataque.',
        ),
        arrows: [...arrows('key', 'd1h5 f1c4'), ...arrows('threat', 'h5f7 c4f7')],
        marks: [marks('weak', 'f7')[0], marks('weak', 'f6')[0]],
      },
      {
        kind: 'puzzle',
        fen: PIN_GREED,
          before: PIN_GREED_LAST,
        text: l('Strip the queen — exploit the pin and leave the king unsheltered.', 'Despoja a la dama: explota la clavada y deja al rey sin refugio.'),
        moves: uci(PIN_GREED, 'Bxd8 Kxd8 Nd2'),
        why: l(
          'Bxd8! exploits the pin. After …Kxd8 the king loses shelter, Nd2 hits the stranded knight. A pawn grab becomes a king-safety disaster.',
          '¡Axd8! aprovecha la clavada. Tras …Rxd8 el rey pierde cobertura y Cd2 golpea al caballo varado. Una captura de peón se vuelve desastre de seguridad.',
        ),
        arrows: [...arrows('key', 'g5d8 b1d2'), ...arrows('threat', 'd2e4')],
        marks: [marks('weak', 'd8')[0], marks('weak', 'e4')[0]],
      },
      {
        kind: 'puzzle',
        fen: POISONED_B2,
          before: POISONED_B2_LAST,
        text: l('Retreat with tempo — develop while hitting the queen.', 'Retrocede con tempo: desarróllate golpeando a la dama.'),
        moves: uci(POISONED_B2, 'Bd2 Qb6 f4'),
        why: l(
          'Bd2! develops while hitting the queen; after she retreats, f4 supports the centre toward e4. Down a pawn, ahead in time and space.',
          '¡Ad2! desarrolla golpeando a la dama; cuando retrocede, f4 apoya el centro hacia e4. Un peón abajo, arriba en tiempo y espacio.',
        ),
        arrows: [...arrows('key', 'g5d2 f2f4'), ...arrows('plan', 'e2e4')],
        marks: [marks('key', 'd5')[0], marks('key', 'f4')[0]],
      },
      {
        kind: 'concept',
        fen: 'rnbqkb1r/pp2pppp/3p1n2/2pP4/4PP2/2N5/P1PB2PP/R2QKBNR w KQkq - 0 8',
        text: l(
          'Broad centre bought: queen raid paid in tempi.',
          'Centro amplio comprado: la incursión costó tiempos.',
        ),
        arrows: [...arrows('key', 'g5d2 f2f4'), ...arrows('plan', 'e2e4')],
        marks: [marks('key', 'd5')[0], marks('key', 'f4')[0]],
      },
    ],
  },
]
