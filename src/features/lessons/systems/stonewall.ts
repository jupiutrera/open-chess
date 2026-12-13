import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess “How to Play the Stonewall”, Rozman “How to Win at Chess”
// (pawn structures, outposts, good and bad bishops). All teaching text is original.

const SW_WALL = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3')
const SW_WALL_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3')
const SW_BASE = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7')
const SW_BASE_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7')
const SW_C5 = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5')
const SW_C5_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5')
const SW_NE4 = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 Ne4')
const SW_NE4_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 Ne4')
const SW_R3 = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Ne8 Rf3 f6 Rh3')
const SW_R3_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Ne8 Rf3 f6 Rh3')
const SW_ROOK_MATE = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Ne8 Rf3 f6 Rh3 fxe5')
const SW_ROOK_MATE_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Ne8 Rf3 f6 Rh3 fxe5')
const SW_E4 = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Nxe5 fxe5 Nd7 Kh1 g6')
const SW_E4_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Nxe5 fxe5 Nd7 Kh1 g6')
const SW_GREEK_START = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Nxe5 fxe5 Nd7 Nf3 f6 Ng5 cxd4')
const SW_GREEK_START_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Nxe5 fxe5 Nd7 Nf3 f6 Ng5 cxd4')
const SW_GREEK_CONTINUE = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Nxe5 fxe5 Nd7 Nf3 f6 Ng5 cxd4 Bxh7+ Kh8')
const SW_GREEK_CONTINUE_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Nxe5 fxe5 Nd7 Nf3 f6 Ng5 cxd4 Bxh7+ Kh8')
const SW_NG6 = after('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Ne8 Qh5 g6 Qh6 f6')
const SW_NG6_LAST = lastMoveOf('d4 d5 e3 Nf6 Bd3 e6 Nd2 Be7 f4 O-O Ngf3 c5 c3 Nc6 O-O Qc7 Ne5 Ne8 Qh5 g6 Qh6 f6')

const HOME = after('')
const HOME_LAST = lastMoveOf('')
const SW_SETUP_LINE = 'd4 d5 e3 Nf6 Bd3 e6 f4 c5 c3 Nc6 Nf3 Be7 O-O O-O Nbd2 Qc7'
const SW_TARGET = after(SW_SETUP_LINE)
const SW_TARGET_LAST = lastMoveOf(SW_SETUP_LINE)
const SW_KID_LINE = 'd4 Nf6 e3 g6 Bd3 Bg7 c3 O-O Nd2 d6 e4 Nbd7'
const SW_CLASSICAL_LINE = 'd4 d5 e3 Nf6 Bd3 e6 f4 Be7 Nf3 O-O O-O c5 c3 Nc6 Nbd2 Qc7'
const SW_BD6_LINE = 'd4 d5 e3 Nf6 Bd3 e6 f4 Bd6 Nf3 O-O O-O c5 c3 Nc6 Nbd2 Qc7'
const SW_B6_LINE = 'd4 d5 e3 Nf6 Bd3 e6 f4 c5 c3 b6 Nf3 Bb7 O-O Be7 Nbd2 O-O'
const SW_NG6_WALK = SW_SETUP_LINE + ' Ne5 Ne8 Qh5 g6 Qh6 f6'
const SW_LIFT_ATTACK = after(SW_SETUP_LINE + ' Ne5 Ne8 Rf3 f6')
const SW_LIFT_ATTACK_LAST = lastMoveOf(SW_SETUP_LINE + ' Ne5 Ne8 Rf3 f6')
const SW_NG6_BREAK = after(SW_NG6_WALK + ' Nxg6 Rf7 Rf3 Bd8')
const SW_NG6_BREAK_LAST = lastMoveOf(SW_NG6_WALK + ' Nxg6 Rf7 Rf3 Bd8')

