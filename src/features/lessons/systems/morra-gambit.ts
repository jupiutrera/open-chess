import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: József Palkovi, Morra Gambit (Caissa), especially the chapters on the
// Chicago Defence, Siberian Variation, declined lines and Classical Mainline. All text is original.

export const MORRA_GAMBIT_INFO: SystemInfo = {
  id: 'morra-gambit',
  side: 'w',
  family: 'white-e4',
  name: { en: 'Morra Gambit', es: 'Gambito Morra' },
  tagline: {
    en: 'Give a pawn for open lines — then attack before Black catches up',
    es: 'Entrega un peón por columnas abiertas, y ataca antes de que las negras completen el desarrollo',
  },
}

const START = after('')
const START_LAST = lastMoveOf('')

const MG_MAIN = 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5 Be3'
const MG_MAIN_NOTES = {
  0: l('Take the centre and open the game. The Morra begins from a normal Open Sicilian frame.', 'Toma el centro y abre la partida. El Morra nace de una estructura normal de Siciliana abierta.'),
  2: l('Challenge c5 immediately. You offer Black a central exchange before the defence is organised.', 'Desafía c5 de inmediato. Ofreces a las negras un cambio central antes de que organicen la defensa.'),
  4: l('Offer the c-pawn. If it is taken, you gain a lead in development and the use of the open files.', 'Ofrece el peón c. Si lo toman, ganas ventaja de desarrollo y el uso de las columnas abiertas.'),
  6: l('Recapture with the knight, not the queen. One piece joins the fight and the queen stays flexible.', 'Recaptura con el caballo, no con la dama. Una pieza entra en juego y la dama sigue flexible.'),
  8: l('Develop naturally. The knight covers e5 and prepares castling instead of grabbing material back.', 'Desarrolla con naturalidad. El caballo controla e5 y prepara el enroque en vez de recuperar material.'),
  10: l('Point the bishop at f7. This diagonal is the Morra’s permanent source of tactics.', 'Apunta el alfil a f7. Esta diagonal es la fuente permanente de táctica del Morra.'),
  12: l('Castle before launching the attack. Your rook can now come to d1 without exposing the king.', 'Enroca antes de atacar. Tu torre puede llegar a d1 sin exponer al rey.'),
  14: l('Protect e4 and connect the rooks. Qe2 is useful, but only because Black cannot punish it here.', 'Protege e4 y conecta las torres. De2 es útil, pero solo porque las negras no pueden castigarla aquí.'),
  16: l('Put the rook opposite d6. Every Morra attack begins with pressure down the d-file.', 'Coloca la torre frente a d6. Todo ataque Morra empieza con presión en la columna d.'),
  18: l('Play Be3 without fearing the pin. Palkovi prefers active piece pressure to slow preparation.', 'Juega Ae3 sin temer la clavada. Palkovi prefiere presión activa de piezas a una preparación lenta.'),
}
const MG_MAIN_THEIR_NOTES = {
  1: l('Black chooses the Sicilian, fighting d4 sideways while keeping many defences available.', 'Las negras eligen la Siciliana, combatiendo d4 de lado mientras conservan muchas defensas.'),
  3: l('Black removes your d-pawn and invites the gambit. Now the choice is whether to accept.', 'Las negras eliminan tu peón d e invitan al gambito. Ahora deciden si aceptan.'),
  5: l('Black wins a pawn but spends another move on a flank capture while your pieces wake up.', 'Las negras ganan un peón, pero gastan otra jugada en una captura lateral mientras tus piezas despiertan.'),
  7: l('Black develops and covers e5. This is the soundest way to keep the extra pawn.', 'Las negras desarrollan y controlan e5. Es la forma más sana de conservar el peón extra.'),
  9: l('Black builds the first wall on d6. It is solid, but it becomes a fixed target on the d-file.', 'Las negras construyen la primera muralla en d6. Es sólida, pero se vuelve un objetivo fijo en la columna d.'),
  11: l('Black blocks your bishop with e6. The cost is a passive light-squared bishop.', 'Las negras bloquean tu alfil con e6. El coste es un alfil de casillas claras pasivo.'),
  13: l('Black develops with tempo against e4 and prepares castling.', 'Las negras desarrollan con tempo contra e4 y preparan el enroque.'),
  15: l('Black finishes the kingside wall. If the king reaches safety, the extra pawn starts to matter.', 'Las negras completan la muralla de rey. Si el rey llega seguro, el peón extra empieza a contar.'),
  17: l('Black must stop your e5 break. Playing …e5 succeeds, but leaves d6 backward and d5 soft.', 'Las negras deben frenar tu ruptura e5. Jugar …e5 lo logra, pero deja d6 retrasado y d5 blanda.'),
}

