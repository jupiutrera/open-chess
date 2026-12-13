import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Swapnil Dhopade, Playing the Petroff (Quality Chess, primary) for every
// repertoire choice — 3...Nxe4! vs 3.d4, 3...Bb4!? vs 3.Nc3, and the modern 5.Nc3 Nxc3 main
// line against 3.Nxe5. The Stafford Gambit is rejected as a weapon, exactly as the book does.
// Text is original.

export const PETROFF_INFO: SystemInfo = {
  id: 'petroff',
  side: 'b',
  family: 'vs-e4',
  name: { en: 'The Petroff', es: 'La Petroff' },
  tagline: { en: 'Counterattack e4, question the knight first, win the endgame', es: 'Contraataca e4, interroga primero al caballo y gana el final' },
}

const START = after('')
const START_LAST = lastMoveOf('')

const MAIN_B = 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Bf4 O-O Qd2 Nd7 O-O-O Nc5'
const MAIN_B_NOTES = {
  1: l('Mirror the centre pawn. The Petroff begins in symmetry, but you are the one who chooses the fight.', 'Refleja el peón central. La Petroff empieza en simetría, pero eres tú quien elige la batalla.'),
  3: l('Counterattack e4 instead of defending e5. This knight move is the soul of the Petroff.', 'Contraataca e4 en vez de defender e5. Esta jugada de caballo es el alma de la Petroff.'),
  5: l('Question the knight first. …d6 must come before capturing e4 — the order is the whole opening.', 'Interroga primero al caballo. …d6 debe preceder a la captura de e4: el orden es toda la apertura.'),
  7: l('Now take e4. With the white knight back on f3, the capture is safe and level.', 'Ahora toma e4. Con el caballo blanco de vuelta en f3, la captura es segura.'),
  9: l('Trade instead of retreating. The doubled c-pawns are your long-term endgame asset.', 'Cambia en vez de retirarte. Los peones doblados en c son tu ventaja de final a largo plazo.'),
  11: l('Develop the bishop to e7 and prepare short castling. Solid here is strong, not passive.', 'Desarrolla el alfil a e7 y prepara el enroque corto. Ser sólido aquí es fuerza, no pasividad.'),
  13: l('Castle short. Whatever White prepares, your king belongs on g8 in this system.', 'Enroca corto. Lo que preparen las blancas, tu rey pertenece a g8 en este sistema.'),
  15: l('Reroute the queen knight through d7. Its next jump depends on where White puts the bishop.', 'Reencamina el caballo de dama por d7. Su próximo salto depende de dónde pongan el alfil.'),
  17: l('With the bishop on f4, …Nc5 is the correct route — active, central, and hitting at White’s camp.', 'Con el alfil en f4, …Cc5 es la ruta correcta: activo, central y molestando el campo blanco.'),
}
const MAIN_B_THEIR_NOTES = {
  0: l('White claims central space with the king pawn; you answer symmetrically before counterattacking.', 'Las blancas toman espacio central con el peón de rey; respondes en simetría antes de contraatacar.'),
  2: l('White develops and attacks e5, expecting a passive defence; your …Nf6 ignores the threat.', 'Las blancas desarrollan y atacan e5 esperando una defensa pasiva; tu …Cf6 ignora la amenaza.'),
  4: l('White grabs the e5 pawn — the critical test of the Petroff. Your …d6 must question the knight at once.', 'Las blancas toman el peón e5, la prueba crítica de la Petroff. Tu …d6 debe interrogar al caballo de inmediato.'),
  6: l('The knight retreats to f3 and the e-file tension clears; only now is …Nxe4 safe for you.', 'El caballo retrocede a f3 y la tensión de la columna e se despeja; solo ahora …Cxe4 es segura.'),
  8: l('White chooses the modern main line: trade the knight, develop fast and castle long.', 'Las blancas eligen la variante principal moderna: cambiar el caballo, desarrollar rápido y enrocar largo.'),
  10: l('White accepts doubled c-pawns in exchange for speed — quick bishops, Qd2 and long castling.', 'Las blancas aceptan peones doblados en c a cambio de velocidad: alfiles rápidos, Dd2 y enroque largo.'),
  12: l('The bishop comes to f4 eyeing c7 and supporting the long castle; your knight answers with the c5 route.', 'El alfil sale a f4 mirando c7 y apoyando el enroque largo; tu caballo responde con la ruta c5.'),
  14: l('White connects the rooks and prepares queenside castling, sometimes with Bh6 ideas.', 'Las blancas conectan torres y preparan el enroque largo, a veces con ideas de Ah6.'),
  16: l('White castles long and declares the opposite-side race; your counterplay will come on the queenside with …c5.', 'Las blancas enrocan largo y declaran la carrera de flancos opuestos; tu contrajuego vendrá en el flanco de dama con …c5.'),
}

