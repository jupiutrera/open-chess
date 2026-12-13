import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Matthias Wahls and Karsten Müller, The Modern Scandinavian (structures,
// repertoire move orders and the Viking centre); Tim Sawyer's Scandinavian repertoire material
// for the queen traps and anti-greed tactics. Text is original.

export const SCANDINAVIAN_INFO: SystemInfo = {
  id: 'scandinavian',
  side: 'b',
  family: 'vs-e4',
  name: { en: 'The Scandinavian', es: 'La Escandinava' },
  tagline: {
    en: 'Accept the central trade, develop fast — never grab greedily',
    es: 'Acepta el cambio central, desarrolla rápido y nunca captures con avaricia',
  },
}

const START = after('')
const START_LAST = lastMoveOf('')

const SC_MAIN = 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6'
const SC_MAIN_NOTES = {
  1: l('Challenge e4 immediately. You offer a central trade, not a pawn hunt: the point is fast, open development.', 'Desafía e4 de inmediato. Ofreces un cambio central, no una caza de peones: la clave es un desarrollo rápido y abierto.'),
  3: l("Recapture centrally. The queen comes out early, but only White’s next few tempi can tell whether that is a real.", "Recaptura en el centro."),
  5: l('Retreat to a5, not home. The queen leaves the centre, stays active, and no longer blocks your minor pieces.', 'Retira la dama a a5, no a casa. Sale del centro, sigue activa y ya no bloquea a tus piezas menores.'),
  7: l('Develop the knight and attack e4. The answer to White’s lead is more development, not fearful defence.', 'Desarrolla el caballo y ataca e4. La respuesta a la ventaja de desarrollo blanca es más desarrollo, no defensa temerosa.'),
  9: l('Play c6 before e6. It controls d5 and opens the a5–c7 diagonal, so the queen always has a retreat.', 'Juega c6 antes que e6. Controla d5 y abre la diagonal a5–c7, de modo que la dama siempre tenga retirada.'),
  11: l('Bring the bishop outside the pawn chain before playing …e6. Active pieces are the bargain you chose on move one.', 'Saca el alfil fuera de la cadena antes de …e6. Las piezas activas son el trato que elegiste en la primera jugada.'),
  13: l('Now close the structure with …e6. The king is closer to castling and your centre is compact.', 'Ahora cierra la estructura con …e6. El rey está más cerca del enroque y tu centro queda compacto.'),
}
const SC_MAIN_THEIR_NOTES = {
  0: l('White takes the centre and invites you to prove that …d5 is more than a pawn offer.', 'Las blancas toman el centro y te invitan a demostrar que …d5 es más que una oferta de peón.'),
  2: l('White accepts the trade and forces your queen to recapture before your knights are out.', 'Las blancas aceptan el cambio y obligan a tu dama a recapturar antes de que salgan tus caballos.'),
  4: l('White develops with tempo. Nc3 attacks the queen, the free move White gets for the opening bargain.', 'Las blancas desarrollan con tempo. Cc3 ataca a la dama: la jugada gratis que obtienen por el trueque inicial.'),
  6: l('White plants a pawn on d4 and tries to turn the extra development into permanent central space.', 'Las blancas plantan un peón en d4 e intentan convertir el desarrollo extra en espacio central permanente.'),
  8: l('White develops, guards d4 and prepares castling. Every natural move increases the pressure to be accurate.', 'Las blancas desarrollan, protegen d4 y preparan el enroque. Cada jugada natural exige más precisión de ti.'),
  10: l('White points the bishop at f7 and keeps options on both wings. Your bishop must leave before …e6.', 'Las blancas apuntan el alfil a f7 y conservan opciones en ambos flancos. Tu alfil debe salir antes de …e6.'),
  12: l('White connects the heavy pieces and prepares central or queenside play. Your setup is compact, not passive.', 'Las blancas conectan las piezas pesadas y preparan juego central o lateral. Tu estructura es compacta, no pasiva.'),
}

const SC_NF3 = 'e4 d5 exd5 Qxd5 Nf3 Bg4 Be2 Nc6 d4 Nf6 Nc3 Qa5 O-O e6'
const SC_NF3_NOTES = {
  1: l('Challenge e4 immediately. You accept the central trade because it gives your pieces open lines.', 'Desafía e4 de inmediato. Aceptas el cambio central porque da líneas abiertas a tus piezas.'),
  3: l('Recapture with the queen. The exposure is temporary if every next move develops or creates pressure.', 'Recaptura con la dama. La exposición es temporal si cada jugada siguiente desarrolla o crea presión.'),
  5: l("Pin the knight at once.", "Clava el caballo de inmediato."),
  7: l('Develop toward d4. The knight pressures the centre and keeps the queen connected to the fight.', 'Desarrolla hacia d4. El caballo presiona el centro y mantiene a la dama conectada con la lucha.'),
  9: l('Attack e4 while finishing kingside development. You are still not spending moves guarding pawns.', 'Ataca e4 mientras completas el desarrollo del flanco de rey. Todavía no gastas jugadas defendiendo peones.'),
  11: l('When Nc3 finally attacks the queen, use the same retreat. a5 is active, centralised enough, and difficult to hit again.', 'Cuando Cc3 por fin ataca a la dama, usa la misma retirada. a5 es activa, suficientemente central y difícil de volver a atacar.'),
  13: l('Solidify with …e6 only after both bishops have room. Development first, structure second.', 'Consolida con …e6 solo después de que ambos alfiles tengan aire. Primero desarrollo, después estructura.'),
}
const SC_NF3_THEIR_NOTES = {
  0: l('White takes the centre and waits for your Scandinavian challenge.', 'Las blancas toman el centro y esperan tu desafío escandinavo.'),
  2: l('White accepts the trade, expecting the queen recapture to cost you time.', 'Las blancas aceptan el cambio esperando que la recaptura de dama te cueste tiempo.'),
  4: l('White develops without attacking the queen. That is quieter than Nc3, but it gives you the g4 pin.', 'Las blancas desarrollan sin atacar a la dama. Es más tranquilo que Cc3, pero te permite la clavada de g4.'),
  6: l('White unpins and prepares to castle. Your active pieces must keep asking questions.', 'Las blancas se desclavan y preparan el enroque. Tus piezas activas deben seguir preguntando.'),
  8: l('White claims the centre a move later than usual. You answer with development rather than panic.', 'Las blancas reclaman el centro una jugada más tarde de lo normal. Respondes con desarrollo, no con pánico.'),
  10: l('White finally wins the queen tempo. Now the free development lead is real and must be met exactly.', 'Las blancas por fin ganan un tiempo contra la dama. Ahora su ventaja de desarrollo es real y exige precisión.'),
  12: l('White puts the king safe and connects the rooks. Your reply is compact development, not greed.', 'Las blancas ponen al rey a salvo y conectan torres. Tu respuesta es desarrollo compacto, no avaricia.'),
}

const SC_D4_NC3 = 'e4 d5 exd5 Qxd5 d4 e5 Nc3 Bb4 Bd2 Qa5 Nf3 Nc6 Be2 Nge7 O-O O-O'
const SC_D4_NC3_NOTES = {
  1: l('Challenge e4 immediately. The Scandinavian does not wait for White to choose the whole shape of the game.', 'Desafía e4 de inmediato. La Escandinava no espera a que las blancas decidan toda la forma de la partida.'),
  3: l('Recapture centrally. Your queen is a target, but also a piece already in the game.', 'Recaptura en el centro. Tu dama es un objetivo, pero también una pieza que ya está en juego.'),
  5: l('Strike back with …e5 instead of retreating passively. This is the repertoire gambit: activity before material.', 'Contraataca con …e5 en vez de retirarte pasivamente. Este es el gambito del repertorio: actividad antes que material.'),
  7: l('Pin the knight with …Bb4. It cannot take your queen because that would expose the white king on e1.', 'Clava el caballo con …Ab4. No puede capturar tu dama porque expondría al rey blanco de e1.'),
  9: l('Only now retreat to a5. White broke the pin with Bd2, so the queen chooses the same safe active square.', 'Solo ahora retira la dama a a5. Las blancas rompieron la clavada con Ad2, así que la dama elige la misma casilla segura y activa.'),
  11: l('Develop toward the centre. …Nc6 attacks d4 and keeps the central tension alive.', 'Desarrolla hacia el centro. …Cc6 ataca d4 y mantiene viva la tensión central.'),
  13: l('Choose the quiet knight route. …Nge7 develops without blocking the bishop and brings castling closer.', 'Elige la ruta tranquila del caballo. …Cge7 desarrolla sin bloquear al alfil y acerca el enroque.'),
  15: l('Castle before releasing the centre. Your gambit has become a compact, fully developed position.', 'Enroca antes de soltar el centro. Tu gambito se ha convertido en una posición compacta y completamente desarrollada.'),
}
const SC_D4_NC3_THEIR_NOTES = {
  0: l('White takes the centre. Your answer must be immediate.', 'Las blancas toman el centro. Tu respuesta debe ser inmediata.'),
  2: l('White trades on d5 and expects the queen to become a target.', 'Las blancas cambian en d5 y esperan que la dama se vuelva objetivo.'),
  4: l('White grabs central space before developing the queen knight. The gambit answer is …e5.', 'Las blancas ganan espacio central antes de desarrollar el caballo de dama. La respuesta de gambito es …e5.'),
  6: l('White attacks the queen with Nc3, but lands exactly on the diagonal your bishop can pin.', 'Las blancas atacan a la dama con Cc3, pero caen justo en la diagonal que tu alfil puede clavar.'),
  8: l('White breaks the pin and renews the threat to your queen. Now she must leave.', 'Las blancas rompen la clavada y renuevan la amenaza sobre tu dama. Ahora debe irse.'),
  10: l('White develops and attacks e5. Your central pawn is part of the fight, not a relic to defend forever.', 'Las blancas desarrollan y atacan e5. Tu peón central forma parte de la lucha, no una reliquia que defender eternamente.'),
  12: l('White prepares short castling. Both sides are racing to finish development before the centre opens.', 'Las blancas preparan el enroque corto. Ambos bandos corren por terminar el desarrollo antes de que se abra el centro.'),
  14: l('White castles and keeps central tension. Your king must join the safety race immediately.', 'Las blancas enrocan y mantienen la tensión central. Tu rey debe unirse de inmediato a la carrera por la seguridad.'),
}

const SC_D4_TAKE = 'e4 d5 exd5 Qxd5 d4 e5 dxe5 Qxd1+ Kxd1 Nc6 Bf4 Nge7 Nc3 Ng6 Bg3 Be6'
const SC_D4_TAKE_NOTES = {
  1: l('Challenge e4 immediately. The centre is your first battlefield.', 'Desafía e4 de inmediato. El centro es tu primer campo de batalla.'),
  3: l('Recapture with the queen. You are ready to trade her if White accepts the gambit pawn.', 'Recaptura con la dama. Estás dispuesto a cambiarla si las blancas aceptan el peón de gambito.'),
  5: l('Offer the e-pawn. White can take it, but then the position opens before the white king is safe.', 'Ofrece el peón e. Las blancas pueden tomarlo, pero entonces la posición se abre antes de que su rey esté seguro.'),
  7: l('Trade queens with check. The point is not greed: White’s king must capture and loses castling rights.', 'Cambia damas con jaque. La clave no es la avaricia: el rey blanco debe capturar y pierde el derecho al enroque.'),
  9: l('Develop with a threat. …Nc6 attacks the e5 pawn and continues the lead in mobilisation.', 'Desarrolla con amenaza. …Cc6 ataca el peón de e5 y continúa la ventaja de movilización.'),
  11: l('Bring the second knight out. It heads toward g6 or f5, adding more pressure to e5.', 'Saca el segundo caballo. Se dirige a g6 o f5, añadiendo más presión sobre e5.'),
  13: l('Jump to g6. The knight hits e5 and asks the f4 bishop where it belongs.', 'Salta a g6. El caballo golpea e5 y pregunta al alfil de f4 dónde pertenece.'),
  15: l('Develop the bishop actively. You are still a pawn down, but every piece is playing.', 'Desarrolla el alfil activamente. Sigues con un peón menos, pero todas tus piezas juegan.'),
}
const SC_D4_TAKE_THEIR_NOTES = {
  0: l('White takes the centre and waits for your challenge.', 'Las blancas toman el centro y esperan tu desafío.'),
  2: l('White accepts the central trade and expects the queen to become a target.', 'Las blancas aceptan el cambio central y esperan que la dama se vuelva objetivo.'),
  4: l('White grabs d4 before preparing development. The gambit reply must be instant.', 'Las blancas ocupan d4 antes de preparar el desarrollo. La respuesta de gambito debe ser instantánea.'),
  6: l('White accepts the pawn. In return, the queens come off and the white king is dragged into the open.', 'Las blancas aceptan el peón. A cambio, las damas desaparecen y el rey blanco queda arrastrado al centro.'),
  8: l('White captures the queen with the king. The extra pawn now costs castling rights and coordination.', 'Las blancas capturan la dama con el rey. El peón extra cuesta ahora el enroque y la coordinación.'),
  10: l('White develops while defending e5. Your lead is in pieces, not material.', 'Las blancas desarrollan defendiendo e5. Tu ventaja está en las piezas, no en el material.'),
  12: l('White brings the queen knight out and stabilises the extra pawn. You must keep developing with threats.', 'Las blancas sacan el caballo de dama y estabilizan el peón extra. Debes seguir desarrollando con amenazas.'),
  14: l('White preserves the bishop and protects e5 again. The position is exactly the gambit bargain: pawn against activity.', 'Las blancas conservan el alfil y protegen otra vez e5. La posición es exactamente el trueque del gambito: peón contra actividad.'),
}


const SC_MAIN_FEN = after(SC_MAIN)
const SC_MAIN_LAST = lastMoveOf(SC_MAIN)
const SC_D4_TAKE_LAST = lastMoveOf(SC_D4_TAKE)

const SCANDINAVIAN_SETUP: Lesson = {
  id: 'scandinavian-setup',
  category: 'systems',
  system: 'scandinavian',
  level: 1,
  side: 'b',
  title: l('Build the Scandinavian from move one', 'Construye la Escandinava desde la primera jugada'),
  intro: l(
    'Do not memorise a queen move — understand the bargain. Trade the centre pawn, accept White’s free tempo, and answer it with fast development, a safe queen and tactical resistance.',
    'No memorices una jugada de dama: entiende el trueque. Cambia el peón central, acepta el tiempo gratis blanco y respóndelo con desarrollo rápido, dama segura y resistencia táctica.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: SC_MAIN_FEN,
      before: SC_MAIN_LAST,
      text: l("This is the standard Scandinavian centre, queen safe on a5, knight on f6.", "Este es el centro escandinavo estándar, dama segura en a5, caballo en f6."),
      arrows: [...arrows('plan', 'c6c5 f8e7 e8g8'), ...arrows('route', 'd8a5')],
      marks: marks('key', 'a5 c6 f5 d4'),
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: SC_MAIN, notes: SC_MAIN_NOTES, theirNotes: SC_MAIN_THEIR_NOTES, text: l("Play the main …Qa5 Scandinavian against White’s natural centre.", "Juega la Escandinava principal con …Da5 contra el centro natural.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: SC_MAIN, notes: SC_MAIN_NOTES, theirNotes: SC_MAIN_THEIR_NOTES, text: l("Same queen retreat, same order — from memory.", "Misma retirada de dama, mismo orden: de memoria.") },
    
    
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: SC_NF3, notes: SC_NF3_NOTES, theirNotes: SC_NF3_THEIR_NOTES, text: l("White chooses the quiet 3.Nf3 order.", "Las blancas eligen el tranquilo orden 3.Cf3.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: SC_NF3, notes: SC_NF3_NOTES, theirNotes: SC_NF3_THEIR_NOTES, text: l("The 3.Nf3 branch from memory, pin, develop.", "La rama 3.Cf3 de memoria, clava.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: SC_D4_NC3, notes: SC_D4_NC3_NOTES, theirNotes: SC_D4_NC3_THEIR_NOTES, text: l("White grabs d4 immediately.", "Las blancas ocupan d4 de inmediato.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: SC_D4_TAKE, notes: SC_D4_TAKE_NOTES, theirNotes: SC_D4_TAKE_THEIR_NOTES, text: l("White accepts the …e5 gambit.", "Las blancas aceptan el gambito …e5.") },
    {
      kind: 'concept',
      fen: SC_MAIN_FEN,
      before: SC_MAIN_LAST,
      text: l("Same answer three ways: queen safe, centre contested.", "Misma respuesta tres veces: dama segura, centro disputado."),
      marks: marks('key', 'a5 c6 f5'),
      arrows: arrows('plan', 'c8g4 e7e5 c6c5'),
    },
  ],
}

const SC_D4_PIN = after('e4 d5 exd5 Qxd5 d4 e5 Nc3')
const SC_D4_PIN_LAST = lastMoveOf('e4 d5 exd5 Qxd5 d4 e5 Nc3')
const SC_D4_ACCEPTED = after('e4 d5 exd5 Qxd5 d4 e5 dxe5')
const SC_D4_ACCEPTED_LAST = lastMoveOf('e4 d5 exd5 Qxd5 d4 e5 dxe5')

const SCANDINAVIAN_PLANS: Lesson = {
  id: 'scandinavian-plans',
  category: 'systems',
  system: 'scandinavian',
  level: 2,
  side: 'b',
  title: l('Turn the pawn trade into piece activity', 'Convierte el cambio de peón en actividad de piezas'),
  intro: l(
    'White usually gets the first free developing move. Your answer is not to defend everything: it is active pieces, a safe queen, the …e5 counter-gambit when offered, and sometimes the direct Viking centre.',
    'Las blancas suelen obtener la primera jugada gratis de desarrollo. Tu respuesta no es defenderlo todo: son piezas activas, dama segura, el contragambito …e5 cuando se ofrece y a veces el directo centro vikingo.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: SC_MAIN_FEN,
      before: SC_MAIN_LAST,
      text: l("The solid centre is a launching pad, not a hiding place.", "El centro sólido es una plataforma de lanzamiento, no un escondite."),
      arrows: [...arrows('plan', 'f8e7 e8g8 b8d7 c6c5'), ...arrows('key', 'a5d5')],
      marks: marks('key', 'a5 c5 d4'),
    },
    
    
    
    {
      kind: 'puzzle',
      fen: SC_D4_PIN,
      before: SC_D4_PIN_LAST,
      text: l("Use the pin, ignore the attack.", "Usa la clavada e ignora el ataque."),
      moves: uci(SC_D4_PIN, 'Bb4 Bd2 Qxd4'),
      why: l("…Bb4! pins the knight to the king, so Nxd5 is illegal. Only after Bd2 breaks the pin does the queen take d4.", "¡…Ab4! clava el caballo contra el rey, así que Cxd5 es ilegal. Solo después de que Ad2 rompe la clavada la dama toma d4."),
      arrows: [...arrows('key', 'f8b4 b4e1'), ...arrows('route', 'd5d4')],
      marks: marks('weak', 'c3 e1'),
    },
    {
      kind: 'puzzle',
      fen: SC_D4_ACCEPTED,
      before: SC_D4_ACCEPTED_LAST,
      text: l("Trade queens, then attack the extra pawn.", "Cambia damas y ataca el peón extra."),
      moves: uci(SC_D4_ACCEPTED, 'Qxd1+ Kxd1 Nc6'),
      why: l(
        '…Qxd1+! forces the king to recapture and surrender castling rights. …Nc6 then attacks e5 while developing. The pawn was a price for open lines and coordination.',
        '¡…Dxd1+! obliga al rey a recapturar y renunciar al enroque. …Cc6 ataca entonces e5 desarrollando. El peón fue el precio por líneas abiertas y coordinación.',
      ),
      arrows: [...arrows('key', 'd5d1 b8c6'), ...arrows('threat', 'c6e5')],
      marks: marks('weak', 'd1 e5'),
    },
    {
      kind: 'concept',
      fen: after("Qxd1+ Kxd1 Nc6 Nf3 Bg4 Be3", SC_D4_ACCEPTED),
      before: SC_D4_TAKE_LAST,
      text: l("Queens traded, king stuck — knights hunt the extra pawn.", "Damas cambiadas, rey atrapado: los caballos cazan el peón extra."),
      arrows: [...arrows('threat', 'c6e5 g6e5'), ...arrows('route', 'c8e6')],
      marks: [marks('weak', 'e5')[0], marks('weak', 'd1')[0]],
    },
    
  ],
}

const SC_PIN_PRE = after('e4 d5 exd5 Qxd5 Nc3 Qc6 Nf3 Bg4')
const SC_PIN_PRE_LAST = lastMoveOf('e4 d5 exd5 Qxd5 Nc3 Qc6 Nf3 Bg4')
const SC_NA4_TAKEN = after('e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 O-O Qb6 a3 Qxb2')
const SC_NA4_TAKEN_LAST = lastMoveOf('e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 O-O Qb6 a3 Qxb2')
const SC_B2_TAKEN = after('e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bc4 Bg4 f3 Bf5 Ne2 e6 Bd2 Qb6 g4 Bg6 Nf4 Qxb2')
const SC_B2_TAKEN_LAST = lastMoveOf('e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bc4 Bg4 f3 Bf5 Ne2 e6 Bd2 Qb6 g4 Bg6 Nf4 Qxb2')
const SC_GREEDY_TAKEN = after('e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2 Bxc2')
const SC_GREEDY_TAKEN_LAST = lastMoveOf('e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6 Qe2 Bxc2')

const SCANDINAVIAN_TRAPS: Lesson = {
  id: 'scandinavian-traps',
  category: 'systems',
  system: 'scandinavian',
  level: 3,
  side: 'b',
  title: l('Scandinavian traps and anti-greed tactics', 'Trampas escandinavas y táctica contra la avaricia'),
  intro: l(
    'The Scandinavian is not a pawn-grabbing opening. Learn the queen pin you must avoid, the poisoned b2 pawn you must not eat, and the central punishment waiting for a careless bishop grab.',
    'La Escandinava no es una apertura para robar peones. Aprende la clavada de dama que debes evitar, el peón envenenado de b2 que no debes comer y el castigo central que espera a una captura descuidada del alfil.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: SC_PIN_PRE,
      before: SC_PIN_PRE_LAST,
      text: l("…Qc6 looks safe — the queen is a target, not a shield.", "…Qc6 parece seguro: la dama es diana, no escudo."),
      arrows: [...arrows('key', 'f1b5 c6e8'), ...arrows('threat', 'g4f3 d1f3')],
      marks: marks('weak', 'c6 e8'),
    },
    {
      kind: 'puzzle',
      fen: SC_PIN_PRE,
      before: SC_PIN_PRE_LAST,
      text: l("Play the pinning move White is dreaming of.", "Juega la clavada que sueñan las blancas."),
      moves: uci(SC_PIN_PRE, 'Bb5'),
      why: l("Bb5! pins the queen to the king. …Bxf3 fails to Qxf3, and …Qxb5 fails to Nxb5.", "¡Ab5! clava la dama contra el rey. …Axf3 falla por Dxf3, y …Dxb5 falla por Cxb5."),
      arrows: [...arrows('key', 'f1b5'), ...arrows('threat', 'c3b5 d1f3')],
      marks: marks('weak', 'c6 e8'),
    },
    
    
    {
      kind: 'puzzle',
      fen: SC_NA4_TAKEN,
      before: SC_NA4_TAKEN_LAST,
      text: l("Trap the queen with the bishop.", "Atrapa a la dama con el alfil."),
      moves: uci(SC_NA4_TAKEN, 'Bb3'),
      why: l("Bb3! attacks the queen and cuts her road home.", "¡Ab3! ataca a la dama y corta su regreso."),
      arrows: [...arrows('key', 'c4b3'), ...arrows('threat', 'a1a3 c3a4')],
      marks: [marks('weak', 'b2')[0], marks('key', 'b3')[0]],
    },
    
    {
      kind: 'puzzle',
      fen: SC_B2_TAKEN,
      before: SC_B2_TAKEN_LAST,
      text: l("Spring the queen-hunt net exactly.", "Dispara exactamente la red contra la dama."),
      moves: uci(SC_B2_TAKEN, 'Nxg6 hxg6 Nb5'),
      why: l("Nxg6! drives the rook out and keeps the net closed. After …hxg6, Nb5 covers a3 and eyes c7 — the queen on b2 has no road home.", "¡Cxg6! expulsa a la torre y mantiene la red cerrada. Tras …hxg6, Cb5 cubre a3 y mira a c7: la dama de b2 no tiene regreso."),
      arrows: [...arrows('key', 'f4g6 c3b5'), ...arrows('threat', 'b5c7 b5a3')],
      marks: [marks('weak', 'a3')[0], marks('key', 'c7')[0]],
    },
    
    
    {
      kind: 'puzzle',
      fen: SC_GREEDY_TAKEN,
      before: SC_GREEDY_TAKEN_LAST,
      text: l("Punish the greed through the centre before the pieces resettle.", "Castiga la avaricia por el centro."),
      moves: uci(SC_GREEDY_TAKEN, 'd5 cxd5 Nxd5 Qd8 Nxf6+'),
      why: l("d5! opens the centre while the bishop is off duty. After …cxd5, Nxd5 drives the queen home because Nc7+ is coming, and Nf6 keeps the pressure on.", "¡d5! abre el centro mientras el alfil está fuera de servicio."),
      arrows: [...arrows('key', 'd4d5 c3d5 d5f6'), ...arrows('threat', 'd5c7 f6g4')],
      marks: [marks('weak', 'c2')[0], marks('key', 'd5 c7')[0]],
    },
    {
      kind: 'concept',
      fen: after("d5 cxd5 Nxd5 Qd8 Nxf6+ gxf6 Bb5+ Nd7", SC_GREEDY_TAKEN),
      text: l(
        "d5! opens the centre while the bishop is off duty.",
        "¡d5! abre el centro mientras el alfil está fuera de servicio.",
      ),
      arrows: [...arrows('key', 'd4d5 c3d5 d5f6'), ...arrows('threat', 'd5c7 f6g4')],
      marks: [marks('weak', 'c2')[0], marks('key', 'd5 c7')[0]],
    },
  ],
}

export const SCANDINAVIAN: Lesson[] = [SCANDINAVIAN_SETUP, SCANDINAVIAN_PLANS, SCANDINAVIAN_TRAPS]
