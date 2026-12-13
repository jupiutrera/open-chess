import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: standard Grünfeld Exchange theory (Bc4/Ne2 classical and Nf3 lines), the
// 4.Bg5/5.Bg5 anti-Grünfeld systems, and the Russian System for White's move orders. Text is original.

export const GRUNFELD_INFO: SystemInfo = {
  id: 'grunfeld',
  side: 'b',
  family: 'vs-d4',
  name: { en: 'The Grünfeld Defence', es: 'La defensa Grünfeld' },
  tagline: { en: 'Give White the centre, then take it apart with …c5 and the g7 bishop', es: 'Cede el centro a las blancas y luego desmóntalo con …c5 y el alfil de g7' },
}

const RUSSIAN_QB3 = after('d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3')
const RUSSIAN_QB3_LAST = lastMoveOf('d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3')
const PREMATURE_E5 = after('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 O-O Ne2')
const PREMATURE_E5_LAST = lastMoveOf('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 O-O Ne2')
const E5_BREAK = after('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O O-O')
const E5_BREAK_LAST = lastMoveOf('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O O-O')
const CASTLE_FIRST = after('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3')
const CASTLE_FIRST_LAST = lastMoveOf('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3')

const START = after('')
const START_LAST = lastMoveOf('')
const GR_MAIN = 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O'
const GR_MAIN_NOTES = {
  1: l("Develop the knight and wait.", "Desarrolla el caballo y espera."),
  3: l('Prepare the fianchetto before touching the centre. The g7 bishop is the soul of the whole defence.', 'Prepara el fianchetto antes de tocar el centro. El alfil de g7 es el alma de toda la defensa.'),
  5: l('Strike with …d5! This is the Grünfeld: you attack the centre White just built instead of mirroring it.', '¡Golpea con …d5! Esto es la Grünfeld: atacas el centro que las blancas acaban de construir en vez de copiarlo.'),
  7: l("Recapture with the knight.", "Recaptura con el caballo. Dejas encantado que las blancas construyan un gran centro: será tu objetivo, no tu miedo."),
  9: l('Trade the knight before it is kicked. …Nxc3 doubles White’s c-pawns and leaves the centre rigid and attackable.', 'Cambia el caballo antes de que lo expulsen. …Cxc3 dobla los peones c blancos y deja el centro rígido y atacable.'),
  11: l("The bishop lands on g7 and stares at d4 and c3.", "El alfil llega a g7 y mira a d4 y c3."),
  13: l('Hit the centre at once with …c5. The Grünfeld never admires the enemy pawn mass — it attacks it.', 'Golpea el centro de inmediato con …c5. La Grünfeld nunca admira la masa de peones rival: la ataca.'),
  15: l('Add the knight to the attack on d4. Every piece you develop should question White’s centre.', 'Suma el caballo al ataque sobre d4. Cada pieza que desarrollas debe interrogar al centro blanco.'),
  17: l('Castle now — your king must be safe before the centre opens. Then …Bg4, …cxd4 and …Qa5 ideas keep pressing.', 'Enroca ahora: tu rey debe estar seguro antes de que el centro se abra. Luego …Ag4, …cxd4 y …Da5 siguen presionando.'),
}
const GR_MAIN_THEIR_NOTES = {
  0: l('White claims central space with the queen pawn, inviting a classical battle; your …Nf6 stays flexible.', 'Las blancas toman espacio central con el peón de dama e invitan a una batalla clásica; tu …Cf6 sigue flexible.'),
  2: l('White supports d5 ideas and grabs space, but commits the c-pawn early; your …g6 builds the fianchetto undisturbed.', 'Las blancas apoyan ideas de d5 y ganan espacio, pero comprometen pronto el peón c; tu …g6 construye el fianchetto tranquilo.'),
  4: l('White develops and defends d5, but blocks the c-pawn’s defender; your …d5! challenges everything at once.', 'Las blancas desarrollan y defienden d5, pero bloquean al defensor del peón c; tu …d5! lo desafía todo a la vez.'),
  6: l('White wins a tempo trading toward the centre, but helps your knight centralise; your …Nxd5 accepts the gift.', 'Las blancas ganan tiempo cambiando hacia el centro, pero ayudan a centralizar tu caballo; tu …Cxd5 acepta el regalo.'),
  8: l("White builds the ideal centre with e4 and kicks your knight, but the pawn mass is rigid.", "Las blancas construyen el centro ideal con e4 y expulsan tu caballo, pero la masa de peones es rígida."),
  10: l("White recaptures toward the centre and keeps the big pawn chain, yet c3 and d4 become fixed targets.", "Las blancas recapturan hacia el centro y conservan la gran cadena, pero c3 y d4 quedan como objetivos fijos."),
  12: l('White develops the bishop actively and eyes f7, but does nothing to defend d4; your …c5 hits the base immediately.', 'Las blancas desarrollan el alfil activamente y miran f7, pero no defienden d4; tu …c5 golpea la base de inmediato.'),
  14: l('White develops the knight to e2 to hold d4, but it is passive there; your …Nc6 piles onto the target.', 'Las blancas desarrollan el caballo a e2 para sostener d4, pero allí es pasivo; tu …Cc6 carga sobre el objetivo.'),
  16: l("White finishes the classical setup and protects d4 again, but every piece is tied to defence.", "Las blancas completan la estructura clásica y protegen otra vez d4, pero cada pieza queda atada a la defensa."),
}
const GR_BG5 = 'd4 Nf6 c4 g6 Nc3 d5 Bg5 Ne4 Nxe4 dxe4 Qd2 c5 e3 Bg7'
const GR_BG5_NOTES = {
  1: l('Same first move. The Grünfeld answer does not depend on White’s fourth move.', 'La misma primera jugada. La respuesta Grünfeld no depende de la cuarta jugada blanca.'),
  3: l('Fianchetto preparation as usual. The shell is the same whatever White chooses.', 'Preparación del fianchetto como siempre. La coraza es la misma elija lo que elija el rival.'),
  5: l('Play …d5 anyway. Bg5 pins nothing yet — the challenge stands.', 'Juega …d5 igualmente. Ag5 aún no clava nada: el desafío se mantiene.'),
  7: l('Counter-attack the bishop with …Ne4!. The Grünfeld never defends passively — it asks questions back.', 'Contraataca el alfil con …Ce4!. La Grünfeld nunca defiende pasivamente: devuelve preguntas.'),
  9: l('Recapture with the pawn and keep a foothold in the centre. The doubled e-pawn is active, not weak.', 'Recaptura con el peón y mantén un punto de apoyo central. El peón e doblado es activo, no débil.'),
  11: l('Hit the centre with …c5 before White consolidates. The recipe survives every move order.', 'Golpea el centro con …c5 antes de que las blancas consoliden. La receta sobrevive a todo orden de jugadas.'),
  13: l('Finish the fianchetto. The bishop belongs on g7 even when it arrives late — now d4 is under fire.', 'Completa el fianchetto. El alfil pertenece a g7 aunque llegue tarde: ahora d4 está bajo fuego.'),
}
const GR_BG5_THEIR_NOTES = {
  0: l('White claims central space with the queen pawn; your …Nf6 stays flexible.', 'Las blancas toman espacio central con el peón de dama; tu …Cf6 sigue flexible.'),
  2: l('White grabs queenside space with c4; your …g6 builds the fianchetto undisturbed.', 'Las blancas ganan espacio lateral con c4; tu …g6 construye el fianchetto tranquilo.'),
  4: l('White develops and defends the centre; your …d5! challenges it anyway — that is the Grünfeld spirit.', 'Las blancas desarrollan y defienden el centro; tu …d5! lo desafía igualmente: ese es el espíritu Grünfeld.'),
  6: l('White tries the anti-Grünfeld Bg5, pinning nothing yet but avoiding the exchange; your …Ne4! counter-attacks.', 'Las blancas intentan el anti-Grünfeld Ag5, sin clavar nada aún pero evitando el cambio; tu …Ce4! contraataca.'),
  8: l('White accepts the trade and wins your knight’s tempi, but concedes the centre foothold; your …dxe4 recaptures with activity.', 'Las blancas aceptan el cambio y ganan los tiempos de tu caballo, pero ceden el punto central; tu …dxe4 recaptura con actividad.'),
  10: l('White defends d4 with the queen and prepares long castling, but lags in development; your …c5 strikes first.', 'Las blancas defienden d4 con la dama y preparan el enroque largo, pero van atrasadas; tu …c5 golpea primero.'),
  12: l("White supports the centre and opens the bishop, yet the king is still central.", "Las blancas apoyan el centro y abren el alfil, pero el rey sigue central."),
}
const GR_NF3 = 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 Nf3 Bg7 e3 O-O Bc4 Nb6 Bb3'
const GR_NF3_NOTES = {
  1: l('Develop the knight first, as always in this defence.', 'Desarrolla primero el caballo, como siempre en esta defensa.'),
  3: l('The fianchetto preparation never changes. g6 comes before the central fight.', 'La preparación del fianchetto nunca cambia. g6 llega antes de la lucha central.'),
  5: l('Challenge with …d5. If White avoids e4, the fight is slower but the idea is identical.', 'Desafía con …d5. Si las blancas evitan e4, la lucha es más lenta pero la idea idéntica.'),
  7: l('Take the centre with the knight. From d5 it eyes c3, e3 and the whole queenside.', 'Toma el centro con el caballo. Desde d5 mira c3, e3 y todo el flanco de dama.'),
  9: l('Complete the fianchetto now. White chose a quiet setup, so the bishop comes with no rush but full effect.', 'Completa ahora el fianchetto. Las blancas eligieron una estructura tranquila, así que el alfil llega sin prisa pero con pleno efecto.'),
  11: l("Castle now. Your shell is complete and …c5 is coming next — the centre White avoided is now yours to.", "Enroca ahora. Tu coraza está completa y viene …c5: el centro que las blancas evitaron ahora es tuyo para golpearlo."),
  13: l("When Bc4 attacks the knight, retreat to b6 and counter-attack the bishop.", "Cuando Ac4 ataca al caballo, retírate a b6 y contraataca al alfil."),
}
const GR_NF3_THEIR_NOTES = {
  0: l('White claims central space with the queen pawn; your …Nf6 stays flexible.', 'Las blancas toman espacio central con el peón de dama; tu …Cf6 sigue flexible.'),
  2: l('White grabs queenside space with c4; your …g6 builds the fianchetto undisturbed.', 'Las blancas ganan espacio lateral con c4; tu …g6 construye el fianchetto tranquilo.'),
  4: l('White develops and defends the centre; your …d5! challenges it anyway.', 'Las blancas desarrollan y defienden el centro; tu …d5! lo desafía igualmente.'),
  6: l('White trades toward the centre as in the main line, but then declines e4; your …Nxd5 centralises for free.', 'Las blancas cambian hacia el centro como en la línea principal, pero luego renuncian a e4; tu …Cxd5 centraliza gratis.'),
  8: l('White develops quietly and keeps the pieces flexible, but yields the central battle; your …Bg7 finishes the shell.', 'Las blancas desarrollan en silencio y mantienen las piezas flexibles, pero ceden la batalla central; tu …Ag7 completa la coraza.'),
  10: l('White supports the centre with e3 and opens the bishop’s road; your castling comes first.', 'Las blancas apoyan el centro con e3 y abren el camino al alfil; tu enroque viene primero.'),
  12: l('White develops with tempo and attacks your knight, but exposes the bishop to …Nb6; your retreat is a counter-punch.', 'Las blancas desarrollan con tiempo y atacan tu caballo, pero exponen el alfil a …Cb6; tu retirada es un contragolpe.'),
  14: l('White saves the bishop and keeps a compact position, but has spent two moves on it; you complete development first.', 'Las blancas salvan el alfil y mantienen posición compacta, pero gastaron dos tiempos en él; tú completas primero el desarrollo.'),
}