const MG_CHICAGO = 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 e6 Bc4 a6 Nf3 b5 Bb3 d6 O-O Nc6 Qe2 Be7 Rd1 Ra7 Be3 Rd7 Na4'
const MG_CHICAGO_NOTES = {
  0: l('Open with e4 as usual. The move-order details begin only after Black accepts.', 'Abre con e4 como siempre. Los detalles de orden empiezan solo cuando las negras aceptan.'),
  2: l('Offer the open Sicilian exchange. You want the c-file and a fast lead in development.', 'Ofrece el cambio de la Siciliana abierta. Quieres la columna c y ventaja rápida de desarrollo.'),
  4: l("The gambit pawn is the price of time.", "El peón de gambito es el precio del tiempo. No es un truco barato; es una inversión posicional."),
  6: l('Develop while recapturing. Your knight already eyes b5 and d5.', 'Desarrolla al recapturar. Tu caballo ya apunta a b5 y d5.'),
  8: l('Place the bishop on c4 before deciding where the other pieces belong.', 'Coloca el alfil en c4 antes de decidir dónde van las demás piezas.'),
  10: l('Develop the knight. Against the Chicago you must stay ready for e5, Na4 and Nb5.', 'Desarrolla el caballo. Contra el Chicago debes estar listo para e5, Ca4 y Cb5.'),
  12: l('Retreat to b3 with gain of time. Keep the bishop alive on the a2–g8 diagonal.', 'Retírate a b3 ganando tiempo. Mantén vivo al alfil en la diagonal a2–g8.'),
  14: l('Castle quickly. The Chicago leaves Black’s king in the centre, so speed matters more than routine.', 'Enroca rápido. El Chicago deja al rey negro en el centro, así que la velocidad importa más que la rutina.'),
  16: l('Centralise the queen but do not become passive. Qe2 supports e4 and clears d1 for the rook.', 'Centraliza la dama sin volverte pasivo. De2 protege e4 y libera d1 para la torre.'),
  18: l('Use the d-file before Black hides everything behind the rook lift.', 'Usa la columna d antes de que las negras escondan todo tras la maniobra de torre.'),
  20: l('Develop the last bishop with pressure. In the Chicago every tempo is part of the attack.', 'Desarrolla el último alfil con presión. En el Chicago cada tiempo forma parte del ataque.'),
  22: l('Na4 is the acid test. You attack b6 and c5, force a concession and refuse a stereotyped setup.', 'Ca4 es la prueba decisiva. Atacas b6 y c5, obligas a una concesión y rechazas la estructura estereotipada.'),
}
const MG_CHICAGO_THEIR_NOTES = {
  1: l('Black starts the Sicilian and waits to see whether your gambit appears.', 'Las negras inician la Siciliana y esperan ver si aparece tu gambito.'),
  3: l('Black exchanges your central pawn before deciding how to meet c3.', 'Las negras cambian tu peón central antes de decidir cómo responder a c3.'),
  5: l('Black accepts the pawn and chooses a flexible structure instead of immediate knight development.', 'Las negras aceptan el peón y eligen una estructura flexible en vez de desarrollar el caballo enseguida.'),
  7: l('Black first restricts your bishop with e6. This is the start of the Chicago move order.', 'Las negras primero restringen tu alfil con e6. Así empieza el orden del Chicago.'),
  9: l('Black prepares b5 and queenside expansion before touching the kingside.', 'Las negras preparan b5 y la expansión lateral antes de tocar el flanco de rey.'),
  11: l('Black drives at your bishop and weakens the queenside dark squares at the same time.', 'Las negras atacan a tu alfil y al mismo tiempo debilitan las casillas negras del flanco de dama.'),
  13: l('Black shields the centre with d6. That pawn is the point your rooks and knights must question.', 'Las negras protegen el centro con d6. Ese peón es el punto que tus torres y caballos deben interrogar.'),
  15: l('Black finally develops the queen knight, protecting d6 and preparing the rook manoeuvre.', 'Las negras por fin desarrollan el caballo de dama, protegen d6 y preparan la maniobra de torre.'),
  17: l('Black develops the bishop but often delays castling. That delay is your attacking signal.', 'Las negras desarrollan el alfil, pero suelen retrasar el enroque. Ese retraso es tu señal de ataque.'),
  19: l('The rook lift begins. …Ra7–d7 is the Chicago shield against pressure on d6.', 'Empieza la maniobra de torre. …Ta7–d7 es el escudo del Chicago contra la presión sobre d6.'),
  21: l('The rook covers d6, but it also blocks the c8 bishop and crowds Black’s queen.', 'La torre cubre d6, pero también bloquea al alfil de c8 y estorba a la dama negra.'),
}