const MAIN_A = 'e4 e5 Nf3 Nf6 d4 Nxe4 dxe5 d5 Nbd2 Nxd2 Qxd2 c5 c4 d4 Bd3 Nc6 O-O Be7'
const MAIN_A_NOTES = {
  1: l('Mirror the centre pawn and wait to see White’s third move.', 'Refleja el peón central y espera la tercera jugada blanca.'),
  3: l('Counterattack e4. Against 3.d4 you still play the Petroff, not a passive defence.', 'Contraataca e4. Contra 3.d4 sigues jugando la Petroff, no una defensa pasiva.'),
  5: l('Strike the knight into e4 before White’s centre consolidates. Dhopade’s choice — never the passive …exd4.', 'Salta a e4 antes de que el centro blanco se consolide. La elección de Dhopade, nunca el pasivo …exd4.'),
  7: l('Anchor the knight with …d5. If White captures en passant you develop with tempo.', 'Ancla el caballo con …d5. Si las blancas capturan al paso, desarrollas con tiempo.'),
  9: l('Trade the challenging knight rather than retreating. Your structure stays healthy and compact.', 'Cambia el caballo que te desafía en vez de retirarte. Tu estructura queda sana y compacta.'),
  11: l('Hit the white pawn chain with …c5! before White consolidates. This is the key move of the whole line.', 'Golpea la cadena blanca con …c5! antes de que se consoliden. Es la jugada clave de toda la línea.'),
  13: l('Push past with …d4 when White squeezes with c4. You gain space on your own terms.', 'Avanza con …d4 cuando las blancas aprietan con c4. Ganas espacio en tus propios términos.'),
  15: l('Develop the knight with central pressure. The e5 pawn is a permanent target now.', 'Desarrolla el caballo con presión central. El peón e5 ya es un objetivo permanente.'),
  17: l('Finish development. Your plans include …Bg4 or …Be6, …Qd7 and sometimes even castling long.', 'Completa el desarrollo. Tus planes incluyen …Ag4 o …Ae6, …Dd7 y a veces incluso el enroque largo.'),
}
const MAIN_A_THEIR_NOTES = {
  0: l('White claims central space with the king pawn; you answer symmetrically before counterattacking.', 'Las blancas toman espacio central con el peón de rey; respondes en simetría antes de contraatacar.'),
  2: l('White develops and attacks e5, expecting a passive defence; your …Nf6 ignores the threat.', 'Las blancas desarrollan y atacan e5 esperando una defensa pasiva; tu …Cf6 ignora la amenaza.'),
  4: l('White strikes the centre directly instead of taking on e5; the looseness allows your …Nxe4.', 'Las blancas golpean el centro directamente en vez de tomar e5; esa soltura permite tu …Cxe4.'),
  6: l('White closes the centre and keeps a space edge; your …d5 anchors the knight on e4.', 'Las blancas cierran el centro y conservan ventaja de espacio; tu …d5 ancla el caballo en e4.'),
  8: l('The knight challenges your e4 outpost without weakening anything; trading it off is the clean answer.', 'El caballo desafía tu puesto en e4 sin debilitar nada; cambiarlo es la respuesta limpia.'),
  10: l('White recaptures with the queen and keeps both bishops, but has no time to consolidate against …c5!.', 'Las blancas retoman con la dama y conservan los alfiles, pero no tienen tiempo de consolidarse contra …c5!.'),
  12: l('White squeezes with c4 and grabs space; your …d4 push takes the structure on your terms.', 'Las blancas aprietan con c4 y toman espacio; tu avance …d4 fija la estructura en tus términos.'),
  14: l('The bishop develops actively, eyeing h7 and covering e4; you simply build around it.', 'El alfil se desarrolla activo, mirando h7 y cubriendo e4; tú simplemente construyes alrededor.'),
  16: l('White castles short and finishes the shell; your …Be7 completes a solid, target-rich position.', 'Las blancas enrocan corto y completan la coraza; tu …Ae7 completa una posición sólida con objetivos.'),
}

