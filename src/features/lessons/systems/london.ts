import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Learn the London System" + "How to WIN with the London System",
// Remote Chess Academy "London System Every Single Line Explained", Georgiev "Fighting the London
// System" (what Black aims for), Sawyer "London 2.Bf4 Tactics". All teaching text is original.

const E5_FIGHT = after('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Qe7')
const E5_FIGHT_LAST = lastMoveOf('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Qe7')
const L2_BIND = after('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Qe7 Ne5 Bd7 f4')
const L2_BIND_LAST = lastMoveOf('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Qe7 Ne5 Bd7 f4')
const L2_ATTACK = after('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Qe7 Ne5 cxd4 exd4 Ne8 f4 f6')
const L2_ATTACK_LAST = lastMoveOf('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Qe7 Ne5 cxd4 exd4 Ne8 f4 f6')
const L2_BF5_TRAP = after('d4 d5 Bf4 Bf5 c4 dxc4 Nc3 b5')
const L2_BF5_TRAP_LAST = lastMoveOf('d4 d5 Bf4 Bf5 c4 dxc4 Nc3 b5')
const L3_BAIT = after('d4 d5 Bf4 c5 e3 Nc6 Nc3 Qb6 Nf3')
const L3_BAIT_LAST = lastMoveOf('d4 d5 Bf4 c5 e3 Nc6 Nc3 Qb6 Nf3')
const L3_POISON = after('d4 d5 Bf4 c5 e3 Nc6 Nc3 Qb6 Nf3 Qxb2')
const L3_POISON_LAST = lastMoveOf('d4 d5 Bf4 c5 e3 Nc6 Nc3 Qb6 Nf3 Qxb2')
const L3_FORK = after('d4 d5 Bf4 c5 e3 Nc6 Nc3 Nf6 Nb5 e6')
const L3_FORK_LAST = lastMoveOf('d4 d5 Bf4 c5 e3 Nc6 Nc3 Nf6 Nb5 e6')
const L3_OVERLOAD = after('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Re8 Ne5 Nd7')
const L3_OVERLOAD_LAST = lastMoveOf('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2 Re8 Ne5 Nd7')
const L3_HFILE = after('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 Bxg3 hxg3 O-O Bd3 c5 c3 Nc6 Nbd2 Qe7 Ne5 Nxe5 dxe5 Nd7')
const L3_HFILE_LAST = lastMoveOf('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 Bxg3 hxg3 O-O Bd3 c5 c3 Nc6 Nbd2 Qe7 Ne5 Nxe5 dxe5 Nd7')