const MG_DECLINED = 'e4 c5 d4 cxd4 c3 d6 cxd4 Nf6 Nc3 g6 Nf3 Bg7 Bc4 O-O Qe2'
const MG_DECLINED_NOTES = {
  0: l('Play e4 first. The Morra is an attacking choice inside your normal Sicilian repertoire.', 'Juega primero e4. El Morra es una elección de ataque dentro de tu repertorio normal contra la Siciliana.'),
  2: l('Challenge the c-pawn. Even when Black declines, you have forced a decision.', 'Desafía al peón c. Aunque las negras rechacen, ya les obligaste a decidir.'),
  4: l('Offer c3 anyway. A decline does not mean White must retreat.', 'Ofrece c3 igualmente. Rechazar el gambito no significa que las blancas deban retirarse.'),
  6: l('Take back the centre pawn. Against …d6 you accept a small, stable space edge.', 'Recupera el peón central. Contra …d6 aceptas una pequeña ventaja estable de espacio.'),
  8: l('Develop toward d5 and protect e4. Piece play matters more than chasing the pawn back.', 'Desarrolla hacia d5 y protege e4. El juego de piezas importa más que perseguir el peón.'),
  10: l('Complete kingside development before committing the queen.', 'Completa el desarrollo de rey antes de comprometer la dama.'),
  12: l('Use the active bishop anyway. Even without a sacrificed pawn, c4 eyes f7 and d5.', 'Usa igualmente el alfil activo. Aun sin peón sacrificado, c4 mira f7 y d5.'),
  14: l('Protect e4 before castling. If you castle carelessly, …Nxe4 can exploit the pin and fork ideas with …d5.', 'Protege e4 antes de enrocar. Si enrocas descuidado, …Cxe4 explota la clavada y las ideas de horquilla con …d5.'),
}
const MG_DECLINED_THEIR_NOTES = {
  1: l('Black plays the Sicilian but does not have to accept every pawn you offer.', 'Las negras juegan la Siciliana, pero no tienen que aceptar cada peón ofrecido.'),
  3: l('Black removes the d-pawn and waits. Your c3 offer now tests Black’s patience.', 'Las negras eliminan el peón d y esperan. Tu oferta c3 pone a prueba su paciencia.'),
  5: l('Black declines with …d6, keeping a compact centre and avoiding your open-file pressure.', 'Las negras rechazan con …d6, manteniendo un centro compacto y evitando tu presión de columnas.'),
  7: l('Black attacks e4 and develops. Your answer must defend without losing the initiative.', 'Las negras atacan e4 y desarrollan. Tu respuesta debe defender sin perder la iniciativa.'),
  9: l('Black chooses a kingside fianchetto, aiming for a solid Pirc-like shell.', 'Las negras eligen un fianchetto de rey, buscando una coraza sólida tipo Pirc.'),
  11: l('The bishop reaches the long diagonal and watches your centre.', 'El alfil llega a la gran diagonal y vigila tu centro.'),
  13: l('Black castles first. Your next task is to finish development without dropping e4.', 'Las negras enrocan primero. Tu siguiente tarea es completar el desarrollo sin perder e4.'),
}