const BRANCH_A2 = 'e4 e5 Nf3 Nf6 d4 Nxe4 dxe5 d5 Nbd2 Nxd2 Bxd2 Be7 Bd3 c5 c3 Nc6'
const BRANCH_A2_NOTES = {
  1: l('Mirror the centre pawn.', 'Refleja el peón central.'),
  3: l('Counterattack e4 with the knight.', 'Contraataca e4 con el caballo.'),
  5: l('Strike into e4 before the centre consolidates.', 'Salta a e4 antes de que el centro se consolide.'),
  7: l('Anchor the knight with …d5.', 'Ancla el caballo con …d5.'),
  9: l('Trade the challenging knight instead of retreating.', 'Cambia el caballo que te desafía en vez de retirarte.'),
  11: l('Develop quietly. The bishop recapture is passive — you can afford the calmest development.', 'Desarrolla con calma. La recaptura de alfil es pasiva: puedes permitirte el desarrollo más tranquilo.'),
  13: l("Hit the centre with …c5 anyway.", "Golpea el centro con …c5 igualmente."),
  15: l('Develop toward the centre. The e5 pawn and the d4 square are your permanent targets.', 'Desarrolla hacia el centro. El peón e5 y la casilla d4 son tus objetivos permanentes.'),
}
const BRANCH_A2_THEIR_NOTES = {
  0: l('White claims central space with the king pawn.', 'Las blancas toman espacio central con el peón de rey.'),
  2: l('White develops and attacks e5.', 'Las blancas desarrollan y atacan e5.'),
  4: l('White strikes the centre directly with d4.', 'Las blancas golpean el centro directamente con d4.'),
  6: l('White closes the centre and keeps a space edge.', 'Las blancas cierran el centro y conservan ventaja de espacio.'),
  8: l('The knight challenges your e4 outpost.', 'El caballo desafía tu puesto en e4.'),
  10: l('White recaptures with the bishop — quieter than Qxd2 but far less testing.', 'Las blancas retoman con el alfil: más tranquilo que Dxd2 pero mucho menos exigente.'),
  12: l('The bishop aims at your kingside; hit back in the centre before White castles.', 'El alfil apunta a tu flanco de rey; contraataca en el centro antes de que enroquen.'),
  14: l('White reinforces d4 with c3; keep developing with central pressure.', 'Las blancas refuerzan d4 con c3; sigue desarrollando con presión central.'),
}

