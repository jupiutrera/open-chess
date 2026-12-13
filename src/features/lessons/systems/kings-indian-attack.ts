import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Fischer-Myagmarsuren, Sousse 1967; standard French KIA move orders;
// ChessDoctrine's KIA trap and move-order survey. All teaching text is original.

export const KINGS_INDIAN_ATTACK_INFO: SystemInfo = {
  id: 'kings-indian-attack',
  side: 'w',
  family: 'white-e4',
  name: { en: 'King\'s Indian Attack', es: 'Ataque Indio de Rey' },
  tagline: { en: 'Build the shell, choose e5 or d4, attack the king', es: 'Construye la coraza, elige e5 o d4 y ataca al rey' },
}

const KIA_MAIN = 'e4 e6 d3 d5 Nd2 Nf6 Ngf3 g6 g3 Bg7 Bg2 O-O O-O'
const KIA_C5 = `${KIA_MAIN} c5 c3 Nc6 e5`
const KIA_DXE4_BRANCH = 'e4 e6 d3 d5 Nd2 dxe4 dxe4'
const KIA_DXE4 = `${KIA_DXE4_BRANCH} Nf6 Ngf3 Be7 g3 O-O Bg2 c5 O-O Nc6 c3`
const KIA_PIRC = 'e4 g6 d4 Bg7 Nc3 d6 Nf3 Nf6 g3 O-O Bg2 c5 O-O Nc6 d5'
const KIA_BRANCH_DXE4 = `${KIA_MAIN} dxe4 dxe4 c5 e5`
const KIA_ATTACK_PREFIX = `${KIA_C5} Nd7 Re1 b5 Nf1 b4`
const KIA_NH4F5_SETUP = 'e4 c6 d3 d5 Nd2 Nf6 Ngf3 Bg4 g3 Nbd7 Bg2 e5 O-O Bd6 h3 Bh5 Qe1 O-O'
const KIA_FORK = 'e4 c6 d3 d5 Nd2 Nf6 Ngf3 Bf5 g3 e6 Bg2 Bd6 O-O O-O Re1 dxe4 dxe4 Bg6'
const KIA_GREED = 'e4 e6 d3 d5 Nd2 b6 Ngf3 Bb7 g3 Nf6 Bg2 Be7 O-O dxe4 dxe4 Nxe4'
const KIA_FISCHER_BUILD = 'e4 e6 d3 d5 Nd2 Nf6 g3 c5 Bg2 Nc6 Ngf3 Be7 O-O O-O e5 Nd7 Re1 b5 Nf1 b4 h4 a5 Bf4 a4 a3 bxa3 bxa3 Na5 Ne3 Ba6 Bh3 d4 Nf1 Nb6 Ng5 Nd5 Bd2 Bxg5 Bxg5 Qd7 Qh5 Rfc8 Nd2 Nc3 Bf6 Qe8 Ne4 g6 Qg5 Nxe4 Rxe4 c4 h5'
const KIA_FISCHER = `${KIA_FISCHER_BUILD} cxd3 Rh4 Ra7 Bg2 dxc2 Qh6 Qf8`

const START = after('')
const START_LAST = lastMoveOf('')
const C5_STRIKE = after(KIA_C5)
const C5_STRIKE_LAST = lastMoveOf(KIA_C5)
const ATTACK_PUZZLE = after(KIA_ATTACK_PREFIX)
const ATTACK_PUZZLE_LAST = lastMoveOf(KIA_ATTACK_PREFIX)
const NH4F5_SETUP = after(KIA_NH4F5_SETUP)
const NH4F5_SETUP_LAST = lastMoveOf(KIA_NH4F5_SETUP)
const FORK_TRAP = after(KIA_FORK)
const FORK_TRAP_LAST = lastMoveOf(KIA_FORK)
const GREED_TRAP = after(KIA_GREED)
const GREED_TRAP_LAST = lastMoveOf(KIA_GREED)
const FISCHER_MATE = after(KIA_FISCHER)
const FISCHER_MATE_LAST = lastMoveOf(KIA_FISCHER)

