import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "English Opening" guide, Rozman "How to Win at Chess"
// (knight control of d5) and "How to Win at Chess II" (English isolated-pawn structures). All text is original.

const START = after('c4')
const START_LAST = lastMoveOf('c4')
const D5_FIGHT = after('c4 e5 Nc3 Nf6 g3 d5')
const D5_FIGHT_LAST = lastMoveOf('c4 e5 Nc3 Nf6 g3 d5')
const BOTVINNIK = after('c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 e4 d6 Nge2 e5 d3 Nge7 O-O O-O')
const CENTRAL_D4 = after('c4 e5 Nc3 Nf6 g3 Nc6 Bg2 Bc5 e3 d6 Nge2 Bf5')
const CENTRAL_D4_LAST = lastMoveOf('c4 e5 Nc3 Nf6 g3 Nc6 Bg2 Bc5 e3 d6 Nge2 Bf5')
const EXPAND = after('c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 a3 e6 Rb1 Nge7')
const EXPAND_LAST = lastMoveOf('c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 a3 e6 Rb1 Nge7')
const BB4 = after('c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4')
const BB4_LAST = lastMoveOf('c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4')
const QUEEN_TRAP = after('c4 e5 Nc3 Nf6 g3 d5 cxd5 Qxd5')
const QUEEN_TRAP_LAST = lastMoveOf('c4 e5 Nc3 Nf6 g3 d5 cxd5 Qxd5')
const OVEREXTENDED = after('c4 e5 Nc3 Nf6 Nf3 e4')
const OVEREXTENDED_LAST = lastMoveOf('c4 e5 Nc3 Nf6 Nf3 e4')
const OVER_D5 = after('c4 e5 Nc3 Nf6 Nf3 e4 Ng5 d5')
const OVER_D5_LAST = lastMoveOf('c4 e5 Nc3 Nf6 Nf3 e4 Ng5 d5')
const B5_BLUNDER = after('c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bc5 Bg2 O-O O-O b5')
const B5_BLUNDER_LAST = lastMoveOf('c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bc5 Bg2 O-O O-O b5')
const INITIAL = after('')
const INITIAL_LAST = lastMoveOf('')
const SETUP_E5_POS = after('c4 e5 Nc3 Nf6 g3 Nc6 Bg2 Bc5 e3 d6 Nge2 O-O O-O')
const SETUP_E5_POS_LAST = lastMoveOf('c4 e5 Nc3 Nf6 g3 Nc6 Bg2 Bc5 e3 d6 Nge2 O-O O-O')
const RECAPTURED_D5 = after('c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5')
const RECAPTURED_D5_LAST = lastMoveOf('c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5')
const BISHOP_HIDE = after('c4 e5 Nc3 Nf6 g3 Nc6 Bg2 Bc5 e3 d6 Nge2 O-O O-O Bf5 d3 Qd7 Re1 Bh3')
const BISHOP_HIDE_LAST = lastMoveOf('c4 e5 Nc3 Nf6 g3 Nc6 Bg2 Bc5 e3 d6 Nge2 O-O O-O Bf5 d3 Qd7 Re1 Bh3')
const QUEEN_SPOILS = after('c4 e5 Nc3 Nf6 g3 d5 cxd5 Qxd5 Nxd5 Nxd5')
const QUEEN_SPOILS_LAST = lastMoveOf('c4 e5 Nc3 Nf6 g3 d5 cxd5 Qxd5 Nxd5 Nxd5')