// the setup from move one — played by hand, guided first, then from memory, then against the
// replies that change it. Every line here is also what the London drill walks.
const MAIN = 'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2'
const MAIN_NOTES = {
  0: l('d4 claims the centre and opens the road for the dark-squared bishop.', 'd4 ocupa el centro y abre el camino al alfil de casillas negras.'),
  2: l('The bishop leaves now — before e3 shuts its door. This move order is the London.', 'El alfil sale ya, antes de que e3 le cierre la puerta. Este orden es el London.'),
  4: l('e3 backs up d4 and opens the light-squared bishop’s diagonal.', 'e3 sostiene d4 y abre la diagonal del alfil de casillas blancas.'),
  6: l('The knight guards d4 and eyes e5 — the square the whole system fights for.', 'El caballo protege d4 y mira a e5, la casilla por la que lucha todo el sistema.'),
  8: l('Black offers a bishop trade: slide back to g3. If Black takes, hxg3 opens your h-file.', 'Las negras ofrecen cambiar alfiles: retrocede a g3. Si cambian, hxg3 te abre la columna h.'),
  10: l('The second bishop aims at h7 — straight at the castled king.', 'El segundo alfil apunta a h7, directo al rey enrocado.'),
  12: l('c3 completes the pyramid c3–d4–e3: d4 can never be undermined.', 'c3 completa la pirámide c3–d4–e3: d4 ya no se puede socavar.'),
  14: l('Nbd2, not Nc3: c3 belongs to the pawn; from d2 the knight backs e4 and f3.', 'Cbd2, no Cc3: c3 es del peón; desde d2 el caballo apoya e4 y f3.'),
}
const G6 = 'd4 Nf6 Bf4 g6 Nc3 Bg7 e4 d6 Qd2 O-O O-O-O'
const G6_NOTES = {
  0: l('Same first move: d4.', 'La misma primera jugada: d4.'),
  2: l('Against …Nf6 the bishop still comes out first.', 'Contra …Cf6 el alfil sigue saliendo primero.'),
  4: l('Not automatic c3: no …d5 pawn needs support, so Nc3 fights for e4 and prepares the big centre.', 'No el automático c3: ningún peón …d5 necesita apoyo, así que Cc3 lucha por e4 y prepara el gran centro.'),
  6: l('Not e3: …g6 means no fight for e4 — take the centre. e4 cramps the fianchetto; e5 kicks Nf6.', 'No e3: …g6 no disputa e4; toma el centro. e4 asfixia el fianchetto y e5 expulsa a Cf6.'),
  8: l('Not automatic Bd3: opposite-side castling is coming, so Qd2 connects queen and bishop for the Bh6 exchange.', 'No el automático Ad3: viene el enroque en flancos opuestos, así que Dd2 une dama y alfil para el cambio Ah6.'),
  10: l('No short castling: the fianchetto invites a pawn race — king long, h-pawn sprinting.', 'Sin enroque corto: el fianchetto invita a la carrera de peones; rey largo y peón h corriendo.'),
}
const C5 = 'd4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3'
const C5_NOTES = {
  0: l('d4 — the start never changes.', 'd4: el inicio no cambia nunca.'),
  2: l('Bf4, even against an early …c5.', 'Af4, incluso contra un …c5 temprano.'),
  4: l('Do not take on c5 — e3 keeps d4 solid and develops.', 'No captures en c5: e3 mantiene d4 sólido y desarrolla.'),
  6: l('c3: the pyramid again, so …cxd4 never wins anything.', 'c3: otra vez la pirámide, así …cxd4 no gana nada.'),
  8: l('Not quiet Nf3: …Qb6 hits b2 now, so Qb3 covers it and challenges the queen before development continues.', 'No el tranquilo Cf3: …Db6 ataca b2 ahora, así que Db3 lo cubre y desafía a la dama antes de seguir desarrollando.'),
}
const BF5 = 'd4 d5 Bf4 Bf5 c4'
const BF5_NOTES = {
  0: l('d4.', 'd4.'),
  2: l('Bf4 — Black copies you with …Bf5.', 'Af4: las negras te copian con …Af5.'),
  4: l('Not automatic e3: the bishop left b7 loose, so c4 prepares Qb3 and confronts Black immediately.', 'No el automático e3: el alfil dejó suelto b7, así que c4 prepara Db3 y enfrenta a las negras enseguida.'),
}
const START = after('')
const START_LAST = lastMoveOf('')
const L1_E5_BREAK = after(`${MAIN} e5`)
const L1_E5_BREAK_LAST = lastMoveOf(`${MAIN} e5`)
const L2_BIND_WALK = `${MAIN} Qe7 Ne5 Bd7 f4`
const L2_BISHOP_SAVE = after(`${L2_BIND_WALK} a6`)
const L2_BISHOP_SAVE_LAST = lastMoveOf(`${L2_BIND_WALK} a6`)
const L2_A_FILE = after('d4 d5 Bf4 Bf5 c4 dxc4 Nc3 b5 e4 Bd7 a4 a6')
const L2_A_FILE_LAST = lastMoveOf('d4 d5 Bf4 Bf5 c4 dxc4 Nc3 b5 e4 Bd7 a4 a6')
const MAIN_THEIRS = {
  1: l('Black claims the centre and accepts a target on d5; Bf4 develops your bishop outside the coming chain.', 'Las negras toman el centro y aceptan un objetivo en d5; Af4 desarrolla tu alfil fuera de la futura cadena.'),
  3: l('Black develops toward e4 and prepares castling; it does not contest your bishop, so e3 quietly builds the pyramid.', 'Las negras desarrollan hacia e4 y preparan el enroque; no molestan a tu alfil, así que e3 construye la pirámide.'),
  5: l('Black shores up d5, locks in the c8-bishop; Nf3 strengthens your grip on e5.', 'Las negras refuerzan d5 y encierran su alfil c8; Cf3 refuerza tu dominio de e5.'),
  7: l('Black offers the bishop trade; taking surrenders the h-file, so Bg3 keeps pressure.', 'Las negras ofrecen cambiar alfiles; tomar cede la columna h, así que Ag3 mantiene la presión.'),
  9: l('Black castles into safety before counterattacking; the king becomes a target too, and Bd3 immediately points at h7.', 'Las negras enrocan antes de contraatacar; el rey también se vuelve objetivo, y Ad3 apunta enseguida a h7.'),
  11: l('Black strikes your d4 base before you settle; it loosens their own centre, and c3 makes the pyramid indestructible.', 'Las negras golpean tu base d4 antes de que te instales; afloja su propio centro, y c3 hace indestructible la pirámide.'),
  13: l('Black increases pressure on d4 and eyes e5; it costs time for the freeing ...e5, while Nbd2 finishes your setup.', 'Las negras aumentan la presión sobre d4 y miran e5; pierden tiempo para la liberadora ...e5, mientras Cbd2 completa tu estructura.'),
}
const G6_THEIRS = {
  1: l('Black develops and prevents e4; it delays a central commitment, so Bf4 still claims the active bishop first.', 'Las negras desarrollan e impiden e4; retrasan el compromiso central, así que Af4 reclama primero el alfil activo.'),
  3: l('Black prepares a fianchetto and a flexible centre; it gives you time, so Nc3 switches to the big e4 centre.', 'Las negras preparan un fianchetto y un centro flexible; te regalan tiempo, así que Cc3 cambia al gran centro con e4.'),
  5: l('Black eyes d4 from the long diagonal, spending a tempo; e4 grabs the centre first.', 'Las negras miran d4 desde la gran diagonal gastando un tiempo; e4 toma primero el centro.'),
  7: l('Black supports ...e5 and keeps the centre compact; it leaves Black cramped, and Qd2 starts your attacking battery.', 'Las negras apoyan ...e5 y mantienen compacto el centro; quedan estrechas, y Dd2 inicia tu batería de ataque.'),
  9: l('Black castles behind the fianchetto before counterplay; the king becomes the target, and long castling starts your pawn race.', 'Las negras enrocan tras el fianchetto antes del contrajuego; el rey se vuelve objetivo, y el enroque largo inicia tu carrera de peones.'),
}
const C5_THEIRS = {
  1: MAIN_THEIRS[1],
  3: l('Black attacks d4 before your pyramid exists; it loosens the centre, so e3 simply reinforces instead of grabbing.', 'Las negras atacan d4 antes de que exista tu pirámide; aflojan el centro, así que e3 simplemente refuerza sin capturar.'),
  5: l('Black adds a second attacker to d4; it spends time before development is complete, and c3 makes your centre untouchable.', 'Las negras añaden un segundo atacante contra d4; gastan tiempo sin completar desarrollo, y c3 hace intocable tu centro.'),
  7: l('Black hits b2 and pressures d4; the queen leaves home early, so Qb3 covers everything and challenges her.', 'Las negras golpean b2 y presionan d4; la dama sale pronto, así que Db3 cubre todo y la desafía.'),
}
const BF5_THEIRS = {
  1: MAIN_THEIRS[1],
  3: l('Black copies your active bishop and eyes c2; it abandons b7, so c4 switches the attack to that loose pawn.', 'Las negras copian tu alfil activo y miran c2; abandonan b7, así que c4 cambia el ataque hacia ese peón suelto.'),
}
const L3_NH5_TRAP = after(`${MAIN} Re8 Ne5 Nh5`)
const L3_NH5_TRAP_LAST = lastMoveOf(`${MAIN} Re8 Ne5 Nh5`)