const SW_MAIN_NOTES = {
  0: l('d4 takes the centre — the wall needs a central brick first.', 'd4 toma el centro: el muro necesita primero un ladrillo central.'),
  2: l('e3 reinforces d4 and opens the bishop aiming at Black’s king.', 'e3 refuerza d4 y abre el alfil que apunta al rey negro.'),
  4: l('Bd3 comes before the wall: the bishop already stares at h7.', 'Ad3 va antes del muro: el alfil ya mira a h7.'),
  6: l('f4 is the wall: it controls e5, your knight’s dream square.', 'f4 es el muro: controla e5, la casilla soñada de tu caballo.'),
  8: l('c3 keeps d4 standing when Black attacks it with …c5.', 'c3 mantiene d4 en pie cuando las negras lo atacan con …c5.'),
  10: l('Nf3 develops behind the wall and adds another guard to e5.', 'Cf3 se desarrolla tras el muro y añade otra defensa a e5.'),
  12: l('Castle before attacking: the rook may lift along rank three later.', 'Enroca antes de atacar: la torre podrá subir por la tercera fila.'),
  14: l('Nbd2, because c3 belongs to the pawn; from d2 it guards e4.', 'Cbd2, porque c3 es del peón; desde d2 protege e4.'),
}
const SW_DELAYED_NOTES = {
  0: SW_MAIN_NOTES[0],
  2: SW_MAIN_NOTES[2],
  4: SW_MAIN_NOTES[4],
  6: SW_MAIN_NOTES[6],
  8: l('Not automatic c3: d4 is safe, so Nf3 develops first.', 'No el c3 automático: d4 está seguro, así que Cf3 desarrolla primero.'),
  10: l('Castle now; save c3 for the moment …c5 actually attacks d4.', 'Enroca ahora; guarda c3 para cuando …c5 ataque de verdad d4.'),
  12: SW_MAIN_NOTES[8],
  14: SW_MAIN_NOTES[14],
}
const SW_KID_NOTES = {
  0: SW_MAIN_NOTES[0],
  2: SW_MAIN_NOTES[2],
  4: SW_MAIN_NOTES[4],
  6: l('No f4 here: without …d5, c3 supports d4 and prepares e4.', 'Aquí no f4: sin …d5, c3 apoya d4 y prepara e4.'),
  8: l('Nd2 still comes, keeping e4 and c4 covered.', 'Cd2 sigue llegando, cubriendo e4 y c4.'),
  10: l('Forget f4 without …d5: e4 is the correct space grab.', 'Olvida f4 sin …d5: e4 es la conquista correcta de espacio.'),
}
const SW_MAIN_THEIRS = {
  1: l('Black claims the centre early; e3 quietly reinforces your brick.', 'Las negras toman pronto el centro; e3 refuerza en silencio tu ladrillo.'),
  3: l('Black fights for e4 but does not challenge d4 yet.', 'Las negras luchan por e4 pero aún no desafían d4.'),
  5: l('Black frees the f8 bishop; the c8 bishop locks in. Play f4.', 'Las negras liberan el alfil f8; el de c8 queda encerrado. Juega f4.'),
  7: l('Black attacks d4 before the wall finishes; c3 keeps bricks locked.', 'Las negras atacan d4 antes de cerrar el muro; c3 mantiene los ladrillos unidos.'),
  9: l('Black eyes e5 and presses d4 again; Nf3 defends and develops.', 'Las negras miran e5 y presionan d4 otra vez; Cf3 defiende y desarrolla.'),
  11: l('Black develops passively before counterplay; castle with wall intact.', 'Las negras se desarrollan pasivas; enroca con el muro intacto.'),
  13: l('Black castles before counterattacking; Nbd2 covers e4.', 'Las negras enrocan antes de contraatacar; Cbd2 cubre e4.'),
  15: l('Black watches f4 from c7, queen committed early; Ne5 next.', 'Las negras vigilan f4 desde c7, dama comprometida pronto; Ce5 sigue.'),
}
const SW_KID_THEIRS = {
  1: l('Black delays …d5 and concedes central space; e3 builds yours.', 'Las negras retrasan …d5 y ceden centro; e3 construye el tuyo.'),
  3: l('Black fianchettoes instead of …d5; Bd3 still develops with intent.', 'Las negras fianchetan en vez de …d5; Ad3 se desarrolla con intención.'),
  5: l('Black presses from the long diagonal but delays confrontation; c3 follows.', 'Las negras presionan por la gran diagonal pero retrasan el choque; sigue c3.'),
  7: l('Black castles before committing; Nd2 protects every central option.', 'Las negras enrocan sin comprometerse; Cd2 protege todo el centro.'),
  9: l('Black supports …e5 staying cramped; e4 takes the free space.', 'Las negras apoyan …e5 y siguen estrechas; e4 toma el espacio libre.'),
  11: l('Black finishes development, still passive; your centre already dictates.', 'Las negras terminan de desarrollarse, pasivas; tu centro ya manda.'),
}
const SW_CLASSICAL_THEIRS = {
  1: SW_MAIN_THEIRS[1],
  3: SW_MAIN_THEIRS[3],
  5: SW_MAIN_THEIRS[5],
  7: l('Black keeps …c5 in reserve, gifting a tempo; Nf3 continues normally.', 'Las negras guardan …c5 y regalan un tiempo; Cf3 continúa normal.'),
  9: l('Black castles before tension; the king is safe but fixed. Castle too.', 'Las negras enrocan antes de la tensión; rey seguro pero fijo. Enroca tú.'),
  11: l('Black attacks d4 late; delayed tension costs time. Answer c3.', 'Las negras atacan d4 tarde; la tensión retrasada cuesta tiempo. Responde c3.'),
  13: l('Black reinforces the attack, kingside passive; Nbd2 finishes the setup.', 'Las negras refuerzan el ataque, rey pasivo; Cbd2 termina la estructura.'),
  15: SW_MAIN_THEIRS[15],
}
const SW_BD6_THEIRS = {
  ...SW_CLASSICAL_THEIRS,
  7: l('Black picks the active bishop on d6; keep developing with Nf3.', 'Las negras eligen el activo Ad6; sigue desarrollando con Cf3.'),
}
const SW_B6_THEIRS = {
  1: SW_MAIN_THEIRS[1],
  3: SW_MAIN_THEIRS[3],
  5: SW_MAIN_THEIRS[5],
  7: SW_MAIN_THEIRS[7],
  9: l('Black prepares …Bb7 against e4, slowly; Nf3 develops calmly.', 'Las negras preparan …Ab7 contra e4, despacio; Cf3 desarrolla con calma.'),
  11: l('Black points at e4 and the centre, slowly; castle untouched.', 'Las negras apuntan a e4 y al centro, despacio; enroca sin tocar nada.'),
  13: l('Black finishes the defensive bishop, centre still tense; Nbd2 coordinates.', 'Las negras terminan el alfil defensivo, centro tenso; Cbd2 coordina.'),
  15: l('Black castles late; your finished wall is ready for Ne5.', 'Las negras enrocan tarde; tu muro terminado está listo para Ce5.'),
}