const KIA_MAIN_NOTES = {
  0: l('e4 claims the centre, but the KIA invites Black to build a target first.', 'e4 ocupa el centro, pero el KIA invita a las negras a construir primero un objetivo.'),
  2: l('d3 supports e4 without blocking pieces; e5 and d4 both stay possible.', 'd3 apoya e4 sin bloquear piezas; e5 y d4 siguen siendo posibles.'),
  4: l('Nd2 protects e4 and keeps the f1–h2–g4 attacking route alive.', 'Cd2 protege e4 y mantiene viva la ruta de ataque f1-h2-g4.'),
  6: l('Ngf3 develops, reinforcing e5 and d4 before committing the centre.', 'Cgf3 desarrolla y refuerza e5 y d4 antes de comprometer el centro.'),
  8: l('g3 starts the shell; the bishop will guard the king from g2.', 'g3 inicia la coraza; el alfil guardará al rey desde g2.'),
  10: l('Bg2 completes the fianchetto: defender first, central spy second.', 'Ag2 completa el fianchetto: defensor primero, espía central después.'),
  12: l('Castle before striking: the KIA attack starts with a safe king.', 'Enroca antes de romper: el ataque KIA empieza con el rey seguro.'),
}
const KIA_MAIN_THEIR_NOTES = {
  1: l('Black prepares …d5 against your centre but accepts a passive light bishop.', 'Las negras preparan …d5 contra tu centro, pero aceptan un alfil claro pasivo.'),
  3: l('Black attacks e4 — exactly the fixed target your flexible setup wanted.', 'Las negras atacan e4: justo el objetivo fijo que tu estructura flexible quería.'),
  5: l('Black renews pressure on e4; the knight becomes a tempo target after e5.', 'Las negras renuevan la presión sobre e4; el caballo será objetivo de tiempo tras e5.'),
  7: l('Black fianchettoes kingside, staying compact but spending another pawn move.', 'Las negras fianchetan el flanco de rey: compactas, pero gastan otra jugada de peón.'),
  9: l('Black’s bishop watches the centre on the long diagonal, like yours on g2.', 'El alfil negro vigila el centro por la gran diagonal, como el tuyo en g2.'),
  11: l('Black castles before counterplay. Now: how will they strike your centre?', 'Las negras enrocan antes del contrajuego. Ahora: ¿cómo golpearán tu centro?'),
}
const KIA_C5_NOTES = {
  ...KIA_MAIN_NOTES,
  14: l('c3 keeps tension and prepares d4. Do not release the centre yet.', 'c3 mantiene la tensión y prepara d4. No sueltes el centro todavía.'),
  16: l('e5! gains space with tempo on Nf6 and freezes the kingside target.', '¡e5! gana espacio con tiempo sobre Cf6 y congela el objetivo de rey.'),
}
const KIA_C5_THEIR_NOTES = {
  ...KIA_MAIN_THEIR_NOTES,
  13: l('Black counterpunches with …c5; passive defence hands over the initiative.', 'Las negras contraatacan con …c5; defenderse pasivo entrega la iniciativa.'),
  15: l('Black commits the knight to c6 early — that gives e5 its tempo.', 'Las negras comprometen pronto el caballo en c6: eso da tiempo a e5.'),
}
const KIA_DXE4_NOTES = {
  0: l('e4 claims the centre first.', 'e4 ocupa primero el centro.'),
  2: l('d3 supports e4 without closing the position.', 'd3 apoya e4 sin cerrar la posición.'),
  4: l('Nd2 protects e4 and blocks queen trades after an exchange.', 'Cd2 protege e4 y bloquea el cambio de damas tras un cambio.'),
  6: l('dxe4 recaptures centrally. Black released tension — keep developing.', 'dxe4 recaptura al centro. Las negras soltaron tensión: sigue desarrollando.'),
  8: l('Ngf3 develops and re-protects the central pawn; the shell survives.', 'Cgf3 desarrolla y vuelve a proteger el peón central; la coraza sobrevive.'),
  10: l('g3 keeps the same plan: flexibility, not one fixed structure.', 'g3 mantiene el plan: flexibilidad, no una estructura fija.'),
  12: l('Bg2 completes the fianchetto and watches the central dark squares.', 'Ag2 completa el fianchetto y vigila las casillas negras centrales.'),
  14: l('Castle first; with the centre simplified, safety and activity matter most.', 'Enroca primero; simplificado el centro, importan seguridad y actividad.'),
  16: l('c3 keeps knights out of d4/b4, preserving e5 or Re1 plans.', 'c3 mantiene los caballos fuera de d4/b4 y conserva planes de e5 o Te1.'),
}
const KIA_DXE4_THEIR_NOTES = {
  1: l('Black prepares the French centre challenge with …e6.', 'Las negras preparan el desafío francés con …e6.'),
  3: l('Black claims d5 and attacks e4, inviting a fixed centre.', 'Las negras toman d5 y atacan e4, invitando a un centro fijo.'),
  5: l('Black exchanges on e4 to kill the e5 clamp; recapture calmly.', 'Las negras cambian en e4 para matar la pinza e5; recaptura con calma.'),
  7: l('Black attacks e4 again but has surrendered central space.', 'Las negras atacan e4 otra vez, pero han cedido espacio central.'),
  9: l('Black develops quietly, accepting a less active centre.', 'Las negras desarrollan en silencio, aceptando un centro menos activo.'),
  11: l('Black castles before queenside counterplay; you lead in development.', 'Las negras enrocan antes del contrajuego; vas por delante en desarrollo.'),
  13: l('Black strikes queenside with …c5, controlling d4: answer c3.', 'Las negras golpean con …c5 controlando d4: responde c3.'),
  15: l('Black develops centrally. Stay patient: Re1, Qe2, then break.', 'Las negras desarrollan al centro. Paciencia: Te1, De2 y luego rompe.'),
}
const KIA_PIRC_NOTES = {
  0: l('e4 claims the centre first.', 'e4 ocupa primero el centro.'),
  2: l('d4 grabs the centre against …g6; Nc3 will defend it.', 'd4 toma el centro contra …g6; Cc3 lo defenderá.'),
  4: l('Nc3 defends d4 and keeps the knight flexible for e2 or kingside.', 'Cc3 defiende d4 y mantiene el caballo flexible para e2 o el flanco de rey.'),
  6: l('Nf3 reinforces the centre; …d6 guards e5, so strike with d5.', 'Cf3 refuerza el centro; …d6 guarda e5, así que rompe con d5.'),
  8: l('g3 mirrors Black’s shell: build pieces, don’t react to shadows.', 'g3 refleja la coraza negra: construye piezas, sin reaccionar a sombras.'),
  10: l('Bg2: the long-diagonal staring match is normal here.', 'Ag2: el duelo en la gran diagonal es normal aquí.'),
  12: l('Castle before touching the centre — the Pirc order changes nothing.', 'Enroca antes de tocar el centro: el orden Pirc no cambia nada.'),
  14: l('d5! strikes before coordination: after …cxd5 your pieces own the lines.', '¡d5! golpea antes de la coordinación: tras …cxd5 tus piezas dominan las líneas.'),
}
const KIA_PIRC_THEIR_NOTES = {
  1: l('Black picks the Pirc shell, conceding centre for counterplay.', 'Las negras eligen la coraza Pirc, cediendo el centro por contrajuego.'),
  3: l('Black fianchettoes quickly and eyes your centre.', 'Las negras fianchetan rápido y miran tu centro.'),
  5: l('Black supports …e5 and controls e5, blunting your favourite advance.', 'Las negras apoyan …e5 y controlan e5, frenando tu avance favorito.'),
  7: l('Black develops and blocks immediate expansion; keep building the shell.', 'Las negras desarrollan y bloquean la expansión inmediata; sigue la coraza.'),
  9: l('Black castles before choosing a break. Castle too.', 'Las negras enrocan antes de elegir ruptura. Enroca tú también.'),
  11: l('Black hits the centre from the flank; finish castling calmly.', 'Las negras golpean el centro desde el flanco; termina el enroque con calma.'),
  13: l('Black pressures d4 more. Answer: d5 before the pressure tells.', 'Las negras presionan más d4. Responde: d5 antes de que la presión pese.'),
}
const KIA_BRANCH_DXE4_NOTES = {
  ...KIA_MAIN_NOTES,
  14: l('dxe4 recaptures toward the centre; the finished shell survives intact.', 'dxe4 recaptura al centro; la coraza terminada sobrevive intacta.'),
  16: l('e5 punches now: tempo on Nf6, and the kingside target is fixed.', 'e5 golpea ahora: tiempo sobre Cf6 y objetivo de rey fijado.'),
}
const KIA_BRANCH_DXE4_THEIR_NOTES = {
  ...KIA_MAIN_THEIR_NOTES,
  13: l('Black waited for your shell, then released with …dxe4. Recapture calmly.', 'Las negras esperaron tu coraza y soltaron con …dxe4. Recaptura con calma.'),
  15: l('Black strikes with …c5, but e5 punishes the release with tempo.', 'Las negras golpean con …c5, pero e5 castiga la cesión con tiempo.'),
}