const SETUP_E5 = 'c4 e5 Nc3 Nf6 g3 Nc6 Bg2 Bc5 e3 d6 Nge2 O-O O-O'
const SETUP_E5_NOTES = {
  0: l('c4 controls d5 without committing a centre pawn.', 'c4 controla d5 sin comprometer un peón central.'),
  2: l('Nc3 develops and adds a second attacker to d5.', 'Cc3 desarrolla y añade un segundo atacante a d5.'),
  4: l('g3 prepares the long-diagonal bishop.', 'g3 prepara el alfil de la gran diagonal.'),
  6: l('Bg2 joins the fight for d5 and e4.', 'Ag2 se une a la lucha por d5 y e4.'),
  8: l('e3 supports a later d4 while keeping the centre flexible.', 'e3 apoya un d4 posterior manteniendo flexible el centro.'),
  10: l('Nge2 develops without blocking the bishop or f-pawn.', 'Cge2 desarrolla sin bloquear el alfil ni el peón f.'),
  12: l('Castle before opening the centre.', 'Enroca antes de abrir el centro.'),
}
const SETUP_E5_THEIR_NOTES = {
  1: l('Black grabs the centre as in a Sicilian, but gives you the extra tempo; Nc3 attacks d5.', 'Las negras toman el centro como en una siciliana, pero te regalan el tiempo extra; Cc3 ataca d5.'),
  3: l('Black develops while keeping flexibility, but delays occupying the centre; g3 prepares the questioning bishop.', 'Las negras desarrollan manteniendo flexibilidad, pero retrasan ocupar el centro; g3 prepara el alfil que hará preguntas.'),
  5: l('Black develops naturally and supports e5, but leaves d5 loose; Bg2 increases the pressure.', 'Las negras desarrollan naturalmente y apoyan e5, pero dejan suelto d5; Ag2 aumenta la presión.'),
  7: l('Black develops actively toward f2, but commits the bishop before castling; e3 calmly supports d4.', 'Las negras desarrollan activamente hacia f2, pero comprometen el alfil antes del enroque; e3 apoya d4 con calma.'),
  9: l('Black protects e5 and opens the c8 bishop, yet stays cramped; Nge2 keeps your position elastic.', 'Las negras protegen e5 y abren el alfil de c8, pero siguen apretadas; Cge2 mantiene elástica tu posición.'),
  11: l('Black secures the king before central tension breaks, but gives you first choice; castle too.', 'Las negras aseguran al rey antes de la tensión central, pero te dejan elegir primero; enroca también.'),
}
const SETUP_C5 = 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 e4 d6 Nge2 e5 d3 Nge7 O-O O-O'
const SETUP_C5_NOTES = {
  0: l('c4 controls d5 from the flank.', 'c4 controla d5 desde el flanco.'),
  2: l('Nc3 develops toward the centre.', 'Cc3 desarrolla hacia el centro.'),
  4: l('g3 prepares the English bishop.', 'g3 prepara el alfil inglés.'),
  6: l('Bg2 controls the long diagonal.', 'Ag2 controla la gran diagonal.'),
  8: l('e4 forms the Botvinnik clamp on d5.', 'e4 forma el cerrojo Botvinnik sobre d5.'),
  10: l('Nge2 keeps the bishop and f-pawn free.', 'Cge2 deja libres el alfil y el peón f.'),
  12: l('d3 completes the solid c4–d3–e4 wall.', 'd3 completa el sólido muro c4–d3–e4.'),
  14: l('Castle, then expand on either flank.', 'Enroca y luego expande en cualquier flanco.'),
}
const SETUP_C5_THEIR_NOTES = {
  1: l('Black copies your flank pressure and contests d4, but mirrors without the move advantage; Nc3 develops first.', 'Las negras copian tu presión lateral y disputan d4, pero imitan sin la iniciativa; Cc3 desarrolla primero.'),
  3: l('Black develops toward d4 and keeps symmetry, yet copies passively; g3 prepares your long-diagonal pressure.', 'Las negras desarrollan hacia d4 y mantienen simetría, pero copian pasivamente; g3 prepara tu presión diagonal.'),
  5: l('Black builds the same fianchetto and delays central conflict; Bg2 meets it on the diagonal.', 'Las negras construyen el mismo fianchetto y retrasan el choque central; Ag2 lo enfrenta en la diagonal.'),
  7: l('Black completes the mirror and controls d4, but still reacts; e4 claims the Botvinnik clamp.', 'Las negras completan el espejo y controlan d4, pero aún reaccionan; e4 instala el cerrojo Botvinnik.'),
  9: l('Black supports …e5 ideas and opens the bishop, but remains behind in space; Nge2 preserves flexibility.', 'Las negras apoyan ideas de …e5 y abren el alfil, pero van atrás en espacio; Cge2 conserva flexibilidad.'),
  11: l('Black grabs central space and mirrors your clamp, yet creates a fixed target; d3 completes your wall.', 'Las negras toman espacio central e imitan tu cerrojo, pero crean un objetivo fijo; d3 completa tu muro.'),
  13: l('Black develops while copying your knight route, but stays reactive; castling finishes first.', 'Las negras desarrollan copiando la ruta de tu caballo, pero siguen reactivas; enrocar termina primero.'),
  15: l('Black castles into the symmetrical structure, but has no independent plan; your extra tempo chooses the break.', 'Las negras enrocan dentro de la simetría, pero no tienen plan propio; tu tiempo extra elige la ruptura.'),
}
const SETUP_NF6 = 'c4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O e4 d6 Nge2 e5 d3'
const SETUP_NF6_NOTES = {
  0: l('c4 controls d5 from the flank.', 'c4 controla d5 desde el flanco.'),
  2: l('Nc3 develops without revealing the centre.', 'Cc3 desarrolla sin revelar el centro.'),
  4: l('g3 answers the fianchetto with your own bishop.', 'g3 responde al fianchetto con tu propio alfil.'),
  6: l('Bg2 contests the long diagonal.', 'Ag2 disputa la gran diagonal.'),
  8: l('e4 builds the Botvinnik clamp when Black stays flexible.', 'e4 construye el cerrojo Botvinnik cuando las negras se mantienen flexibles.'),
  10: l('Nge2 keeps f4 ideas alive.', 'Cge2 mantiene vivas las ideas de f4.'),
  12: l('d3 completes the wall before expansion.', 'd3 completa el muro antes de expandirte.'),
}
const SETUP_NF6_THEIR_NOTES = {
  1: l('Black develops flexibly but makes no central claim; Nc3 develops without revealing yours.', 'Las negras desarrollan flexiblemente, pero no reivindican el centro; Cc3 desarrolla sin revelar el tuyo.'),
  3: l('Black prepares the kingside fianchetto, but gives up immediate central presence; g3 contests the same diagonal.', 'Las negras preparan el fianchetto de rey, pero renuncian a presencia central inmediata; g3 disputa la misma diagonal.'),
  5: l('Black controls d4 from afar yet has no pawn centre; Bg2 challenges the long diagonal.', 'Las negras controlan d4 desde lejos pero no tienen centro de peones; Ag2 desafía la gran diagonal.'),
  7: l('Black castles before committing, but still owes the centre an answer; e4 builds the Botvinnik clamp.', 'Las negras enrocan antes de comprometerse, pero aún deben responder al centro; e4 construye el cerrojo Botvinnik.'),
  9: l('Black supports …e5 while staying compact, but accepts limited space; Nge2 keeps f4 available.', 'Las negras apoyan …e5 manteniéndose compactas, pero aceptan poco espacio; Cge2 deja disponible f4.'),
  11: l('Black finally claims central space, but blocks the g7 bishop; d3 completes your wall before expansion.', 'Las negras por fin toman espacio central, pero bloquean al alfil g7; d3 completa tu muro antes de expandirte.'),
}
const SETUP_E6 = 'c4 e6 Nc3 d5 cxd5 exd5 d4 Nf6 Bg5 Be7 e3'
const SETUP_E6_NOTES = {
  0: l('c4 controls d5 from the flank.', 'c4 controla d5 desde el flanco.'),
  2: l('Nc3 develops and watches d5.', 'Cc3 desarrolla y vigila d5.'),
  4: l('When Black commits …d5, exchange your wing pawn for it.', 'Cuando las negras se comprometen con …d5, cambia tu peón de flanco por él.'),
  6: l('d4 now occupies the centre you provoked open.', 'd4 ocupa ahora el centro que provocaste abrir.'),
  8: l('Bg5 develops with pressure on the knight.', 'Ag5 desarrolla con presión sobre el caballo.'),
  10: l('e3 supports d4 and finishes the solid structure.', 'e3 apoya d4 y completa la estructura sólida.'),
}
const SETUP_E6_THEIR_NOTES = {
  1: l('Black prepares …d5 and keeps a solid centre, but blocks the c8 bishop; Nc3 watches d5.', 'Las negras preparan …d5 y mantienen un centro sólido, pero bloquean al alfil de c8; Cc3 vigila d5.'),
  3: l('Black claims the centre directly, yet lets your flank pawn trade upward; cxd5 accepts the exchange.', 'Las negras toman directamente el centro, pero permiten que tu peón lateral se cambie bien; cxd5 acepta.'),
  5: l('Black restores material and keeps a central pawn, but opens lines; d4 now occupies the middle.', 'Las negras recuperan material y conservan un peón central, pero abren líneas; d4 ocupa ahora el centro.'),
  7: l('Black develops and preserves solidity, but shows the structure; Bg5 pins before the position settles.', 'Las negras desarrollan y conservan solidez, pero muestran su estructura; Ag5 clava antes de que se asiente.'),
  9: l('Black breaks the pin and prepares castling, but defends rather than counterattacks; e3 consolidates your centre.', 'Las negras rompen la clavada y preparan el enroque, pero defienden sin contraatacar; e3 consolida tu centro.'),
}
const SETUP_D5 = 'c4 d5 cxd5 Qxd5 Nc3 Qa5 Nf3 Nf6 d4 c6 Bd2 Bf5 e4'
const SETUP_D5_NOTES = {
  0: l('c4 controls d5 from the flank.', 'c4 controla d5 desde el flanco.'),
  2: l('cxd5 makes the flank pawn exchange itself for a centre pawn.', 'cxd5 hace que el peón de flanco se cambie por uno central.'),
  4: l('Nc3 attacks the exposed queen with development.', 'Cc3 ataca la dama expuesta desarrollando.'),
  6: l('Nf3 develops while Black spends time on the queen.', 'Cf3 desarrolla mientras las negras gastan tiempo con la dama.'),
  8: l('d4 claims the centre while Black’s queen is exposed.', 'd4 ocupa el centro mientras la dama negra está expuesta.'),
  10: l('Bd2 develops and prepares to bother the queen or expand centrally.', 'Ad2 desarrolla y prepara molestar a la dama o expandirse en el centro.'),
  12: l('e4 seizes the broad centre before Black finishes development.', 'e4 toma el centro amplio antes de que las negras completen el desarrollo.'),
}
const SETUP_D5_THEIR_NOTES = {
  1: l('Black answers the flank pawn with the centre, but allows a favourable trade; cxd5 removes it.', 'Las negras responden al peón lateral con el centro, pero permiten un cambio favorable; cxd5 lo elimina.'),
  3: l('Black recovers material with the queen, yet exposes it too early; Nc3 attacks while developing.', 'Las negras recuperan material con la dama, pero la exponen demasiado pronto; Cc3 ataca desarrollando.'),
  5: l('Black keeps the queen active and eyes c3, but spends another move on it; Nf3 develops freely.', 'Las negras mantienen activa la dama y miran c3, pero gastan otra jugada en ella; Cf3 desarrolla gratis.'),
  7: l('Black finally develops while the queen floats, but lags behind; d4 grabs the centre immediately.', 'Las negras por fin desarrollan con la dama flotando, pero van retrasadas; d4 toma el centro de inmediato.'),
  9: l('Black supports the centre and opens the queen retreat, yet remains passive; Bd2 develops with purpose.', 'Las negras apoyan el centro y abren retirada a la dama, pero siguen pasivas; Ad2 desarrolla con propósito.'),
  11: l('Black develops the bishop before …e6, but weakens b7 and lags in castling; e4 takes the centre.', 'Las negras desarrollan el alfil antes de …e6, pero debilitan b7 y retrasan el enroque; e4 toma el centro.'),
}