const STONEWALL_SETUP: Lesson = {
  id: 'stonewall-setup',
  category: 'systems',
  system: 'stonewall',
  level: 1,
  side: 'w',
  title: l('Build the Stonewall from move one', 'Construye el Stonewall desde la primera jugada'),
  intro: l(
    'The wall only becomes yours when your hands can build it. Play it from move one: first guided, then from memory, then against the defensive move orders that change the timing.',
    'El muro solo es tuyo cuando tus manos saben construirlo. Juégalo desde la primera jugada: primero guiado, luego de memoria y después contra los órdenes defensivos que cambian el ritmo.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: SW_TARGET,
      before: SW_TARGET_LAST,
      text: l('The wall: c3–d4–e3–f4 pawns, knights d2/f3, bishop d3 aiming h7.', 'El muro: peones c3-d4-e3-f4, caballos d2/f3, alfil d3 apuntando a h7.'),
      arrows: arrows('threat', 'f3e5'),
      marks: marks('key', 'c3 d4 e3 f4 e5'),
    },
    { kind: 'walk', fen: HOME, before: HOME_LAST, side: 'w', mode: 'guided', line: SW_SETUP_LINE, notes: SW_MAIN_NOTES, theirNotes: SW_MAIN_THEIRS, text: l('Build the whole wall from move one, guided.', 'Construye todo el muro desde la primera jugada, guiado.') },
    { kind: 'walk', fen: HOME, before: HOME_LAST, side: 'w', mode: 'recall', line: SW_SETUP_LINE, notes: SW_MAIN_NOTES, theirNotes: SW_MAIN_THEIRS, text: l('Same wall, from memory.', 'El mismo muro, de memoria.') },
    { kind: 'walk', fen: HOME, before: HOME_LAST, side: 'w', mode: 'guided', line: SW_KID_LINE, notes: SW_KID_NOTES, theirNotes: SW_KID_THEIRS, text: l('No …d5? Guided: swap f4 plan for e4 grab.', '¿Sin …d5? Guiado: cambia el plan f4 por la toma e4.') },
    { kind: 'walk', fen: HOME, before: HOME_LAST, side: 'w', mode: 'recall', line: SW_KID_LINE, notes: SW_KID_NOTES, theirNotes: SW_KID_THEIRS, text: l('The …g6 order, from memory.', 'El orden …g6, de memoria.') },
    { kind: 'walk', fen: HOME, before: HOME_LAST, side: 'w', mode: 'recall', line: SW_CLASSICAL_LINE, notes: SW_DELAYED_NOTES, theirNotes: SW_CLASSICAL_THEIRS, text: l('Delayed …c5 timing, from memory.', 'Ritmo …c5 retrasado, de memoria.') },
    { kind: 'walk', fen: HOME, before: HOME_LAST, side: 'w', mode: 'recall', line: SW_BD6_LINE, notes: SW_DELAYED_NOTES, theirNotes: SW_BD6_THEIRS, text: l('Active …Bd6 order, from memory.', 'Orden …Ad6 activo, de memoria.') },
    { kind: 'walk', fen: HOME, before: HOME_LAST, side: 'w', mode: 'recall', line: SW_B6_LINE, notes: SW_MAIN_NOTES, theirNotes: SW_B6_THEIRS, text: l('…b6 fianchetto order, from memory.', 'Orden …b6, de memoria.') },
    {
      kind: 'concept',
      fen: SW_TARGET,
      before: SW_TARGET_LAST,
      text: l('Five roads, one wall: f4 against …d5, e4 without it.', 'Cinco caminos, un muro: f4 contra …d5, e4 sin él.'),
      arrows: arrows('threat', 'f3e5'),
      marks: marks('key', 'c3 d4 e3 f4 e5'),
    },
  ],
}