const LONDON_SETUP: Lesson = {
  id: 'london-setup',
  category: 'systems',
  system: 'london',
  level: 1,
  side: 'w',
  title: l('Build the London from move one', 'Construye el London desde la primera jugada'),
  intro: l(
    'Before any plan, the setup has to live in your hands. You will play it yourself from the very first move: first following the arrows, then from memory, then against the replies that change it.',
    'Antes de cualquier plan, la estructura tiene que estar en tus manos. La jugarás tú desde la primera jugada: primero siguiendo las flechas, luego de memoria y después contra las respuestas que la cambian.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2'),
          before: lastMoveOf('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2'),
      text: l(
        'The pyramid c3–d4–e3: bishops out, knights on f3 and d2. Build it yourself.',
        'La pirámide c3–d4–e3: alfiles fuera, caballos en f3 y d2. Constrúyela.',
      ),
      marks: marks('key', 'c3 d4 e3'),
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'guided', line: MAIN, notes: MAIN_NOTES, theirNotes: MAIN_THEIRS, text: l('Play the whole setup — follow the arrows, read each reason.', 'Juega toda la estructura: sigue las flechas y lee cada razón.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: MAIN, notes: MAIN_NOTES, theirNotes: MAIN_THEIRS, text: l('Now from memory. Same setup, no arrows.', 'Ahora de memoria. La misma estructura, sin flechas.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'guided', line: G6, notes: G6_NOTES, theirNotes: G6_THEIRS, text: l('Black plays …g6. The London turns aggressive.', 'Las negras juegan …g6. El London se vuelve agresivo.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: G6, notes: G6_NOTES, theirNotes: G6_THEIRS, text: l('The …g6 line from memory.', 'La línea con …g6 de memoria.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: C5, notes: C5_NOTES, theirNotes: C5_THEIRS, text: l('Black hits …c5 and …Qb6 early. Keep the pyramid — memory.', 'Las negras golpean pronto con …c5 y …Db6. Mantén la pirámide, de memoria.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'w', mode: 'recall', line: BF5, notes: BF5_NOTES, theirNotes: BF5_THEIRS, text: l('Black copies with …Bf5. Punish loose b7, memory.', 'Las negras copian con …Af5. Castiga b7 suelto, de memoria.') },
    {
      kind: 'concept',
      fen: after('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2'),
          before: lastMoveOf('d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 c5 c3 Nc6 Nbd2'),
      text: l(
        'Built four ways: the pyramid, Nc3–e4 vs …g6, Qb3 vs …Qb6, c4 vs …Bf5.',
        'Construida de cuatro formas: pirámide, Cc3–e4 contra …g6, Db3 contra …Db6, c4 contra …Af5.',
      ),
      marks: marks('key', 'c3 d4 e3'),
    },
  ],
}

export const LONDON: Lesson[] = [
  LONDON_SETUP,
  {
    id: 'london-1',
    category: 'systems',
    system: 'london',
    level: 2,
    side: 'w',
    title: l('The London: the setup and its point', 'El London: la estructura y su sentido'),
    intro: l(
      'The London is a system, not a memorised line: the same setup against almost anything Black plays. Learn the setup, the one square it fights for, and the one weak spot it must guard.',
      'El London es un sistema, no una línea memorizada: la misma estructura contra casi todo lo que jueguen las negras. Aprende la estructura, la casilla por la que lucha y el único punto débil que debe vigilar.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('d4 d5 Bf4'),
          before: lastMoveOf('d4 d5 Bf4'),
        text: l(
          'Bishop out first: Bf4 before e3 seals the diagonal. That order is the London.',
          'Primero el alfil: Af4 antes de que e3 cierre la diagonal. Ese orden es el London.',
        ),
        arrows: [...arrows('route', 'c1f4'), ...arrows('plan', 'e2e3')],
      },
      {
        kind: 'puzzle',
        fen: E5_FIGHT,
          before: E5_FIGHT_LAST,
        text: l('Claim the central square first — the queen backs the break behind it.', 'Reclama primero la casilla central: la dama apoya la ruptura detrás.'),
        moves: uci(E5_FIGHT, 'Ne5'),
        why: l(
          'Ne5 takes e5 before the pawn can. d4 and Bg3 defend it; f4 makes it a rock. …e5 now loses material.',
          'Ce5 ocupa e5 antes que el peón. d4 y Ag3 lo defienden; f4 lo vuelve una roca. …e5 ahora pierde material.',
        ),
        arrows: arrows('plan', 'f2f4'),
        marks: marks('key', 'e5'),
      },
      {
        kind: 'puzzle',
        fen: L1_E5_BREAK,
          before: L1_E5_BREAK_LAST,
        text: l('Black tried the central break unprepared — collect the loose piece.', 'Negras intentó la ruptura central sin prepararla: cobra la pieza suelta.'),
        moves: uci(L1_E5_BREAK, 'dxe5 Bxe5 Nxe5 Ncxe5 Bxe5'),
        why: l(
          'dxe5! starts the sequence because e5 is mined. When the knight recaptures, Bxe5 is waiting: the London bishop on g3 was guarding the square all along.',
          '¡dxe5! inicia la secuencia porque e5 está minada. Cuando el caballo recaptura, Axe5 estaba esperando: el alfil londinense de g3 defendía esa casilla todo el tiempo.',
        ),
        arrows: arrows('key', 'd4e5 f3e5 g3e5'),
        marks: marks('key', 'e5'),
      },
      {
        kind: 'concept',
        fen: 'r1bq1rk1/pp3ppp/8/2p5/3p2n1/2PBP1B1/PP1N1PPP/R2QK2R w KQ - 0 13',
        text: l('e5 is mined and yours: Bxe5 collects, the pyramid never cracks.', 'e5 está minada y es tuya: Axe5 recoge y la pirámide no se rompe.'),
        arrows: arrows('key', 'd4e5 f3e5 g3e5'),
        marks: marks('key', 'e5'),
      },
    ],
  },
  {
    id: 'london-2',
    category: 'systems',
    system: 'london',
    level: 3,
    side: 'w',
    title: l('London plans: squeeze then strike', 'Planes del London: ahoga y golpea'),
    intro: l(
      'The setup is only the launch pad. Now learn the real middlegame: freeze Black with Ne5 and f4, swing pieces at the king, and change plans when Black shows c5, …Bf5 or …g6.',
      'La estructura solo es la plataforma. Ahora aprende el medio juego real: congela a las negras con Ce5 y f4, lleva piezas contra el rey y cambia de plan cuando aparezcan c5, …Af5 o …g6.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: L2_BIND,
          before: L2_BIND_LAST,
        text: l(
          'Ne5 plus f4 is a bind: no pawn chases it, …e5 stays impossible.',
          'Ce5 más f4 es una camisa de fuerza: ningún peón lo expulsa y …e5 queda imposible.',
        ),
        marks: marks('key', 'e5'),
        arrows: arrows('key', 'f4e5 d4e5'),
      },
      {
        kind: 'puzzle',
        fen: L2_ATTACK,
          before: L2_ATTACK_LAST,
        text: l('Black’s knight has deserted f6. Find the classical sacrifice.', 'El caballo negro abandonó f6. Encuentra el sacrificio clásico.'),
        moves: uci(L2_ATTACK, 'Bxh7+ Kxh7 Qh5+ Kg8 Ng6'),
        why: l(
          'Bxh7+ drags the king out. Qh5 checks, Ng6 seals the net — the f6 defender is gone.',
          'Axh7+ arrastra al rey. Dh5 da jaque, Cg6 cierra la red: el defensor de f6 se fue.',
        ),
        arrows: arrows('threat', 'd3h7 d1h5 e5g6'),
        marks: marks('key', 'h7'),
      },
      {
        kind: 'puzzle',
        fen: L2_BF5_TRAP,
          before: L2_BF5_TRAP_LAST,
        text: l('Black kept c4 with …b5. Punish the loose queenside.', 'Las negras guardan c4 con …b5. Castiga el flanco de dama suelto.'),
        moves: uci(L2_BF5_TRAP, 'e4 Bd7 a4'),
        why: l(
          'e4 hits the bishop and takes the centre. Then a4 saws at b5 — c4 becomes a weakness to defend.',
          'e4 golpea al alfil y toma el centro. Luego a4 sierra b5: c4 se vuelve una debilidad a defender.',
        ),
        arrows: [...arrows('key', 'e2e4 a2a4'), ...arrows('threat', 'e4f5 a4b5')],
        marks: marks('weak', 'b5 c4'),
      },
      {
        kind: 'puzzle',
        fen: L2_BISHOP_SAVE,
          before: L2_BISHOP_SAVE_LAST,
        text: l('Black threatens …Nh5. Save the bishop, keep the bind.', 'Las negras amenazan …Ch5. Salva el alfil y mantén la presión.'),
        moves: uci(L2_BISHOP_SAVE, 'Bh4'),
        why: l(
          'Bh4! steps away before …Nh5 hits. The knight on e5 is still fed by f4 and d2, while your best attacking bishop survives for the kingside battle.',
          '¡Ah4! se retira antes de que llegue …Ch5. El caballo de e5 sigue alimentado por f4 y d2, mientras tu mejor alfil de ataque sobrevive para la batalla del rey.',
        ),
        arrows: arrows('route', 'g3h4'),
        marks: marks('key', 'e5'),
      },
      {
        kind: 'puzzle',
        fen: L2_A_FILE,
          before: L2_A_FILE_LAST,
        text: l('The extra pawn is protected — cut the defender off and collect the rook behind it.', 'El peón extra está protegido: corta al defensor y cobra la torre detrás de él.'),
        moves: uci(L2_A_FILE, 'axb5 axb5 Rxa8'),
        why: l(
          'axb5! forces the recapture, and the a-file opens straight onto the undeveloped rook. Rxa8 wins it because Black’s pieces cannot recapture on a8.',
          '¡axb5! fuerza la recaptura y la columna a se abre directo hacia la torre sin desarrollar. Txa8 la gana porque las piezas negras no pueden recapturar en a8.',
        ),
        arrows: arrows('key', 'a4b5 a1a8'),
        marks: [marks('weak', 'b5')[0], marks('key', 'a8')[0]],
      },
      {
        kind: 'concept',
        fen: 'Rn1qkbnr/2p2ppp/2b1p3/1p6/2pPPB2/2N2N2/1P3PPP/3QKB1R w Kk - 2 10',
        text: l('axb5 opens the a-file — Rxa8 collects the rook Black forgot.', 'axb5 abre la columna a: Txa8 recoge la torre que olvidaron.'),
        arrows: arrows('key', 'a4b5 a1a8'),
        marks: marks('key', 'a8'),
      },
    ],
  },
  {
    id: 'london-3',
    category: 'systems',
    system: 'london',
    level: 4,
    side: 'w',
    title: l('London traps and tactical venom', 'Trampas y veneno táctico del London'),
    intro: l(
      'London tactics are not random cheap shots. They appear when Black grabs b2, blocks the queen’s defence, or lets the f6 knight vanish. Learn the triggers and the punishments.',
      'Las tácticas del London no son golpes de suerte. Aparecen cuando las negras toman b2, bloquean la defensa de su dama o dejan desaparecer al caballo de f6. Aprende los detonantes y los castigos.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: L3_BAIT,
          before: L3_BAIT_LAST,
        text: l(
          'Loose b2 is bait: …Qxb2 strands the queen while Nd5 hunts it.',
          'b2 suelto es un cebo: …Dxb2 aísla a la dama mientras Cd5 la caza.',
        ),
        arrows: [...arrows('threat', 'b6b2'), ...arrows('route', 'c3d5 c3b5')],
        marks: marks('weak', 'b2'),
      },
      {
        kind: 'puzzle',
        fen: L3_POISON,
          before: L3_POISON_LAST,
        text: l('Black ate the poisoned b2 pawn. Start the queen hunt.', 'Las negras comieron el peón envenenado de b2. Comienza la caza de la dama.'),
        moves: uci(L3_POISON, 'Nd5 Bf5 Rb1 Qxa2 Nc7+ Kd8 Nxa8'),
        why: l(
          'Nd5 attacks c7 with tempo. Rb1 chases the queen; Nc7+ then wins the rook. Two pawns cost a rook.',
          'Cd5 ataca c7 con tiempo. Tb1 persigue a la dama; Cc7+ gana luego la torre. Dos peones cuestan una torre.',
        ),
        arrows: arrows('key', 'c3d5 a1b1 d5c7'),
        marks: marks('key', 'c7 a8'),
      },
      {
        kind: 'puzzle',
        fen: L3_FORK,
          before: L3_FORK_LAST,
        text: l('Black ignored Nb5. Collect the queenside rook.', 'Las negras ignoraron Cb5. Recoge la torre de dama.'),
        moves: uci(L3_FORK, 'Nc7+ Kd7 Nxa8'),
        why: l(
          'Nc7+ forks king and rook. Kd7 forced, Nxa8 wins the exchange — respect Nb5 against …c5.',
          'Cc7+ da horquilla a rey y torre. Cd7 forzada y Cxa8 gana la calidad: respeta Cb5 contra …c5.',
        ),
        arrows: arrows('key', 'b5c7 c7a8'),
        marks: marks('key', 'c7 a8'),
      },
      {
        kind: 'puzzle',
        fen: L3_OVERLOAD,
          before: L3_OVERLOAD_LAST,
        text: l('…Nd7 blocks the queen’s view of d6. Exploit the overload.', '…Cd7 bloquea la vista de la dama a d6. Aprovecha la sobrecarga.'),
        moves: uci(L3_OVERLOAD, 'Nxc6 bxc6 Bxd6'),
        why: l(
          'Nxc6 removes a piece. bxc6 Bxd6 removes another — Nd7 blocks the queen. The outpost becomes a piece.',
          'Cxc6 elimina una pieza. bxc6 Axd6 elimina otra: Cd7 bloquea a la dama. El puesto se vuelve pieza.',
        ),
        arrows: arrows('key', 'e5c6 g3d6'),
        marks: marks('weak', 'd6 c6'),
      },
      {
        kind: 'puzzle',
        fen: L3_HFILE,
          before: L3_HFILE_LAST,
        text: l('Open h-file, no f6 defender. Sacrifice, then sting quietly.', 'Columna h abierta, sin defensor en f6. Sacrifica y pica en silencio.'),
        moves: uci(L3_HFILE, 'Bxh7+ Kh8 Bb1 Qh4 Rxh4'),
        why: l(
          'Bxh7+ forces the king into the corner. The retreat Bb1! is the point: Qh5 is mate, so Black’s queen blocks on h4 — and your open-file rook simply eats it.',
          'Axh7+ obliga al rey a la esquina. La retirada ¡Ab1! es la clave: Dh5 es mate, así que la dama negra se interpone en h4, y tu torre de la columna abierta simplemente la devora.',
        ),
        arrows: arrows('key', 'd3h7 h7b1 h1h4'),
        marks: marks('key', 'h7 h4'),
      },
      {
        kind: 'puzzle',
        fen: L3_NH5_TRAP,
          before: L3_NH5_TRAP_LAST,
        text: l('…Nh5 abandoned f6. Punish the missing defender.', '…Ch5 abandonó f6. Castiga al defensor ausente.'),
        moves: uci(L3_NH5_TRAP, 'Bxh7+ Kxh7 Qxh5+ Kg8 Nxf7'),
        why: l(
          'Bxh7+! works because f6 is empty. The queen captures the hunting knight with check, and Nxf7 attacks both queen and rook. Greed on h5 destroyed Black’s kingside.',
          '¡Axh7+! funciona porque f6 quedó vacía. La dama captura al caballo cazador con jaque y Cxf7 ataca dama y torre. La codicia en h5 destruyó el rey negro.',
        ),
        arrows: arrows('key', 'd3h7 d1h5 e5f7'),
        marks: [marks('key', 'h7')[0], marks('weak', 'f7')[0]],
      },
      {
        kind: 'concept',
        fen: 'r1b1r1k1/pp3Np1/2n1pq2/2pp3Q/3P4/2P1P1P1/PP1N1PP1/R3K2R w KQ - 1 14',
        text: l('…Nh5 left f6 empty: Bxh7+ and Nxf7 finish the kingside.', '…Ch5 dejó f6 vacía: Axh7+ y Cxf7 terminan el flanco de rey.'),
        arrows: arrows('key', 'd3h7 d1h5 e5f7'),
        marks: marks('key', 'h7'),
      },
    ],
  },
]

export const LONDON_INFO: SystemInfo = {
  id: 'london',
  side: 'w',
  family: 'white-d4',
  name: { en: 'London System', es: 'Sistema Londres' },
  tagline: { en: 'One rock-solid setup against everything — and the fight for e5', es: 'Una estructura sólida contra todo, y la lucha por e5' },
}