const MG_ALAPIN = 'e4 c5 d4 cxd4 c3 d5 exd5 Qxd5 cxd4 Nc6 Nc3 Qxd4 Qc2'
const MG_ALAPIN_NOTES = {
  0: l('Start with e4. Black’s central counter does not refute the gambit.', 'Empieza con e4. El contragolpe central negro no refuta el gambito.'),
  2: l('Strike c5 first. Black cannot ignore the tension forever.', 'Golpea primero c5. Las negras no pueden ignorar la tensión eternamente.'),
  4: l('Offer the pawn again. …d5 is a principled answer, not a reason to panic.', 'Ofrece otra vez el peón. …d5 es una respuesta de principios, no un motivo de pánico.'),
  6: l('Exchange on d5. You transpose into a favourable Alapin structure rather than defending a pawn.', 'Cambia en d5. Transpones a una estructura Alapin favorable en vez de defender un peón.'),
  8: l('Recapture on d4. Black’s early queen is exposed while you keep the central pawn.', 'Recaptura en d4. La dama negra quedó expuesta mientras conservas el peón central.'),
  10: l('Attack the queen while developing. This tempo is why the transposition favours White.', 'Ataca la dama mientras desarrollas. Este tiempo explica por qué la transposición favorece a las blancas.'),
  12: l('Qc2! keeps the queen active and eyes the c-file.', '¡Dc2! mantiene activa a la dama y mira la columna c.'),
}
const MG_ALAPIN_THEIR_NOTES = {
  1: l('Black starts the Sicilian and keeps the central counter in reserve.', 'Las negras inician la Siciliana y guardan el contragolpe central.'),
  3: l('Black captures on d4 before striking with …d5.', 'Las negras capturan en d4 antes de golpear con …d5.'),
  5: l('Black challenges your centre immediately. Accept the transposition instead of clinging to the gambit pawn.', 'Las negras desafían tu centro de inmediato. Acepta la transposición en vez de aferrarte al peón de gambito.'),
  7: l('Black recaptures centrally, but the queen has entered the board early.', 'Las negras recapturan en el centro, pero la dama entró demasiado pronto.'),
  9: l('Black develops toward d4, yet must now spend time rescuing the queen.', 'Las negras desarrollan hacia d4, pero ahora deben gastar tiempo en salvar la dama.'),
  11: l('Qxd4 grabs the pawn — White’s central pawns give the queen no rest.', 'Dxd4 toma el peón: tus peones centrales no dan respiro a la dama negra.'),
}

const MG_SIBERIAN = 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Nf6 O-O Qc7 Nb5 Qb8 e5 a6 Nd6+ Bxd6 exd6'
const MG_SIBERIAN_NOTES = {
  0: l('Begin with e4. Against the Siberian, accurate move orders matter more than habit.', 'Empieza con e4. Contra el Siberiano, el orden exacto importa más que la costumbre.'),
  2: l('Attack the Sicilian pawn immediately.', 'Ataca de inmediato el peón siciliano.'),
  4: l('Offer the Morra pawn and ask Black to pay for it in development time.', 'Ofrece el peón Morra y exige a las negras pagarlo en tiempo de desarrollo.'),
  6: l('Recapture with the knight and prepare the standard attacking setup.', 'Recaptura con el caballo y prepara la estructura estándar de ataque.'),
  8: l('Develop the knight before committing the queen.', 'Desarrolla el caballo antes de comprometer la dama.'),
  10: l('Occupy the dangerous diagonal. The bishop makes f7 the tactical centre of the game.', 'Ocupa la diagonal peligrosa. El alfil convierte f7 en el centro táctico de la partida.'),
  12: l('Castle, but do not follow automatically with Qe2. Black’s next move is a trap warning.', 'Enroca, pero no sigas automáticamente con De2. La próxima jugada negra es una advertencia de trampa.'),
  14: l('Play Nb5! first. Chase the queen, prevent …Ng4 ideas and prepare e5 under your terms.', '¡Juega primero Cb5! Persigue a la dama, impide ideas de …Cg4 y prepara e5 bajo tus términos.'),
  16: l('Break with e5 while Black’s king is still in the centre.', 'Rompe con e5 mientras el rey negro sigue en el centro.'),
  18: l('Jump into d6 with check. Even when the knight is captured, Black loses the dark-squared defender.', 'Salta a d6 con jaque. Aunque capturen al caballo, las negras pierden al defensor de casillas negras.'),
  20: l('Recapture on d6. The advanced pawn cramps Black and keeps your compensation concrete.', 'Recaptura en d6. El peón avanzado asfixia a las negras y mantiene concreta tu compensación.'),
}
const MG_SIBERIAN_THEIR_NOTES = {
  1: l('Black chooses the Sicilian and accepts a fight over the centre.', 'Las negras eligen la Siciliana y aceptan la lucha por el centro.'),
  3: l('Black removes your central pawn, giving you the chance to offer the Morra.', 'Las negras eliminan tu peón central, dándote la oportunidad de ofrecer el Morra.'),
  5: l('Black takes the pawn and trusts the defensive wall.', 'Las negras toman el peón y confían en la muralla defensiva.'),
  7: l('Black develops and covers key central squares.', 'Las negras desarrollan y controlan casillas centrales clave.'),
  9: l('Black blunts your bishop while preparing a quick …Nf6 and …Qc7 setup.', 'Las negras frenan tu alfil mientras preparan una rápida estructura con …Cf6 y …Dc7.'),
  11: l('Black develops actively, but the knight also invites your e5 break.', 'Las negras desarrollan activamente, pero el caballo también invita a tu ruptura e5.'),
  13: l('This is the Siberian move. Black wants …Ng4 and, after careless defence, the …Nd4 tactic.', 'Esta es la jugada del Siberiano. Las negras quieren …Cg4 y, tras una defensa descuidada, la táctica …Cd4.'),
  15: l('The queen must retreat. Black’s tactical trap has cost time when met accurately.', 'La dama debe retroceder. La trampa táctica negra cuesta tiempo cuando se responde con precisión.'),
  17: l('Only …a6 seriously challenges your knight. Black is already making concessions.', 'Solo …a6 desafía seriamente a tu caballo. Las negras ya hacen concesiones.'),
  19: l('Black removes the intruder, but the dark bishop disappears and your pawn enters its place.', 'Las negras eliminan al intruso, pero el alfil de casillas negras desaparece y tu peón ocupa su lugar.'),
}