const BRANCH_B2 = 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Bd6 O-O O-O c4 c6'
const BRANCH_B2_NOTES = {
  1: l('Mirror the centre pawn.', 'Refleja el peón central.'),
  3: l('Counterattack e4 with the knight.', 'Contraataca e4 con el caballo.'),
  5: l('Question the e5 knight first — always before taking on e4.', 'Interroga primero al caballo de e5, siempre antes de tomar en e4.'),
  7: l('Now the capture is safe. Take e4.', 'Ahora la captura es segura. Toma e4.'),
  9: l('Meet White’s classical centre with your own anchor. …d5 supports the knight and claims your share.', 'Responde al centro clásico blanco con tu propio ancla. …d5 apoya al caballo y reclama tu parte.'),
  11: l('Develop the bishop actively. It eyes the kingside while your knight stays planted on e4.', 'Desarrolla el alfil activamente. Mira el flanco de rey mientras tu caballo sigue plantado en e4.'),
  13: l('Castle into the tabiya. Both sides know this position — the plans decide it.', 'Enroca hacia el tabiya. Ambos bandos conocen esta posición: los planes la deciden.'),
  15: l('Support d5 with …c6. Solid, flexible, and ready for …Na6 or …Bf5 depending on White.', 'Apoya d5 con …c6. Sólido, flexible y listo para …Ca6 o …Af5 según jueguen las blancas.'),
}
const BRANCH_B2_THEIR_NOTES = {
  0: l('White claims central space with the king pawn.', 'Las blancas toman espacio central con el peón de rey.'),
  2: l('White develops and attacks e5.', 'Las blancas desarrollan y atacan e5.'),
  4: l('White grabs the e5 pawn — the critical test.', 'Las blancas toman el peón e5: la prueba crítica.'),
  6: l('The knight retreats and the e-file clears.', 'El caballo retrocede y la columna e se despeja.'),
  8: l('White chooses the classical main line, building a full centre instead of trading knights.', 'Las blancas eligen la variante principal clásica, construyendo un centro completo en vez de cambiar caballos.'),
  10: l('The bishop develops actively and eyes your e4 knight.', 'El alfil se desarrolla activo y mira a tu caballo de e4.'),
  12: l('White secures the king before pressing with c4.', 'Las blancas aseguran al rey antes de presionar con c4.'),
  14: l('White questions your centre with c4; …c6 is the solid answer holding everything together.', 'Las blancas cuestionan tu centro con c4; …c6 es la respuesta sólida que lo mantiene todo unido.'),
}

const BRANCH_C = 'e4 e5 Nf3 Nf6 Nc3 Bb4 Nxe5 O-O Be2 Re8 Nd3 Bxc3 dxc3 Nxe4 O-O d6'
const BRANCH_C_NOTES = {
  1: l('Mirror the centre pawn.', 'Refleja el peón central.'),
  3: l('Counterattack e4 with the knight.', 'Contraataca e4 con el caballo.'),
  5: l('Stay a Petroff player: …Bb4!? pins, prepares fast castling and avoids the Four Knights entirely.', 'Sigue siendo petroffista: …Ab4!? clava, prepara un enroque rápido y evita por completo los Cuatro Caballos.'),
  7: l('Castle at once. The e5 pawn is a loan — you will collect it back in a few moves.', 'Enroca de inmediato. El peón de e5 es un préstamo: lo recuperarás en pocas jugadas.'),
  9: l('Put the rook on the e-file. The knight on e5 is pinned to the king’s file and must retreat.', 'Coloca la torre en la columna e. El caballo de e5 está clavado contra la columna del rey y debe retroceder.'),
  11: l('Give up the bishop pair to regain the pawn. White’s queenside structure pays the price.', 'Entrega la pareja de alfiles para recuperar el peón. La estructura blanca del flanco de dama paga el precio.'),
  13: l('Collect the e4 pawn. Material is level and your structure is the healthier one.', 'Cobra el peón de e4. El material está igualado y tu estructura es la más sana.'),
  15: l('Post the d-pawn on a dark square to complement your remaining bishop. The b8 knight will come to d7.', 'Coloca el peón d en casilla negra para complementar a tu alfil. El caballo de b8 vendrá a d7.'),
}
const BRANCH_C_THEIR_NOTES = {
  0: l('White claims central space with the king pawn.', 'Las blancas toman espacio central con el peón de rey.'),
  2: l('White develops and attacks e5.', 'Las blancas desarrollan y atacan e5.'),
  4: l('White invites the Four Knights; your …Bb4 declines the invitation.', 'Las blancas invitan a los Cuatro Caballos; tu …Ab4 rechaza la invitación.'),
  6: l('White grabs the e5 pawn but cannot hold it — your pieces are already pointing at e-file.', 'Las blancas toman el peón e5 pero no pueden conservarlo: tus piezas ya apuntan a la columna e.'),
  8: l('The bishop defends and prepares castling while the knight is attacked.', 'El alfil defiende y prepara el enroque mientras el caballo está atacado.'),
  10: l('The knight drops back to d3, still eyeing your bishop; you trade on your own terms.', 'El caballo retrocede a d3, aún mirando a tu alfil; tú cambias en tus propios términos.'),
  12: l('White accepts doubled c-pawns and keeps the two bishops as compensation.', 'Las blancas aceptan peones doblados en c y conservan los dos alfiles como compensación.'),
  14: l('White castles and counts on the bishop pair; your better structure and clear squares are your answer.', 'Las blancas enrocan y confían en la pareja de alfiles; tu mejor estructura y casillas claras son tu respuesta.'),
}