const KINGS_INDIAN_ATTACK_SETUP: Lesson = {
  id: 'kings-indian-attack-setup',
  category: 'systems',
  system: 'kings-indian-attack',
  level: 1,
  side: 'w',
  title: l('Build the King\'s Indian Attack', 'Construye el Ataque Indio de Rey'),
  intro: l(
    'Do not memorise one tunnel of moves. Build the flexible KIA shell by hand, then repeat it when Black strikes with ...c5, exchanges on e4, or chooses a Pirc move order.',
    'No memorices un solo túnel de jugadas. Construye la coraza flexible del Ataque Indio con tus manos y repítela cuando las negras golpeen con ...c5, cambien en e4 o elijan un orden Pirc.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(KIA_MAIN),
      before: lastMoveOf(KIA_MAIN),
      text: l('KIA shell: d3–e4 chain, knights d2/f3, bishop g2, king castled.', 'Coraza KIA: cadena d3-e4, caballos d2/f3, alfil g2, rey enrocado.'),
      arrows: [...arrows('plan', 'e4e5 d3d4'), ...arrows('route', 'd2f1 f3h4')],
      marks: [marks('key', 'e5')[0], marks('key', 'd4')[0], marks('key', 'g2')[0]],
    },
    { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'guided', line: KIA_MAIN, notes: KIA_MAIN_NOTES, theirNotes: KIA_MAIN_THEIR_NOTES, text: l('Play the French KIA shell, guided move by move.', 'Juega la coraza KIA francesa, guiado jugada a jugada.') },
    { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'recall', line: KIA_MAIN, notes: KIA_MAIN_NOTES, theirNotes: KIA_MAIN_THEIR_NOTES, text: l('Now rebuild the shell from memory.', 'Ahora reconstruye la coraza de memoria.') },
    { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'guided', line: KIA_C5, notes: KIA_C5_NOTES, theirNotes: KIA_C5_THEIR_NOTES, text: l('Black counterpunches …c5: shell, c3, then the e5 wedge.', 'Las negras contraatacan …c5: coraza, c3 y luego la cuña e5.') },
    { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'recall', line: KIA_C5, notes: KIA_C5_NOTES, theirNotes: KIA_C5_THEIR_NOTES, text: l('The …c5 branch, from memory.', 'La rama …c5, de memoria.') },
    { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'recall', line: KIA_DXE4, notes: KIA_DXE4_NOTES, theirNotes: KIA_DXE4_THEIR_NOTES, text: l('…dxe4 release: recapture, keep the shell, stay flexible.', 'Cesión …dxe4: recaptura, conserva la coraza, mantén flexibilidad.') },
    { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'recall', line: KIA_PIRC, notes: KIA_PIRC_NOTES, theirNotes: KIA_PIRC_THEIR_NOTES, text: l('Pirc order: d4 grab, shell, then the d5 break — from memory.', 'Orden Pirc: toma d4, coraza y luego ruptura d5, de memoria.') },
    {
      kind: 'concept',
      fen: after(KIA_MAIN),
      before: lastMoveOf(KIA_MAIN),
      text: l('Same shell, three Black plans: e5 wedge or c3–d4 break.', 'Misma coraza, tres planes negros: cuña e5 o ruptura c3-d4.'),
      arrows: arrows('plan', 'e4e5 c2c3 d3d4'),
      marks: [marks('key', 'd3')[0], marks('key', 'e4')[0], marks('key', 'g2')[0]],
    },
  ],
}