const MG_H3 = 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5 h3 O-O'
const CLASSICAL_END = after(MG_MAIN)
const CLASSICAL_END_LAST = lastMoveOf(MG_MAIN)
const H3_BRANCH_LAST = lastMoveOf(MG_H3)
const EARLY_NF6 = after('e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6')
const EARLY_NF6_LAST = lastMoveOf('e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6')
const QUEEN_CORNER = after('e4 c5 d4 cxd4 c3 dxc3 Nxc3 a6 Bc4 b5')
const QUEEN_CORNER_LAST = lastMoveOf('e4 c5 d4 cxd4 c3 dxc3 Nxc3 a6 Bc4 b5')
const SIBERIAN_CHOICE = after('e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Nf6 O-O Qc7')
const SIBERIAN_CHOICE_LAST = lastMoveOf('e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Nf6 O-O Qc7')
const CHICAGO_TEST = after('e4 c5 d4 cxd4 c3 dxc3 Nxc3 e6 Bc4 a6 Nf3 b5 Bb3 d6 O-O Nc6 Qe2 Be7 Rd1 Ra7 Be3 Rd7')
const CHICAGO_TEST_LAST = lastMoveOf('e4 c5 d4 cxd4 c3 dxc3 Nxc3 e6 Bc4 a6 Nf3 b5 Bb3 d6 O-O Nc6 Qe2 Be7 Rd1 Ra7 Be3 Rd7')
const CLASSICAL_BG4 = after('e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5 Be3 Bg4')
const CLASSICAL_BG4_LAST = lastMoveOf('e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5 Be3 Bg4')
const CHICAGO_NB5 = after('e4 c5 d4 cxd4 c3 dxc3 Nxc3 e6 Bc4 a6 Nf3 b5 Bb3 d6 O-O Nc6 Qe2 Ra7 Be3 Rd7 Rac1 Bb7')
const CHICAGO_NB5_LAST = lastMoveOf('e4 c5 d4 cxd4 c3 dxc3 Nxc3 e6 Bc4 a6 Nf3 b5 Bb3 d6 O-O Nc6 Qe2 Ra7 Be3 Rd7 Rac1 Bb7')