const PREMATURE = 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6'
const PREMATURE_FEN = after(PREMATURE)
const PREMATURE_LAST = lastMoveOf(PREMATURE)
const ORDER_QUIZ = after('e4 e5 Nf3 Nf6 Nxe5')
const ORDER_QUIZ_LAST = lastMoveOf('e4 e5 Nf3 Nf6 Nxe5')
const F6_QUIZ = after('e4 e5 Nf3 Nf6 Bc4 Nxe4 Nc3 Nxc3 dxc3')
const F6_QUIZ_LAST = lastMoveOf('e4 e5 Nf3 Nf6 Bc4 Nxe4 Nc3 Nxc3 dxc3')

const PETROFF_SETUP: Lesson = {
  id: 'petroff-setup',
  category: 'systems',
  system: 'petroff',
  level: 1,
  side: 'b',
  title: l('Build the Petroff from move one', 'Construye la Petroff desde la primera jugada'),
  intro: l(
    'The Petroff does not defend e5 — it counterattacks e4. Build the repertoire by hand: the modern main line, the 3.d4 strike and the …Bb4 answer to 3.Nc3, in the exact move orders Dhopade trusts.',
    'La Petroff no defiende e5: contraataca e4. Construye el repertorio con tus manos: la variante principal moderna, el golpe contra 3.d4 y la respuesta …Ab4 a 3.Cc3, en los órdenes exactos en los que confía Dhopade.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(MAIN_B),
      before: lastMoveOf(MAIN_B),
      text: l("Petroff shell: knights traded, king safe, knight rerouted.", "Cáscara Petroff: caballos cambiados, rey seguro, caballo recolocado."),
      arrows: [...arrows('plan', 'b8d7 d7c5'), ...arrows('route', 'f8e7')],
      marks: [marks('key', 'e4')[0], marks('key', 'c5')[0]],
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: MAIN_B, notes: MAIN_B_NOTES, theirNotes: MAIN_B_THEIR_NOTES, text: l("Play the modern main line against 3.Nxe5.", "Juega la variante principal moderna contra 3.Cxe5.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: MAIN_B, notes: MAIN_B_NOTES, theirNotes: MAIN_B_THEIR_NOTES, text: l('Now from memory. Same moves, same timing, no arrows.', 'Ahora de memoria. Mismas jugadas, misma sincronización, sin flechas.') },
    
    
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: MAIN_A, notes: MAIN_A_NOTES, theirNotes: MAIN_A_THEIR_NOTES, text: l("White strikes the centre with 3.d4.", "Las blancas golpean el centro con 3.d4.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: MAIN_A, notes: MAIN_A_NOTES, theirNotes: MAIN_A_THEIR_NOTES, text: l("The 3.d4 main line from memory, …Nxe4, …d5.", "La variante principal de 3.d4 de memoria, …Cxe4, …d5.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: BRANCH_A2, notes: BRANCH_A2_NOTES, theirNotes: BRANCH_A2_THEIR_NOTES, text: l("White recaptures with the bishop instead.", "Las blancas retoman con el alfil.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: BRANCH_B2, notes: BRANCH_B2_NOTES, theirNotes: BRANCH_B2_THEIR_NOTES, text: l("White chooses the classical 5.d4.", "Las blancas eligen el clásico 5.d4.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: BRANCH_C, notes: BRANCH_C_NOTES, theirNotes: BRANCH_C_THEIR_NOTES, text: l("White invites the Four Knights with 3.Nc3.", "Las blancas invitan a los Cuatro Caballos con 3.Cc3.") },
    {
      kind: 'concept',
      fen: after(MAIN_B),
          before: lastMoveOf(MAIN_B),
      text: l("Order is everything: …Nf6, …d6 questions, …Nxe4 only then.", "El orden lo es todo: …Nf6, …d6 pregunta, …Nxe4 solo después."),
      marks: [marks('key', 'e4')[0], marks('key', 'd6')[0], marks('key', 'c5')[0]],
      arrows: arrows('plan', 'g8f6 d7d6 f6e4'),
    },
  ],
}

export const PETROFF: Lesson[] = [
  PETROFF_SETUP,
  {
    id: 'petroff-plans',
    category: 'systems',
    system: 'petroff',
    level: 2,
    side: 'b',
    title: l('Counterplay in the Petroff structures', 'Contrajuego en las estructuras Petroff'),
    intro: l(
      'The Petroff is a counterpuncher’s opening. Learn where the knight belongs against each white setup, how the queenside offensive works, and which pawn breaks turn solid into superior.',
      'La Petroff es una apertura de contragolpe. Aprende dónde pertenece el caballo contra cada estructura blanca, cómo funciona la ofensiva de flanco de dama y qué rupturas convierten lo sólido en superior.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6 Bd3 c5'),
          before: lastMoveOf('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6 Bd3 c5'),
        text: l("…c5 seizes d4; …Qa5, …Rb8, …b5 attack queenside.", "…c5 toma d4; …Qa5, …Tb8, …b5 atacan el ala de dama."),
        arrows: [...arrows('plan', 'd8a5 a8b8 b7b5'), ...arrows('key', 'c7c5')],
        marks: [marks('key', 'd4')[0], marks('key', 'c5')[0]],
      },
      
      
      {
        kind: 'concept',
        fen: after('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6 Bd3 c5 Kb1'),
          before: lastMoveOf('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6 Bd3 c5 Kb1'),
        text: l("Kb1 looks like a useful waiting move, but it is the signal: …b5! hits immediately.", "Cb1 parece una jugada útil de espera, pero es la señal: ¡…b5! golpea de inmediato."),
        arrows: [...arrows('plan', 'b7b5'), ...arrows('threat', 'c8e6 e6a2')],
        marks: [marks('key', 'b5')[0], marks('weak', 'a2')[0]],
      },
      {
        kind: 'puzzle',
        fen: after('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6 Bd3 c5 Kb1'),
          before: lastMoveOf('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6 Bd3 c5 Kb1'),
        text: l("Start the queenside offensive.", "Inicia la ofensiva de flanco de dama y luego lleva."),
        moves: uci(after('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6 Bd3 c5 Kb1'), 'b5 Rhe1 Rb8'),
        why: l("…b5! is the Dhopade strike — the exact answer to Kb1.", "¡…b5! es el golpe de Dhopade: la respuesta exacta a Cb1."),
        arrows: [...arrows('plan', 'b5b4 b8b2'), ...arrows('key', 'a8b8')],
        marks: [marks('key', 'b5')[0], marks('weak', 'b2')[0]],
      },
      
      
      
      {
        kind: 'concept',
        fen: after("b5 Rhe1 Rb8 Bg5 Be6 Qf4", after('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O Nf6 Bd3 c5 Kb1')),
          before: lastMoveOf('e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7 Kxf7'),
        text: l("…b5 strikes, rook follows — the queenside offensive rolls.", "…b5 golpea, la torre sigue: la ofensiva de dama avanza."),
        arrows: [...arrows('plan', 'c7c5'), ...arrows('threat', 'e4e5 d2d4')],
        marks: [marks('key', 'c5')[0], marks('weak', 'f7')[0]],
      },
    ],
  },
  {
    id: 'petroff-traps',
    category: 'systems',
    system: 'petroff',
    level: 3,
    side: 'b',
    title: l('Petroff traps and punishments', 'Trampas y castigos de la Petroff'),
    intro: l(
      'The Petroff punishes greed and bad move orders — on both sides. Learn why the premature capture loses, how to smash the 3.Bc4 gambit, and the discovered check you must never walk into.',
      'La Petroff castiga la codicia y los malos órdenes, en ambos bandos. Aprende por qué la captura prematura pierde, cómo destrozar el gambito 3.Ac4 y el descubierto en el que nunca debes caer.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: ORDER_QUIZ,
          before: ORDER_QUIZ_LAST,
        text: l("Never grab e4 before …d6 questions the knight.", "Nunca tomes e4 antes de que …d6 pregunte al caballo."),
        arrows: [...arrows('threat', 'd1e2'), ...arrows('key', 'd7d6')],
        marks: [marks('key', 'd6')[0], marks('weak', 'e4')[0]],
      },
      
      {
        kind: 'puzzle',
        fen: PREMATURE_FEN,
          before: PREMATURE_LAST,
        text: l("Play the punishment yourself — strike.", "Juega tú el castigo: golpea."),
        moves: uci(PREMATURE_FEN, 'Nc6+ Be7 Nxd8'),
        why: l("Nc6+! is a discovered check — the white queen fires down the e-file while the knight attacks the queen on d8.", "¡Cc6+! es un descubierto: la dama blanca dispara por la columna e mientras el caballo ataca a la dama en d8."),
        arrows: [...arrows('key', 'e5c6'), ...arrows('threat', 'c6d8')],
        marks: [marks('weak', 'd8')[0], marks('key', 'c6')[0]],
      },
      
      
      {
        kind: 'puzzle',
        fen: F6_QUIZ,
          before: F6_QUIZ_LAST,
        text: l('Play the exact punishment: secure f7 first, then develop.', 'Ejecuta el castigo exacto: asegura f7 primero y luego desarrolla.'),
        moves: uci(F6_QUIZ, 'f6 O-O Nc6'),
        why: l("…f6! is the key move of the whole line.", "¡…f6! es la jugada clave de toda la línea."),
        arrows: [...arrows('key', 'f7f6'), ...arrows('route', 'b8c6')],
        marks: [marks('key', 'f6')[0], marks('key', 'e5')[0]],
      },
      
      {
        kind: 'puzzle',
        fen: after('e4 e5 Nf3 Nf6 d4 Nxe4 Nxe5 d6 Nxf7'),
          before: lastMoveOf('e4 e5 Nf3 Nf6 d4 Nxe4 Nxe5 d6 Nxf7'),
        text: l("Refute it at once.", "Refútalo de inmediato."),
        moves: uci(after('e4 e5 Nf3 Nf6 d4 Nxe4 Nxe5 d6 Nxf7'), 'Qe7 Qe2 Kxf7'),
        why: l("…Qe7! is check and an attack on the knight at the same time — then …Kxf7 wins it cleanly.", "¡…De7! es jaque y ataque al caballo al mismo tiempo: luego …Rxf7 lo gana limpio."),
        arrows: [...arrows('key', 'd8e7'), ...arrows('threat', 'e8f7 e7e1')],
        marks: [marks('weak', 'f7')[0], marks('key', 'e7')[0]],
      },
      {
        kind: 'puzzle',
        fen: after('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Bd3'),
          before: lastMoveOf('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Bd3'),
        text: l("Answer with Dhopade's bold strike.", "Responde con el golpe audaz de Dhopade."),
        moves: uci(after('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Bd3'), 'd5 O-O Be7'),
        why: l("…d5! boldly keeps the knight on e4 — the pawn defends it.", "¡…d5! mantiene audazmente al caballo en e4: el peón lo defiende. El plan blanco de c3, Ac2 y d4 tarda demasiado, y tras …Ae7 eres tú quien dirige el juego."),
        arrows: [...arrows('key', 'd7d5'), ...arrows('route', 'f8e7')],
        marks: [marks('key', 'd5')[0], marks('key', 'e4')[0]],
      },
      {
        kind: 'concept',
        fen: after("d5 O-O Be7 Re1 Nf6 c3", after('e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Bd3')),
          before: lastMoveOf('e4 e5 Nf3 Nf6 Nxe5 Nc6'),
        text: l("…d5 defends e4 — now you dictate play.", "…d5 defiende e4: ahora dictas el juego."),
        arrows: [...arrows('key', 'd7d6'), ...arrows('threat', 'c6e5')],
        marks: [marks('key', 'd6')[0], marks('weak', 'c6')[0]],
      },
    ],
  },
]