export const KINGS_INDIAN_ATTACK: Lesson[] = [
  KINGS_INDIAN_ATTACK_SETUP,
  {
    id: 'kings-indian-attack-1',
    category: 'systems',
    system: 'kings-indian-attack',
    level: 2,
    side: 'w',
    title: l('Choose the KIA strike', 'Elige la ruptura del Ataque Indio'),
    intro: l(
      'The shell is only the beginning. Learn when to close with e5, when to hit with d4, and how the knights and h-pawn build the kingside attack behind the wedge.',
      'La coraza solo es el principio. Aprende cuándo cerrar con e5, cuándo golpear con d4 y cómo los caballos y el peón h construyen el ataque detrás de la cuña.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: C5_STRIKE,
        before: C5_STRIKE_LAST,
        text: l('Wedge on e5 fixes the centre. Now attack the king, not pawns.', 'La cuña e5 fija el centro. Ahora ataca al rey, no los peones.'),
        arrows: [...arrows('threat', 'e5f6'), ...arrows('plan', 'h2h4 h4h5')],
        marks: [marks('key', 'e5')[0], marks('weak', 'f6')[0]],
      },
      {
        kind: 'puzzle',
        fen: ATTACK_PUZZLE,
        before: ATTACK_PUZZLE_LAST,
        text: l('Start the kingside machine — aim at the king, not the pawns.', 'Pon en marcha la máquina de rey: apunta al rey, no a los peones.'),
        moves: uci(ATTACK_PUZZLE, 'Bf4 a5 h4 a4'),
        why: l('Bf4! aims at the king; after …a5, h4 hooks the castled king. Your attack lands first — ignore the queenside race.', '¡Af4! apunta al rey; tras …a5, h4 se engancha al rey enrocado. Tu ataque llega primero: ignora la carrera de dama.'),
        arrows: [...arrows('plan', 'h4h5'), ...arrows('route', 'c1f4')],
        marks: [marks('weak', 'g6')[0], marks('key', 'f4')[0]],
      },
      {
        kind: 'puzzle',
        fen: NH4F5_SETUP,
        before: NH4F5_SETUP_LAST,
        text: l('Send the knight round the long way — beside the king, every sacrifice becomes calculable.', 'Envía al caballo por el camino largo: junto al rey, todo sacrificio se vuelve calculable.'),
        moves: uci(NH4F5_SETUP, 'Nh4 Re8 Nf5'),
        why: l('Nh4–Nf5 plants a knight beside the king, eyeing g7 and h6. Every sacrifice near the king must now be calculated.', 'Ch4-Cf5 planta un caballo junto al rey, apuntando a g7 y h6. Cada sacrificio junto al rey debe calcularse ahora.'),
        arrows: [...arrows('route', 'f3h4 h4f5'), ...arrows('threat', 'f5g7 f5h6')],
        marks: marks('key', 'f5'),
      },
      {
        kind: 'concept',
        fen: 'r2qrbk1/pp1n1ppp/2p2n2/3ppN1b/4P3/P2P2PP/1PPN1PB1/R1B1QRK1 w - - 1 13',
        before: ['b4', 'f8'],
        text: l('Knight on f5, bishop driven off: the wedge owns the kingside.', 'Caballo en f5, alfil expulsado: la cuña manda en el flanco de rey.'),
        arrows: arrows('threat', 'f5g7 f5h6'),
        marks: [marks('key', 'f5')[0], marks('weak', 'g6')[0]],
      },
    ],
  },
  {
    id: 'kings-indian-attack-2',
    category: 'systems',
    system: 'kings-indian-attack',
    level: 3,
    side: 'w',
    title: l('KIA traps: the wedge bites back', 'Trampas del Ataque Indio: la cuña contraataca'),
    intro: l(
      'The KIA punishes players who grab central pawns or sleep through the wedge. Learn the e5 fork, the poisoned e4 pawn, and the attacking finish Fischer made famous.',
      'El Ataque Indio castiga a quienes toman peones centrales o ignoran la cuña. Aprende la horquilla de e5, el peón envenenado de e4 y el final de ataque que Fischer hizo famoso.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: FORK_TRAP,
        before: FORK_TRAP_LAST,
        text: l('Sleepy centre, sharp wedge: one pawn thrust forks bishop and knight at once.', 'Centro dormido, cuña afilada: un avance de peón hace horquilla a alfil y caballo a la vez.'),
        arrows: [...arrows('key', 'e4e5'), ...arrows('threat', 'e5d6 e5f6')],
        marks: [marks('weak', 'd6')[0], marks('weak', 'f6')[0]],
      },
      {
        kind: 'puzzle',
        fen: FORK_TRAP,
        before: FORK_TRAP_LAST,
        text: l('Fork the sleeping pieces with the wedge thrust.', 'Haz horquilla a las piezas dormidas con el avance de cuña.'),
        moves: uci(FORK_TRAP, 'e5'),
        why: l('e5! attacks d6 and f6 together. Black saves one piece only — the quiet shell suddenly wins material.', '¡e5! ataca d6 y f6 a la vez. Las negras salvan una sola pieza: la coraza tranquila gana material de pronto.'),
        arrows: [...arrows('key', 'e4e5'), ...arrows('threat', 'e5d6 e5f6')],
        marks: marks('key', 'e5'),
      },
      {
        kind: 'puzzle',
        fen: GREED_TRAP,
        before: GREED_TRAP_LAST,
        text: l('Black grabbed in the centre — refute the greed before retreating.', 'Negras robó en el centro: refuta la codicia antes de retirarte.'),
        moves: uci(GREED_TRAP, 'Ne5 Nd6 Bxb7 Nxb7 Qf3 Nd6 Qxa8'),
        why: l('Ne5! creates threats before retreat. Bishops trade on b7, Qf3 hits f7 and the loose knight; the a8 rook falls. Poisoned pawn!', '¡Ce5! crea amenazas antes de la retirada. Los alfiles cambian en b7, Df3 golpea f7 y el caballo suelto; cae la torre a8. ¡Peón envenenado!'),
        arrows: [...arrows('key', 'f3e5'), ...arrows('threat', 'f3f7 f3b7 f3a8')],
        marks: [marks('weak', 'f7')[0], marks('weak', 'a8')[0]],
      },
      {
        kind: 'puzzle',
        fen: FISCHER_MATE,
        before: FISCHER_MATE_LAST,
        text: l('Finish like Fischer — drag the king out and mate on the file.', 'Termina como Fischer: arrastra al rey fuera y da mate en la columna.'),
        moves: uci(FISCHER_MATE, 'Qxh7+ Kxh7 hxg6+ Kg8 Rh8#'),
        why: l('Qxh7+! drags the king out. hxg6+ opens the h-file, Rh8# mates — every KIA piece already aimed at the king.', '¡Dxh7+! arrastra al rey fuera. hxg6+ abre la columna h y Th8# da mate: cada pieza KIA ya apuntaba al rey.'),
        arrows: [...arrows('key', 'h6h7'), ...arrows('threat', 'h5g6 h4h8')],
        marks: marks('weak', 'h7 g8'),
      },
      {
        kind: 'concept',
        fen: '2r2qkR/r4p2/b3pBP1/n3P3/p2p4/P5P1/2p2PB1/R5K1 b - - 2 33',
        before: ['h4', 'h8'],
        text: l('Rh8#: the wedge attack ends in mate.', 'Th8#: el ataque de la cuña termina en mate.'),
        marks: [marks('key', 'h8')[0], marks('weak', 'g8')[0]],
      },
    ],
  },
  {
    id: 'kings-indian-attack-branches',
    category: 'systems',
    system: 'kings-indian-attack',
    level: 4,
    side: 'w',
    title: l('One shell, three branches', 'Una coraza, tres ramas'),
    intro: l(
      'You already know the shell. Now learn to read Black\'s last move: the ...c5 strike, the late ...dxe4 release after the shell, and the Pirc move order that arrives at the same setup by another road.',
      'Ya conoces la coraza. Ahora aprende a leer la última jugada negra: el golpe ...c5, la cesión tardía ...dxe4 tras la coraza y el orden Pirc que llega a la misma estructura por otro camino.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after(KIA_MAIN),
        before: lastMoveOf(KIA_MAIN),
        text: l('One shell, three answers: read Black’s centre, then strike.', 'Una coraza, tres respuestas: lee el centro negro y golpea.'),
        arrows: [...arrows('plan', 'e4e5 c2c3 d3d4'), ...arrows('route', 'd2f1 f3h4')],
        marks: [marks('key', 'e5')[0], marks('key', 'd4')[0], marks('key', 'g2')[0]],
      },
      { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'guided', line: KIA_C5, notes: KIA_C5_NOTES, theirNotes: KIA_C5_THEIR_NOTES, text: l('…c5 branch, guided: shell, c3, wedge e5.', 'Rama …c5 guiada: coraza, c3, cuña e5.') },
      { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'recall', line: KIA_C5, notes: KIA_C5_NOTES, theirNotes: KIA_C5_THEIR_NOTES, text: l('…c5 branch, from memory.', 'Rama …c5, de memoria.') },
      { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'guided', line: KIA_BRANCH_DXE4, notes: KIA_BRANCH_DXE4_NOTES, theirNotes: KIA_BRANCH_DXE4_THEIR_NOTES, text: l('Late …dxe4, guided: recapture, then strike e5.', '…dxe4 tardía guiada: recaptura y luego golpea e5.') },
      { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'recall', line: KIA_BRANCH_DXE4, notes: KIA_BRANCH_DXE4_NOTES, theirNotes: KIA_BRANCH_DXE4_THEIR_NOTES, text: l('Late …dxe4 branch, from memory.', 'Rama …dxe4 tardía, de memoria.') },
      { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'guided', line: KIA_PIRC, notes: KIA_PIRC_NOTES, theirNotes: KIA_PIRC_THEIR_NOTES, text: l('Pirc order, guided: d4 grab, shell, d5 break.', 'Orden Pirc guiado: toma d4, coraza, ruptura d5.') },
      { kind: 'walk', fen: START, before: START_LAST, side: 'w', mode: 'recall', line: KIA_PIRC, notes: KIA_PIRC_NOTES, theirNotes: KIA_PIRC_THEIR_NOTES, text: l('Pirc order, from memory: d4, shell, d5.', 'Orden Pirc de memoria: d4, coraza, d5.') },
      {
        kind: 'concept',
        fen: after(KIA_BRANCH_DXE4),
        before: lastMoveOf(KIA_BRANCH_DXE4),
        text: l('Shell finished, branch read: e5 wedge locks the kingside.', 'Coraza terminada, rama leída: la cuña e5 cierra el flanco de rey.'),
        arrows: arrows('threat', 'e5f6'),
        marks: [marks('key', 'e5')[0], marks('weak', 'f6')[0]],
      },
    ],
  },
]