export const STONEWALL: Lesson[] = [
  STONEWALL_SETUP,
  {
    id: 'stonewall-1',
    category: 'systems',
    system: 'stonewall',
    level: 2,
    side: 'w',
    title: l('The Stonewall: build the wall', 'El Stonewall: construye el muro'),
    intro: l(
      'The Stonewall is a dark-square wall: d4, e3, f4 and later c3. It is simple to learn, but every move has a job — especially the quiet knight on d2.',
      'El Stonewall es un muro de casillas negras: d4, e3, f4 y luego c3. Es fácil de aprender, pero cada jugada tiene un trabajo, especialmente el tranquilo caballo de d2.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: SW_WALL,
        before: SW_WALL_LAST,
        text: l('Dark-square wall owns e5. Nd2 guards e4, the wall’s only hole.', 'El muro de casillas negras doma e5. Cd2 guarda e4, su único agujero.'),
        arrows: arrows('key', 'f3e5'),
        marks: marks('key', 'e5 e4'),
      },
      {
        kind: 'puzzle',
        fen: SW_NE4,
        before: SW_NE4_LAST,
        text: l('Black jumped into the wall’s only hole early — punish it.', 'Negras saltó pronto al único hueco del muro: castígalo.'),
        moves: uci(SW_NE4, 'Nxe4 dxe4 Bxe4'),
        why: l('Nxe4! dxe4 Bxe4 wins the pawn and keeps a clean centre. Nd2 was never passive — it guarded the front door.', '¡Cxe4! dxe4 Axe4 gana el peón y conserva un centro limpio. Cd2 nunca fue pasivo: guardaba la puerta principal.'),
        arrows: arrows('key', 'd2e4 d3e4'),
        marks: marks('key', 'e4'),
      },
      {
        kind: 'puzzle',
        fen: SW_BASE,
        before: SW_BASE_LAST,
        text: l('Occupy the square the wall owns — no pawn can chase you there.', 'Ocupa la casilla que domina el muro: ningún peón puede echarte de allí.'),
        moves: uci(SW_BASE, 'Ne5'),
        why: l('Ne5! is the point of the wall: pawns guard it, no pawn chases it, and the attack starts revolving around h7.', '¡Ce5! es la idea del muro: los peones lo guardan, ningún peón lo expulsa y el ataque gira en torno a h7.'),
        arrows: arrows('key', 'f3e5'),
        marks: marks('key', 'e5 h7'),
      },
      {
        kind: 'concept',
        fen: 'r1b1nrk1/1pq1bppp/p1n1p3/2ppN3/3P1PP1/2PBP3/PP1N3P/R1BQ1RK1 w - - 1 11',
        before: ['f6', 'e8'],
        text: l('Knight planted on e5, pawns guarding: attack h7 next.', 'Caballo plantado en e5, peones guardando: ahora, a por h7.'),
        arrows: arrows('key', 'd3h7'),
        marks: marks('key', 'e5 h7'),
      },
    ],
  },
  {
    id: 'stonewall-2',
    category: 'systems',
    system: 'stonewall',
    level: 3,
    side: 'w',
    title: l('Stonewall plans: lift and break', 'Planes del Stonewall: sube y rompe'),
    intro: l(
      'Once the wall stands, the game becomes a timing exercise. Lift the rook, plant the knight, choose the right pawn capture, and know when the shocking e4 break beats slow attacking.',
      'Cuando el muro está en pie, la partida es un ejercicio de sincronización. Sube la torre, planta el caballo, elige la captura correcta y aprende cuándo la ruptura e4 supera al ataque lento.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: SW_R3,
        before: SW_R3_LAST,
        text: l('f4 vacates f3: rook lifts Rf3–h3, all eyes on h7.', 'f4 libera f3: la torre sube Tf3-h3, todo apunta a h7.'),
        arrows: [...arrows('threat', 'h3h7'), ...arrows('threat', 'd3h7')],
        marks: marks('key', 'h7'),
      },
      {
        kind: 'puzzle',
        fen: SW_E4,
        before: SW_E4_LAST,
        text: l('Black patched the king — open the centre while the pieces are uncoordinated.', 'Negras parcheó al rey: abre el centro mientras las piezas siguen descoordinadas.'),
        moves: uci(SW_E4, 'e4'),
        why: l('e4! is the wall’s second plan. Black spent moves on …g6; open the centre now, before the pieces reorganise.', '¡e4! es el segundo plan del muro. Las negras gastaron jugadas en …g6; abre el centro antes de que se reagrupen.'),
        arrows: arrows('key', 'e3e4'),
        marks: marks('key', 'd5 e6'),
      },
      {
        kind: 'puzzle',
        fen: SW_C5,
        before: SW_C5_LAST,
        text: l('The base is hit — brick it up by holding the pawn instead of trading.', 'La base recibe un golpe: apuntala sosteniendo el peón en vez de cambiarlo.'),
        moves: uci(SW_C5, 'c3'),
        why: l('c3! holds d4 instead of trading. The wall works only while its central brick stands; develop calmly after.', '¡c3! sostiene d4 en vez de cambiar. El muro funciona mientras su ladrillo central siga en pie; desarróllate con calma.'),
        arrows: arrows('key', 'c2c3'),
        marks: marks('key', 'd4 c3'),
      },
      {
        kind: 'puzzle',
        fen: SW_LIFT_ATTACK,
        before: SW_LIFT_ATTACK_LAST,
        text: l('Rook lifted, defender gone — cash in with the bishop sacrifice.', 'Torre levantada, defensor fuera: cobra con el sacrificio de alfil.'),
        moves: uci(SW_LIFT_ATTACK, 'Bxh7+ Kxh7 Rh3+ Kg8 Ng6'),
        why: l('Bxh7+! opens the king because Rh3+ follows with check. Ng6 then attacks the queen while the mate net tightens.', '¡Axh7+! abre al rey porque sigue Th3+ con jaque. Luego Cg6 ataca a la dama mientras la red de mate se cierra.'),
        arrows: arrows('key', 'd3h7 f3h3 e5g6'),
        marks: marks('key', 'h7 h3 g6'),
      },
      {
        kind: 'concept',
        fen: 'r1b2r1R/ppq1bkp1/2nnppN1/2pp4/3P1P2/2P1P3/PP1N2PP/R1BQ2K1 w - - 6 15',
        before: ['g8', 'f7'],
        text: l('Rook on h8, king fleeing: Ng6 keeps the squeeze.', 'Torre en h8, rey huyendo: Cg6 mantiene la presión.'),
        arrows: arrows('threat', 'g6e7 g6f8'),
        marks: marks('key', 'h8 g6'),
      },
    ],
  },
  {
    id: 'stonewall-3',
    category: 'systems',
    system: 'stonewall',
    level: 4,
    side: 'w',
    title: l('Stonewall traps and king hunts', 'Trampas y cazas del rey del Stonewall'),
    intro: l(
      'Stonewall tactics punish one mistake again and again: Black removes the f6 defender while your bishop, knight, queen or rook are all looking at h7. Learn the finishes.',
      'Las tácticas del Stonewall castigan una vez tras otra el mismo error: las negras retiran al defensor de f6 mientras alfil, caballo, dama o torre miran h7. Aprende los finales.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: SW_GREEK_START,
        before: SW_GREEK_START_LAST,
        text: l('Knight g5 guards h7, f6 defender gone: king is naked.', 'El caballo en g5 guarda h7, desapareció el defensor de f6: el rey está desnudo.'),
        arrows: [...arrows('threat', 'd3h7'), ...arrows('threat', 'g5h7')],
        marks: marks('weak', 'h7 g6 f6'),
      },
      {
        kind: 'puzzle',
        fen: SW_GREEK_START,
        before: SW_GREEK_START_LAST,
        text: l('Open the king — the knight guards the corner square.', 'Abre al rey: el caballo guarda la casilla de esquina.'),
        moves: uci(SW_GREEK_START, 'Bxh7+ Kh8'),
        why: l('Bxh7+! removes the last shield pawn. Kxh7 is impossible — Ng5 guards h7 — so the king retreats to h8.', '¡Axh7+! quita el último peón escudo. Cxh7 es imposible — Cg5 guarda h7 — el rey retrocede a h8.'),
        arrows: arrows('key', 'd3h7 g5h7'),
        marks: marks('key', 'h7 h8'),
      },
      {
        kind: 'puzzle',
        fen: SW_GREEK_CONTINUE,
        before: SW_GREEK_CONTINUE_LAST,
        text: l('Finish it: ignore …d3, mate faster.', 'Termínalo: ignora …d3, mate más rápido.'),
        moves: uci(SW_GREEK_CONTINUE, 'Qh5 d3 Bg6+ Kg8 Qh7'),
        why: l('Qh5! ignores the distraction — mate is faster. Bg6+ drags the king back, Qh7 ends it, guarded by Ng5.', '¡Dh5! ignora la distracción: el mate es más rápido. Ag6+ devuelve al rey y Dh7 termina, guardada por Cg5.'),
        arrows: arrows('key', 'd1h5 h7g6 h5h7'),
        marks: marks('key', 'h7 g6'),
      },
      {
        kind: 'puzzle',
        fen: SW_ROOK_MATE,
        before: SW_ROOK_MATE_LAST,
        text: l('Rook lifted and the file emptied — cash in on the corner.', 'Torre levantada y columna vacía: cobra en la esquina.'),
        moves: uci(SW_ROOK_MATE, 'Bxh7+ Kh8 Bg6+ Kg8 Qh5 Bg5 Qh7'),
        why: l('Bxh7+ Kh8 Bg6+ Kg8 clears the queen’s road while Rh3 waits. Even …Bg5 blocking, Qh7 mates on your file.', '¡Axh7+! despeja el camino de la dama mientras Th3 espera. Incluso con …Ag5 tapando, Dh7 da mate en tu columna.'),
        arrows: arrows('key', 'd3h7 h7g6 d1h5 h5h7'),
        marks: marks('key', 'h7 h3'),
      },
      {
        kind: 'puzzle',
        fen: SW_NG6,
        before: SW_NG6_LAST,
        text: l('Black walled the queen out — rip the wall open with the knight.', 'Negras encerró a la dama: abre el muro con el caballo.'),
        moves: uci(SW_NG6, 'Nxg6 Rf7 Rf3'),
        why: l('Nxg6! tears the dark squares open. Black hides the rook on f7 rather than capture, but Rf3 piles in next.', '¡Cxg6! abre las casillas negras. Las negras esconden la torre en f7 antes que capturar, pero Tf3 suma después.'),
        arrows: arrows('key', 'e5g6 f1f3 f3h3'),
        marks: marks('weak', 'g6 h7 f6'),
      },
      {
        kind: 'puzzle',
        fen: SW_NG6_BREAK,
        before: SW_NG6_BREAK_LAST,
        text: l('The central defender is overloaded — rip the centre open.', 'El defensor central está sobrecargado: abre el centro de par en par.'),
        moves: uci(SW_NG6_BREAK, 'f5'),
        why: l('f5! hits the e6 defender while queen and knight suffocate the king. Open centre, uncoordinated pieces can’t cover both wings.', '¡f5! golpea al defensor de e6 mientras dama y caballo ahogan al rey. Con el centro abierto, las piezas descoordinadas no cubren ambas alas.'),
        arrows: arrows('key', 'f4f5'),
        marks: marks('weak', 'e6 g6 h7'),
      },
      {
        kind: 'concept',
        fen: 'r1bbn1k1/ppq2r1p/2n2pNQ/3ppP2/2pP4/2P1PR2/PPBN2PP/R1B3K1 w - - 0 16',
        before: ['e6', 'e5'],
        text: l('Centre ripped open: e6 falls, king still suffocating.', 'Centro abierto: cae e6 y el rey sigue ahogado.'),
        arrows: arrows('threat', 'h6h7 f5e6'),
        marks: [marks('key', 'f5')[0], marks('weak', 'e6')[0], marks('weak', 'h7')[0]],
      },
    ],
  },
]

export const STONEWALL_INFO: SystemInfo = {
  id: 'stonewall',
  side: 'w',
  family: 'white-d4',
  name: { en: 'Stonewall Attack', es: 'Ataque Stonewall' },
  tagline: { en: 'Build a dark-square wall, plant the knight, and lift the rook', es: 'Construye un muro de casillas negras, planta el caballo y sube la torre' },
}