const ENGLISH_SETUP: Lesson = {
  id: 'english-setup',
  category: 'systems',
  system: 'english',
  level: 1,
  side: 'w',
  title: l('Build the English from move one', 'Construye la Inglesa desde la primera jugada'),
  intro: l(
    'The English changes shape depending on Black’s first answer. Build each version yourself: guided, then from memory, then across the five replies you meet most.',
    'La Inglesa cambia de forma según la primera respuesta negra. Construye tú cada versión: guiada, luego de memoria y después contra las cinco respuestas más habituales.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: SETUP_E5_POS,
          before: SETUP_E5_POS_LAST,
      text: l(
        'English home: Nc3, Bg2, Ne2, king safe — flexible first.',
        'Casa inglesa: Cc3, Ag2, Ce2 y rey seguro: flexible primero.',
      ),
      marks: marks('key', 'c4 d5 e4'),
      arrows: arrows('key', 'g2d5 c3d5'),
    },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'guided', line: SETUP_E5, notes: SETUP_E5_NOTES, theirNotes: SETUP_E5_THEIR_NOTES, text: l('Play the main reversed-Sicilian setup against …e5, guided move by move.', 'Juega la estructura principal de siciliana invertida contra …e5, guiado jugada a jugada.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_E5, notes: SETUP_E5_NOTES, theirNotes: SETUP_E5_THEIR_NOTES, text: l('Now rebuild the …e5 setup from memory.', 'Ahora reconstruye de memoria la estructura contra …e5.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'guided', line: SETUP_C5, notes: SETUP_C5_NOTES, theirNotes: SETUP_C5_THEIR_NOTES, text: l('Black copies with …c5. Follow the guided Botvinnik setup.', 'Las negras copian con …c5. Sigue la estructura Botvinnik guiada.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_C5, notes: SETUP_C5_NOTES, theirNotes: SETUP_C5_THEIR_NOTES, text: l('Repeat the symmetrical English setup from memory.', 'Repite de memoria la estructura de la Inglesa simétrica.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_NF6, notes: SETUP_NF6_NOTES, theirNotes: SETUP_NF6_THEIR_NOTES, text: l('Black starts with flexible …Nf6. From memory, answer the fianchetto plan.', 'Las negras empiezan con el flexible …Cf6. De memoria, responde al plan de fianchetto.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_E6, notes: SETUP_E6_NOTES, theirNotes: SETUP_E6_THEIR_NOTES, text: l('Black chooses …e6 and …d5. From memory, exchange and occupy the centre.', 'Las negras eligen …e6 y …d5. De memoria, cambia y ocupa el centro.') },
    { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'w', mode: 'recall', line: SETUP_D5, notes: SETUP_D5_NOTES, theirNotes: SETUP_D5_THEIR_NOTES, text: l('Black plays …d5 immediately. From memory, punish the early queen recapture.', 'Las negras juegan …d5 inmediatamente. De memoria, castiga la recaptura temprana de dama.') },
    {
      kind: 'concept',
      fen: BOTVINNIK,
      text: l(
        'Five shapes: c4 always, then adapt to Black’s centre.',
        'Cinco formas: c4 siempre, luego adapta al centro negro.',
      ),
      marks: marks('key', 'c4 d3 e4 d5'),
      arrows: arrows('plan', 'f2f4 b2b4'),
    },
  ],
}


export const ENGLISH_INFO: SystemInfo = {
  id: 'english',
  side: 'w',
  family: 'white-flank',
  name: { en: 'English Opening', es: 'Apertura Inglesa' },
  tagline: {
    en: 'A flexible reversed Sicilian built around d5',
    es: 'Una siciliana invertida y flexible construida alrededor de d5',
  },
}

export const ENGLISH: Lesson[] = [
  ENGLISH_SETUP,
  {
    id: 'english-1',
    category: 'systems',
    system: 'english',
    level: 2,
    side: 'w',
    title: l('The English: control without commitment', 'La Inglesa: control sin compromiso'),
    intro: l(
      'The English attacks the centre from the flank. Learn why d5 matters, why ...e5 is a reversed Sicilian, and how the flexible setups fit together.',
      'La Inglesa ataca el centro desde el flanco. Aprende por qué importa d5, por qué ...e5 es una siciliana invertida y cómo encajan las estructuras flexibles.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: START,
          before: START_LAST,
        text: l(
          'c4 controls the centre; d5 is the million-dollar square.',
          'c4 controla el centro; d5 es la casilla millonaria.',
        ),
        arrows: arrows('key', 'c4d5'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: D5_FIGHT,
          before: D5_FIGHT_LAST,
        text: l('Answer with the thematic central capture — trade your wing pawn for theirs.', 'Responde con la captura central temática: cambia tu peón de ala por el suyo.'),
        moves: uci(D5_FIGHT, 'cxd5'),
        why: l(
          'cxd5 is the English working as intended: your wing pawn exchanges itself for a central pawn. Black must now justify the recapture while White keeps developing.',
          'cxd5 es la Inglesa funcionando: tu peón de flanco se cambia por un peón central. Las negras deben justificar la recaptura mientras las blancas siguen desarrollando.',
        ),
        arrows: arrows('key', 'c4d5'),
      },
      {
        kind: 'puzzle',
        fen: RECAPTURED_D5,
          before: RECAPTURED_D5_LAST,
        text: l('Finish the fianchetto — the bishop joins the central conversation at once.', 'Completa el fianchetto: el alfil se une enseguida a la conversación central.'),
        moves: uci(RECAPTURED_D5, 'Bg2'),
        why: l(
          'Bg2! finishes the fianchetto and immediately attacks d5 from the long diagonal. The English works because every piece joins the same central conversation.',
          '¡Ag2! completa el fianchetto y ataca d5 desde la gran diagonal. La Inglesa funciona porque cada pieza entra en la misma conversación central.',
        ),
        arrows: arrows('key', 'f1g2 g2d5'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'concept',
        fen: 'r1bqkb1r/ppp2ppp/1nn5/4p3/8/2N2NP1/PP1PPPBP/R1BQK2R w KQkq - 4 7',
        text: l(
          'd5 fight won: Bg2 keeps the pressure alive.',
          'Lucha por d5 ganada: Ag2 mantiene la presión.',
        ),
        arrows: arrows('key', 'f1g2 g2d5'),
        marks: marks('key', 'd5'),
      },
    ],
  },
  {
    id: 'english-2',
    category: 'systems',
    system: 'english',
    level: 3,
    side: 'w',
    title: l('Reversed Sicilian middlegames', 'Medios juegos de siciliana invertida'),
    intro: l(
      'Now turn the flexible opening into a middlegame: central breaks, queenside expansion, the d5 outpost and careful treatment of your fianchetto bishop.',
      'Ahora convierte la apertura flexible en medio juego: rupturas centrales, expansión en el flanco de dama, puesto de d5 y cuidado del alfil fianchettado.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: CENTRAL_D4,
          before: CENTRAL_D4_LAST,
        text: l(
          'Reversed Sicilian: the extra tempo opens lines — strike in the centre first.',
          'Siciliana invertida: el tempo extra abre líneas: golpea primero en el centro.',
        ),
        arrows: arrows('plan', 'd2d4'),
        marks: marks('key', 'e8 d4'),
      },
      {
        kind: 'puzzle',
        fen: CENTRAL_D4,
          before: CENTRAL_D4_LAST,
        text: l('Strike before Black castles and completes the reversed-Sicilian setup.', 'Golpea antes de que las negras enroquen y completen su siciliana invertida.'),
        moves: uci(CENTRAL_D4, 'd4'),
        why: l(
          'd4 challenges e5 while Black’s king is still on e8. If the centre opens, every developed white piece gains scope and Black’s active bishops become targets.',
          'd4 desafía e5 con el rey negro aún en e8. Si el centro se abre, todas las piezas blancas desarrolladas ganan alcance y los alfiles negros activos se vuelven objetivos.',
        ),
        arrows: arrows('key', 'd2d4'),
        marks: marks('key', 'e8'),
      },
      {
        kind: 'puzzle',
        fen: EXPAND,
          before: EXPAND_LAST,
        text: l('Use your prepared lever before Black finishes copying the setup.', 'Usa tu palanca preparada antes de que las negras terminen de copiar la estructura.'),
        moves: uci(EXPAND, 'b4'),
        why: l(
          'b4 is the point of Rb1 and a3. Black must exchange, retreat, or allow b5; each answer gives White a file, a central grip, or more queenside space.',
          'b4 es la idea de Tb1 y a3. Las negras deben cambiar, retroceder o permitir b5; cada respuesta da a las blancas columna, control central o más espacio.',
        ),
        arrows: arrows('key', 'b2b4'),
      },
      {
        kind: 'puzzle',
        fen: BB4,
          before: BB4_LAST,
        text: l('Black pins the knight — seize the central square anyway.', 'Negras clava al caballo: ocupa igualmente la casilla central.'),
        moves: uci(BB4, 'Nd5'),
        why: l(
          'Nd5 ignores the pin because the knight itself becomes the threat. It attacks b4, eyes c7 and asks Black whether the bishop sortie achieved anything at all.',
          'Cd5 ignora la clavada porque el propio caballo se convierte en amenaza. Ataca b4, mira c7 y pregunta si la salida del alfil logró algo.',
        ),
        arrows: arrows('threat', 'd5b4 d5c7'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: BISHOP_HIDE,
          before: BISHOP_HIDE_LAST,
        text: l('Preserve the monster bishop — keep the long diagonal alive.', 'Conserva al alfil monstruo: mantén viva la diagonal larga.'),
        moves: uci(BISHOP_HIDE, 'Bh1'),
        why: l(
          'Bh1! looks humble but keeps the long-diagonal bishop alive. Black spent two moves preparing a trade and leaves with nothing while your pressure remains.',
          '¡Ah1! parece humilde pero mantiene vivo al alfil de la gran diagonal. Las negras gastaron dos jugadas preparando un cambio y se quedan sin nada mientras tu presión sigue.',
        ),
        arrows: arrows('key', 'g2h1 h1b7'),
        marks: marks('key', 'g2'),
      },
      {
        kind: 'concept',
        fen: 'r4rk1/pppq1pp1/1bnp1n2/4p2p/2P5/2NPP1Pb/PP1BNP1P/R2QR1KB w - - 2 12',
        text: l(
          'Bh1 saves the bishop: g2 monster survives.',
          'Ah1 salva al alfil: el monstruo de g2 sobrevive.',
        ),
        arrows: arrows('key', 'g2h1 h1b7'),
        marks: marks('key', 'g2'),
      },
    ],
  },
  {
    id: 'english-3',
    category: 'systems',
    system: 'english',
    level: 4,
    side: 'w',
    title: l('English traps and tactical control', 'Trampas y control táctico en la Inglesa'),
    intro: l(
      'The English punishes automatic chess: careless recaptures on d5, premature pawn thrusts and blind copying all run into concrete tactical shots.',
      'La Inglesa castiga el ajedrez automático: recapturas descuidadas en d5, avances prematuros y copias ciegas chocan con golpes tácticos concretos.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('c4 e5 Nc3 Nf6 g3 d5 cxd5'),
          before: lastMoveOf('c4 e5 Nc3 Nf6 g3 d5 cxd5'),
        text: l(
          'Control first: d5 and e4 — tactics follow geometry.',
          'Control primero: d5 y e4; la táctica sigue a la geometría.',
        ),
        arrows: arrows('threat', 'c3d5'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: QUEEN_TRAP,
          before: QUEEN_TRAP_LAST,
        text: l('The queen recaptured blindly — punish her with the knight capture.', 'La dama recapturó a ciegas: castígala con la captura de caballo.'),
        moves: uci(QUEEN_TRAP, 'Nxd5'),
        why: l(
          'Nxd5 wins the queen: recapture only trades queen for knight. d5 is the English square — your pieces aimed there first.',
          'Cxd5 gana la dama: recapturar solo cambia dama por caballo. d5 es la casilla inglesa: tus piezas apuntaban ahí primero.',
        ),
        arrows: arrows('key', 'c3d5'),
      },
      {
        kind: 'puzzle',
        fen: OVEREXTENDED,
          before: OVEREXTENDED_LAST,
        text: l('The pawn push came — jump beside it and keep the threats alive.', 'Vino el avance de peón: salta a su lado y mantén las amenazas vivas.'),
        moves: uci(OVEREXTENDED, 'Ng5'),
        why: l(
          'Ng5 steps aside but attacks e4 and keeps tactical threats alive. Black’s pawn is overextended, not strong, and d3 or Nc3 pressure comes next.',
          'Cg5 se aparta pero ataca e4 y mantiene amenazas tácticas. El peón negro está sobreextendido, no fuerte, y d3 o la presión de Cc3 llegarán después.',
        ),
        arrows: arrows('threat', 'g5e4'),
        marks: marks('weak', 'e4'),
      },
      {
        kind: 'puzzle',
        fen: OVER_D5,
          before: OVER_D5_LAST,
        text: l('Remove the support in the centre — the pawn stays exposed.', 'Elimina el apoyo en el centro: el peón queda expuesto.'),
        moves: uci(OVER_D5, 'cxd5'),
        why: l(
          'cxd5 wins the central battle. The e4 pawn remains exposed, and Black’s knight will be driven into passive squares after the recapture.',
          'cxd5 gana la batalla central. El peón e4 sigue expuesto y el caballo negro será llevado a casillas pasivas tras la recaptura.',
        ),
        arrows: arrows('key', 'c4d5'),
        marks: marks('weak', 'e4 d5'),
      },
      {
        kind: 'puzzle',
        fen: B5_BLUNDER,
          before: B5_BLUNDER_LAST,
        text: l('Black copied the push — simply take the pawn his flank forgot.', 'Negras copió el avance: toma sin más el peón que su flanco olvidó.'),
        moves: uci(B5_BLUNDER, 'cxb5'),
        why: l(
          'cxb5 simply takes the pawn because Black forgot the flank pawn’s influence. In the English, “free” wing space often costs material or opens lines against you.',
          'cxb5 simplemente toma el peón porque las negras olvidaron la influencia del peón de flanco. En la Inglesa, el espacio “gratis” suele costar material o abrir líneas en tu contra.',
        ),
        arrows: arrows('key', 'c4b5'),
        marks: marks('weak', 'b5'),
      },
      {
        kind: 'puzzle',
        fen: QUEEN_SPOILS,
          before: QUEEN_SPOILS_LAST,
        text: l('Queen won for a knight — use it with a double attack.', 'Dama ganada por un caballo: úsala con un doble ataque.'),
        moves: uci(QUEEN_SPOILS, 'Qb3'),
        why: l(
          'Qb3! develops with a double attack on d5 and b7. After winning queen for knight, active piece play prevents Black from organizing a defence.',
          '¡Db3! desarrolla con doble ataque a d5 y b7. Tras ganar dama por caballo, el juego activo impide que las negras organicen la defensa.',
        ),
        arrows: [...arrows('key', 'd1b3'), ...arrows('threat', 'b3d5 b3b7')],
        marks: marks('weak', 'd5 b7'),
      },
      {
        kind: 'concept',
        fen: 'rnb1kb1r/ppp3pp/1n6/4pp2/8/1Q4PB/PP1PPP1P/R1B1K1NR w KQkq - 0 8',
        text: l(
          'Control paid: queen won, lead in hand.',
          'Control pagado: dama ganada, ventaja en mano.',
        ),
        arrows: [...arrows('key', 'd1b3'), ...arrows('threat', 'b3d5 b3b7')],
        marks: marks('weak', 'd5 b7'),
      },
    ],
  },
]