const MORRA_GAMBIT_SETUP: Lesson = {
  id: 'morra-gambit-setup',
  category: 'systems',
  system: 'morra-gambit',
  level: 1,
  side: 'w',
  title: l('Build the Morra from move one', 'Construye el Morra desde la primera jugada'),
  intro: l(
    'Do not memorise a pawn sacrifice — learn the whole machine. Play the accepted, Chicago, declined and Siberian move orders by hand.',
    'No memorices un sacrificio de peón: aprende toda la máquina. Juega con tus manos los órdenes aceptados, del Chicago, de rechazo y del Siberiano.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: CLASSICAL_END,
      before: CLASSICAL_END_LAST,
      text: l("This is the Morra machine, knight c3, knight f3, bishop c4, castled king, queen e2.", "Esta es la máquina del Morra, caballo c3, caballo f3, alfil c4, rey enrocado."),
      arrows: [...arrows('route', 'b1c3 g1f3 f1c4 c1e3'), ...arrows('plan', 'a1d1 d1d6')],
      marks: [marks('key', 'd6')[0], marks('key', 'd5')[0], marks('key', 'f7')[0]],
    },
    { kind: 'walk', fen: START,
      before: START_LAST, side: 'w', mode: 'guided', line: MG_MAIN, notes: MG_MAIN_NOTES, theirNotes: MG_MAIN_THEIR_NOTES, text: l("Play the Classical accepted line.", "Juega la línea clásica aceptada.") },
    { kind: 'walk', fen: START,
      before: START_LAST, side: 'w', mode: 'recall', line: MG_MAIN, notes: MG_MAIN_NOTES, theirNotes: MG_MAIN_THEIR_NOTES, text: l('Now the Classical line from memory. No arrows.', 'Ahora la línea clásica de memoria. Sin flechas.') },
    
    
    { kind: 'walk', fen: START,
      before: START_LAST, side: 'w', mode: 'guided', line: MG_CHICAGO, notes: MG_CHICAGO_NOTES, theirNotes: MG_CHICAGO_THEIR_NOTES, text: l("Black chooses the Chicago shell with …a6, …b5 and …Ra7–d7.", "Las negras eligen la coraza Chicago con …a6.") },
    { kind: 'walk', fen: START,
      before: START_LAST, side: 'w', mode: 'recall', line: MG_CHICAGO, notes: MG_CHICAGO_NOTES, theirNotes: MG_CHICAGO_THEIR_NOTES, text: l("The Chicago from memory.", "El Chicago de memoria.") },
    { kind: 'walk', fen: START,
      before: START_LAST, side: 'w', mode: 'recall', line: MG_DECLINED, notes: MG_DECLINED_NOTES, theirNotes: MG_DECLINED_THEIR_NOTES, text: l("Black declines with …d6.", "Las negras rechazan con …d6.") },
    { kind: 'walk', fen: START,
      before: START_LAST, side: 'w', mode: 'recall', line: MG_ALAPIN, notes: MG_ALAPIN_NOTES, theirNotes: MG_ALAPIN_THEIR_NOTES, text: l("Black counterstrikes with …d5.", "Las negras contragolpean con …d5.") },
    { kind: 'walk', fen: START,
      before: START_LAST, side: 'w', mode: 'recall', line: MG_SIBERIAN, notes: MG_SIBERIAN_NOTES, theirNotes: MG_SIBERIAN_THEIR_NOTES, text: l("The Siberian: answer …Qc7 with Nb5.", "La Siberiana: responde a …Dc7 con Cb5.") },
    {
      kind: 'concept',
      fen: CLASSICAL_END,
      before: CLASSICAL_END_LAST,
      text: l("You have rebuilt the gambit in five directions.", "Reconstruiste el gambito en cinco direcciones."),
      arrows: [...arrows('key', 'c3b5 c3a4'), ...arrows('plan', 'e4e5')],
      marks: [marks('key', 'b5')[0], marks('key', 'a4')[0], marks('key', 'd6')[0]],
    },
  ],
}