const GRUNFELD_SETUP: Lesson = {
  id: 'grunfeld-setup',
  category: 'systems',
  system: 'grunfeld',
  level: 1,
  side: 'b',
  title: l('Build the Grünfeld from move one', 'Construye la Grünfeld desde la primera jugada'),
  intro: l(
    'Do not just recognise the Grünfeld — play it. Hand White the centre with …d5 and …Nxc3, then tear it down with …c5, the g7 bishop and piece pressure. Build it by hand against every move order.',
    'No reconozcas solo la Grünfeld: juégala. Entrega el centro con …d5 y …Cxc3 y luego derríbalo con …c5, el alfil de g7 y la presión de piezas. Constrúyela a mano contra cada orden de jugadas.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(GR_MAIN),
          before: lastMoveOf(GR_MAIN),
      text: l("This is the Grünfeld shell, White owns a proud centre on d4, c3 and e4.", "Esta es la coraza Grünfeld, las blancas poseen un orgulloso centro en d4."),
      arrows: [...arrows('threat', 'g7d4 c5d4 c6d4'), ...arrows('route', 'f8g7')],
      marks: [marks('key', 'd4')[0], marks('key', 'g7')[0]],
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: GR_MAIN, notes: GR_MAIN_NOTES, theirNotes: GR_MAIN_THEIR_NOTES, text: l("Play the whole Exchange Grünfeld against the classical setup.", "Juega toda la Grünfeld de cambio contra la estructura clásica.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: GR_MAIN, notes: GR_MAIN_NOTES, theirNotes: GR_MAIN_THEIR_NOTES, text: l('Now from memory. Same shell, same timing, no arrows.', 'Ahora de memoria. Misma coraza, misma sincronización, sin flechas.') },
    
    
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: GR_BG5, notes: GR_BG5_NOTES, theirNotes: GR_BG5_THEIR_NOTES, text: l("White avoids the exchange with an early Bg5.", "Las blancas evitan el cambio con un Ag5 temprano.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: GR_BG5, notes: GR_BG5_NOTES, theirNotes: GR_BG5_THEIR_NOTES, text: l("The Bg5 anti-Grünfeld from memory.", "El anti-Grünfeld Ag5 de memoria.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: GR_NF3, notes: GR_NF3_NOTES, theirNotes: GR_NF3_THEIR_NOTES, text: l("White stays quiet with Nf3 and Bc4.", "Las blancas juegan tranquilo con Cf3 y Ac4.") },
    {
      kind: 'concept',
      fen: after(GR_MAIN),
          before: lastMoveOf(GR_MAIN),
      text: l("You have built the same defence three ways.", "Has construido la misma defensa de tres maneras."),
      marks: [marks('key', 'g7')[0], marks('key', 'c5')[0], marks('key', 'd4')[0]],
      arrows: arrows('plan', 'c5d4 f6g4 d8a5'),
    },
  ],
}

export const GRUNFELD: Lesson[] = [
  GRUNFELD_SETUP,
  {
    id: 'grunfeld-plans',
    category: 'systems',
    system: 'grunfeld',
    level: 2,
    side: 'b',
    title: l('Tear down the centre', 'Derriba el centro'),
    intro: l(
      'White has the centre you gave them. Now collect the bet: attack d4 with …c5 and …Nc6, pin with …Bg4, and meet every central push with a counter-punch.',
      'Las blancas tienen el centro que les regalaste. Ahora cobra la apuesta: ataca d4 con …c5 y …Cc6, clava con …Ag4 y responde a cada avance central con un contragolpe.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5'),
          before: lastMoveOf('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5'),
        text: l("…c5 is the first hammer blow.", "…c5 es el primer martillazo."),
        arrows: [...arrows('plan', 'c7c5'), ...arrows('threat', 'c5d4 g7c3')],
        marks: marks('key', 'd4'),
      },
      
      
      {
        kind: 'puzzle',
        fen: CASTLE_FIRST,
          before: CASTLE_FIRST_LAST,
        text: l("Finish the shell in the right order, secure the king.", "Completa la coraza en el orden correcto."),
        moves: uci(CASTLE_FIRST, 'O-O O-O Bg4'),
        why: l("Castling first matters: the centre can open at any moment, and your king must not be in it.", "Enrocar primero importa: el centro puede abrirse en cualquier momento y tu rey no debe estar dentro."),
        arrows: [...arrows('key', 'c8g4'), ...arrows('threat', 'g4e2')],
        marks: marks('key', 'd4'),
      },
      {
        kind: 'concept',
        fen: RUSSIAN_QB3,
          before: RUSSIAN_QB3_LAST,
        text: l("Active answer: return the pawn on your terms, never passive …e6.", "Respuesta activa: devuelve el peón en tus términos, nunca …e6 pasivo."),
        arrows: [...arrows('threat', 'b3d5 b3b7'), ...arrows('plan', 'd5c4')],
        marks: [marks('weak', 'd5')[0], marks('weak', 'b7')[0]],
      },
      {
        kind: 'puzzle',
        fen: RUSSIAN_QB3,
          before: RUSSIAN_QB3_LAST,
        text: l("Meet the Russian queen sortie actively, release the pawn.", "Responde a la salida de dama rusa activamente."),
        moves: uci(RUSSIAN_QB3, 'dxc4 Qxc4 O-O'),
        why: l("…dxc4! looks like surrender but is the book answer: White’s queen recaptures offside, and after …O-O you hit back with …b6, …Bb7 or …c5 with full development.", "¡…dxc4! parece rendición pero es la respuesta de manual: la dama blanca recaptura fuera de juego y tras …O-O contraatacas con …b6, …Ab7 o …c5 con pleno desarrollo."),
        arrows: [...arrows('key', 'd5c4'), ...arrows('plan', 'e8g8')],
        marks: marks('key', 'c4'),
      },
      {
        kind: 'concept',
        fen: after("dxc4 Qxc4 O-O e4 a6 Qb3", RUSSIAN_QB3),
          before: lastMoveOf('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 Nf3 Bg7 e3 O-O Bc4 Nb6 Bb3'),
        text: l("When White skips e4, your plan adapts, not dies, …c5 still hits d4.", "Cuando las blancas omiten e4, tu plan se adapta, no muere, …c5 sigue golpeando d4."),
        arrows: [...arrows('plan', 'c7c5 b6c4'), ...arrows('threat', 'g7b2')],
        marks: marks('key', 'g7'),
      },
    ],
  },
  {
    id: 'grunfeld-traps',
    category: 'systems',
    system: 'grunfeld',
    level: 3,
    side: 'b',
    title: l('Timing tricks and greedy pawns', 'Trucos de sincronización y peones codiciosos'),
    intro: l(
      'The Grünfeld punishes both ways: mistimed breaks lose your pawns, and greedy grabs by White lose their centre. Learn which side of the timing you are on.',
      'La Grünfeld castiga en ambos sentidos: las rupturas a destiempo pierden tus peones, y las capturas codiciosas blancas pierden su centro. Aprende de qué lado de la sincronización estás.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: PREMATURE_E5,
          before: PREMATURE_E5_LAST,
        text: l("The dream move is …e5 — one pawn hitting the whole centre.", "La jugada soñada es …e5: un peón golpeando todo el centro."),
        arrows: [...arrows('plan', 'e7e5'), ...arrows('key', 'b8c6')],
        marks: marks('key', 'e5'),
      },
      
      {
        kind: 'puzzle',
        fen: E5_BREAK,
          before: E5_BREAK_LAST,
        text: l("Prepare quietly, keep the centre intact.", "Prepara con calma y guarda el centro."),
        moves: uci(E5_BREAK, 'b6 Qd2 Bb7'),
        why: l("…b6! prepares Bb7 and keeps the centre intact. The premature …e5 loses time — patience guards d5.", "¡…b6! prepara Ab7 y mantiene intacto el centro. El …e5 prematuro pierde tiempo: la paciencia guarda d5."),
        arrows: [...arrows('key', 'b7b6'), ...arrows('route', 'c8b7 b7g2')],
        marks: marks('key', 'd5'),
      },
      
      
      {
        kind: 'puzzle',
        fen: after('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 Nf3 Bg7 e3 O-O Bc4 Nb6 O-O'),
          before: lastMoveOf('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 Nf3 Bg7 e3 O-O Bc4 Nb6 O-O'),
        text: l("Seize the space they abandoned, then develop with pressure.", "Toma el espacio que abandonaron y desarrolla con presión."),
        moves: uci(after('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 Nf3 Bg7 e3 O-O Bc4 Nb6 O-O'), 'Nxc4 h3 c5'),
        why: l("…Nxc4! wins the bishop and opens the game for Black’s pieces. Then …c5 follows, attacking d4 the Grünfeld way.", "¡…Cxc4! gana el alfil y abre el juego para las piezas negras. Luego …c5 ataca d4 al estilo Grünfeld."),
        arrows: [...arrows('plan', 'b6c4'), ...arrows('threat', 'c5d4 c6d4 g7d4')],
        marks: marks('key', 'd4'),
      },
      {
        kind: 'concept',
        fen: after("Nxc4 h3 c5 dxc5 Bxc3 bxc3", after('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 Nf3 Bg7 e3 O-O Bc4 Nb6 O-O')),
          before: lastMoveOf('d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O O-O'),
        text: l("The mature Grünfeld position, every black piece will join the siege.", "La posición Grünfeld madura, cada pieza negra se unirá al asedio."),
        arrows: [...arrows('plan', 'd8a5 c8g4 f8d8'), ...arrows('threat', 'a5c3')],
        marks: [marks('key', 'd4')[0], marks('weak', 'c3')[0]],
      },
    ],
  },
]