export const MORRA_GAMBIT: Lesson[] = [
  MORRA_GAMBIT_SETUP,
  {
    id: 'morra-gambit-plans',
    category: 'systems',
    system: 'morra-gambit',
    level: 2,
    side: 'w',
    title: l('Turn development into pressure', 'Convierte el desarrollo en presión'),
    intro: l(
      'The pawn is only the entrance fee. Your real plans are the d-file, timely e5 breaks, pressure on d6 and move-order-specific knight jumps.',
      'El peón es solo la entrada. Tus verdaderos planes son la columna d, rupturas e5 oportunas, presión sobre d6 y saltos de caballo según el orden de jugadas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: CLASSICAL_END,
        before: CLASSICAL_END_LAST,
        text: l("In the Classical structure Black has stopped e5 with …e5.", "En la estructura clásica las negras frenaron e5 con …e5."),
        arrows: [...arrows('plan', 'a1c1 a2a3 b2b4'), ...arrows('key', 'd1d6 f3d4')],
        marks: [marks('key', 'd6')[0], marks('key', 'd5')[0]],
      },
      
      
      {
        kind: 'puzzle',
        fen: CLASSICAL_BG4,
        before: CLASSICAL_BG4_LAST,
        text: l("Use Palkovi’s direct antidote.", "Usa el antídoto directo de Palkovi."),
        moves: uci(CLASSICAL_BG4, 'h3 Bh5 g4 Bg6 Nh4'),
        why: l("h3 asks the question, g4 gains space, and Nh4 exploits the bishop’s exposed position. White is not passive: the pin becomes a kingside attacking asset.", "h3 pregunta, g4 gana espacio y Ch4 explota la posición expuesta del alfil."),
        arrows: [...arrows('plan', 'h2h3 g2g4 f3h4'), ...arrows('threat', 'h4g6')],
        marks: marks('key', 'g6'),
      },
      {
        kind: 'concept',
        fen: CHICAGO_TEST,
        before: CHICAGO_TEST_LAST,
        text: l("The Chicago rook has reached d7.", "La torre del Chicago llegó a d7."),
        arrows: [...arrows('route', 'c3a4'), ...arrows('threat', 'a4b6 a4c5')],
        marks: [marks('weak', 'b5')[0], marks('key', 'd7')[0]],
      },
      {
        kind: 'puzzle',
        fen: CHICAGO_TEST,
        before: CHICAGO_TEST_LAST,
        text: l("If Black grabs the knight, point the bishop at the uncastled king at once.", "Si Negras toma el caballo, apunta enseguida con el alfil al rey sin enrocar."),
        moves: uci(CHICAGO_TEST, 'Na4 bxa4 Bxa4'),
        why: l(
          'Na4! forces a decision. After bxa4, Bxa4 points at the uncastled king and the b5 pawn structure has disappeared. The follow-up is Rac1 and e5, exploiting the rook on d7.',
          '¡Ca4! obliga a decidir. Tras bxa4, Axa4 apunta al rey no enrocado y la estructura del peón b5 desapareció. La continuación es Tac1 y e5, explotando la torre en d7.',
        ),
        arrows: [...arrows('key', 'b3a4'), ...arrows('threat', 'a4e8 a1c1 e4e5')],
        marks: [marks('key', 'a4')[0], marks('weak', 'e8')[0]],
      },
      
      
      {
        kind: 'concept',
        fen: after("Na4 bxa4 Bxa4 Bb7 Rac1 Nf6", CHICAGO_TEST),
        before: H3_BRANCH_LAST,
        text: l("Na4 forces the decision — bishop aims at the uncastled king.", "Ca4 fuerza la decisión: el alfil apunta al rey sin enrocar."),
        arrows: [...arrows('key', 'h2h3'), ...arrows('plan', 'c8e6 d8e8 e8g6')],
        marks: [marks('key', 'e5')[0], marks('key', 'g6')[0]],
      },
    ],
  },
  {
    id: 'morra-gambit-traps',
    category: 'systems',
    system: 'morra-gambit',
    level: 3,
    side: 'w',
    title: l('Punish Morra greed and autopilot', 'Castiga la codicia y el piloto automático'),
    intro: l(
      'The Morra’s traps are not cheap tricks: they are the tactical proof behind development, open diagonals and exact timing. Learn both how to spring them and how not to fall into Black’s.',
      'Las trampas del Morra no son trucos baratos: son la prueba táctica del desarrollo, las diagonales abiertas y la sincronización exacta. Aprende a armarlas y a no caer en las de las negras.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: QUEEN_CORNER,
        before: QUEEN_CORNER_LAST,
        text: l("Black’s …b5 looks like a free tempo on the bishop.", "La …b5 negra parece un tiempo gratis sobre el alfil."),
        arrows: [...arrows('threat', 'c4f7 d1d5'), ...arrows('key', 'd5a8')],
        marks: [marks('weak', 'f7')[0], marks('key', 'a8')[0]],
      },
      {
        kind: 'puzzle',
        fen: QUEEN_CORNER,
        before: QUEEN_CORNER_LAST,
        text: l("Do not panic when the queen is surrounded on a8.", "Arma toda la trampa de la dama en la esquina."),
        moves: uci(QUEEN_CORNER, 'Qd5 bxc4 Qxa8 Qc7 Nd5 Qb7 f3 Nc6 Qxb7'),
        why: l("Qd5! hits b5 and f7 at once. After …bxc4, Qxa8 wins the rook — the queen raid pays.", "¡Dd5! golpea b5 y f7 a la vez. Tras …bxc4, Dxa8 gana la torre: la incursión de la dama rinde."),
        arrows: [...arrows('key', 'd1d5 d5a8 a8b7'), ...arrows('threat', 'c3d5')],
        marks: [marks('weak', 'f7')[0], marks('key', 'a8')[0], marks('key', 'd5')[0]],
      },
      
      {
        kind: 'puzzle',
        fen: SIBERIAN_CHOICE,
        before: SIBERIAN_CHOICE_LAST,
        text: l("Refute the Siberian move order.", "Refuta el orden del Siberiano."),
        moves: uci(SIBERIAN_CHOICE, 'Nb5 Qb8 e5 a6 exf6 axb5 fxg7'),
        why: l("Nb5! changes the story before …Ng4 appears. After e5 a6, exf6 breaks the position open — axb5 fxg7 leaves Black's bishop pair broken for good.", "¡Cb5! cambia la historia antes de que aparezca …Cg4."),
        arrows: [...arrows('key', 'c3b5 e5f6 f6g7'), ...arrows('plan', 'e4e5')],
        marks: [marks('key', 'f6 g7')[0], marks('weak', 'e8')[0]],
      },
      {
        kind: 'puzzle',
        fen: EARLY_NF6,
        before: EARLY_NF6_LAST,
        text: l("Punish the move-order mistake.", "Castiga el error de orden."),
        moves: uci(EARLY_NF6, 'e5 Nxe5 Nxe5 dxe5 Bxf7+ Kxf7 Qxd8'),
        why: l("e5! arrives with tempo because the knight is already on f6. Best defence …Ng4 keeps the balance — only the autopilot recaptures …Nxe5 fxe5 …dxe5 walk into Bxf7+: the centre opens on Black’s king, and Qxd8 wins the rook.", "¡e5! llega con tempo porque el caballo ya está en f6. La mejor defensa, …Cg4, mantiene el equilibrio: solo las recapturas automáticas …Cxe5 fxe5 …dxe5 entran en Axf7+: el centro se abre sobre el rey negro y Dxd8 gana la torre."),
        arrows: [...arrows('key', 'e4e5 c4f7 d1d8'), ...arrows('threat', 'f7e8')],
        marks: [marks('weak', 'f7')[0], marks('key', 'd8')[0]],
      },
      
      {
        kind: 'concept',
        fen: CHICAGO_NB5,
        before: CHICAGO_NB5_LAST,
        text: l("The rook-first Chicago order can be hit the other way too.", "El orden Chicago con la torre primero también puede castigarse del otro modo."),
        arrows: [...arrows('key', 'c3b5'), ...arrows('threat', 'a6b5 e2b5 b5e8')],
        marks: [marks('weak', 'b5')[0], marks('weak', 'e8')[0]],
      },
      {
        kind: 'puzzle',
        fen: CHICAGO_NB5,
        before: CHICAGO_NB5_LAST,
        text: l("Open the diagonal before Black can castle.", "Abre la diagonal antes de que las negras enroquen."),
        moves: uci(CHICAGO_NB5, 'Nb5 axb5 Qxb5'),
        why: l(
          'Nb5! invites axb5, after which Qxb5 lands with crushing pressure along the diagonal toward e8. Material matters less than Black’s frozen development and central king.',
          '¡Cb5! invita axb5, tras lo cual Dxb5 entra con presión aplastante por la diagonal hacia e8. El material importa menos que el desarrollo congelado y el rey central negros.',
        ),
        arrows: [...arrows('key', 'c3b5 e2b5'), ...arrows('threat', 'b5e8 b5b7')],
        marks: [marks('key', 'b5')[0], marks('weak', 'e8')[0]],
      },
      {
        kind: 'concept',
        fen: after("Nxb5 axb5 Qxb5 Nge7 Ba4 e5", CHICAGO_NB5),
        text: l(
          "Nb5! invites axb5, after which Qxb5 lands with crushing pressure along the diagonal toward e8.",
          "¡Cb5! invita axb5, tras lo cual Dxb5 entra con presión aplastante por la diagonal hacia.",
        ),
        arrows: [...arrows('key', 'c3b5 e2b5'), ...arrows('threat', 'b5e8 b5b7')],
        marks: [marks('key', 'b5')[0], marks('weak', 'e8')[0]],
      },
    ],
  },
]
