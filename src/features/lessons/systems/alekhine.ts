import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Graham Burgess, Alekhine's Defence (primary, especially the Kengis
// repertoire and Chase ideas), and Sawyer's Alekhine games for supplementary sidelines. Text is original.

export const ALEKHINE_INFO: SystemInfo = {
  id: 'alekhine',
  side: 'b',
  family: 'vs-e4',
  name: { en: 'Alekhine Defence', es: 'Defensa Alekhine' },
  tagline: { en: 'Provoke the e5 wedge, undermine it, counterattack', es: 'Provoca la cuña e5, socávala y contraataca' },
}

const PROVOKED = after('e4 Nf6 e5 Nd5')
const PROVOKED_LAST = lastMoveOf('e4 Nf6 e5 Nd5')
const MODEL_CONTINUATION = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 Bc4 c6 O-O Bg7 Re1 O-O Bb3 Be6 c3')
const MODEL_CONTINUATION_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 Bc4 c6 O-O Bg7 Re1 O-O Bb3 Be6 c3')
const C4_CHALLENGE = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 c4 Nb6 Be3 Bg7 Nc3')
const C4_CHALLENGE_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 c4 Nb6 Be3 Bg7 Nc3')
const FOUR_NC3_SYNTH_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nc3 Nxc3 bxc3 dxe5')
const QF3_GREED = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 Qf3 e6 c4 Nb4 Qxb7')
const QF3_GREED_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 Qf3 e6 c4 Nb4 Qxb7')
const CHASE_TRAP = after('e4 Nf6 e5 Nd5 c4 Nb6 c5 Nd5 Bc4 e6 Nc3 Bxc5 d4 Bb4 Qg4 Nxc3 bxc3')
const CHASE_TRAP_LAST = lastMoveOf('e4 Nf6 e5 Nd5 c4 Nb6 c5 Nd5 Bc4 e6 Nc3 Bxc5 d4 Bb4 Qg4 Nxc3 bxc3')
const KENGIS_TACTIC = after('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 Bc4 c6 O-O Bg7 Nd2 Nd7 Ndf3 O-O c3 Nxe5 Nxe5 Be6 Nd3')
const KENGIS_TACTIC_LAST = lastMoveOf('e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 Bc4 c6 O-O Bg7 Nd2 Nd7 Ndf3 O-O c3 Nxe5 Nxe5 Be6 Nd3')

const START = after('')
const START_LAST = lastMoveOf('')
const AL_MAIN = 'e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 Bc4 c6 O-O Bg7 Re1 O-O Bb3 Be6'
const AL_MAIN_NOTES = {
  1: l('Challenge e4 immediately. You invite the pawn forward instead of defending passively.', 'Desafía e4 de inmediato. Invitas al peón a avanzar en vez de defenderte pasivamente.'),
  3: l('Centralise the knight when it is kicked. d5 is a strong post, not a retreat of shame.', 'Centraliza el caballo cuando lo expulsan. d5 es un puesto fuerte, no una retirada vergonzosa.'),
  5: l('Undermine the wedge at once. The e5 pawn is space today and a target tomorrow.', 'Socava la cuña de inmediato. El peón e5 hoy es espacio y mañana será objetivo.'),
  7: l('Exchange the advanced pawn before White surrounds it with pieces.', 'Cambia el peón avanzado antes de que las blancas lo rodeen de piezas.'),
  9: l("Choose the Kengis move …g6.", "Elige la jugada Kengis …g6."),
  11: l('Support d5 and prepare the freeing …c5 break. This small pawn move is the Kengis backbone.', 'Apoya d5 y prepara la ruptura liberadora …c5. Este pequeño peón es la espina dorsal Kengis.'),
  13: l('Complete the fianchetto. The g7 bishop protects the king and watches the central dark squares.', 'Completa el fianchetto. El alfil de g7 protege al rey y vigila las casillas negras centrales.'),
  15: l('Castle before opening the centre. Counterplay is strongest when your king is already safe.', 'Enroca antes de abrir el centro. El contrajuego es más fuerte cuando tu rey ya está seguro.'),
  17: l('Develop the bishop to e6 and challenge White’s active bishop. The knight on d5 still waits for the right moment.', 'Desarrolla el alfil a e6 y desafía al alfil activo blanco. El caballo de d5 aún espera el momento justo.'),
}
const AL_MAIN_THEIR_NOTES = {
  0: l('White claims the centre and opens lines for the queen and bishop; your knight starts the provocation.', 'Las blancas toman el centro y abren líneas para dama y alfil; tu caballo inicia la provocación.'),
  2: l('White accepts the invitation and gains space, but the pawn on e5 becomes a fixed target.', 'Las blancas aceptan la invitación y ganan espacio, pero el peón e5 se vuelve un objetivo fijo.'),
  4: l('White supports the wedge with d4 and tries to make the space grab permanent.', 'Las blancas apoyan la cuña con d4 e intentan hacer permanente la conquista de espacio.'),
  6: l('White develops and defends e5, preparing to recapture without losing the centre.', 'Las blancas desarrollan y defienden e5, preparando recapturar sin perder el centro.'),
  8: l('White recaptures toward the centre and posts a knight deep in your half.', 'Las blancas recapturan hacia el centro y plantan un caballo en tu mitad.'),
  10: l('White develops the bishop actively and eyes the knight, f7 and the central light squares.', 'Las blancas desarrollan el alfil activamente y miran al caballo, f7 y las casillas claras centrales.'),
  12: l('White castles before deciding how to protect the advanced knight and central pawns.', 'Las blancas enrocan antes de decidir cómo proteger el caballo avanzado y los peones centrales.'),
  14: l('White centralises the rook and prepares to keep e5 defended for as long as possible.', 'Las blancas centralizan la torre y preparan mantener defendido e5 el mayor tiempo posible.'),
  16: l('White retreats the bishop rather than exchange it, preserving pressure on the light squares.', 'Las blancas retiran el alfil en vez de cambiarlo, conservando presión sobre las casillas claras.'),
}
const AL_DXE5 = 'e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 dxe5 Bg4 h3 Bxf3 Qxf3 e6'
const AL_DXE5_NOTES = {
  1: l('Challenge e4 immediately; the same provocation applies before White chooses the recapture.', 'Desafía e4 de inmediato; la misma provocación sirve antes de que las blancas elijan la recaptura.'),
  3: l('Centralise the knight and make White support the advanced pawn.', 'Centraliza el caballo y obliga a las blancas a apoyar el peón avanzado.'),
  5: l('Undermine e5 at once; the whole move order is built around this lever.', 'Socava e5 de inmediato; todo el orden de jugadas gira alrededor de esta palanca.'),
  7: l('Exchange the wedge while inviting White to choose how the centre will look.', 'Cambia la cuña e invita a las blancas a elegir cómo quedará el centro.'),
  9: l('Switch to …Bg4 when the pawn recaptures. Pin the knight that would defend the loose e5 pawn.', 'Cambia a …Ag4 cuando el peón recaptura. Clava al caballo que defendería el peón flojo e5.'),
  11: l('Exchange the defender instead of retreating. White’s queen must leave its ideal square.', 'Cambia al defensor en vez de retirarte. La dama blanca debe abandonar su casilla ideal.'),
  13: l('Build the compact …e6 wall and keep the e5 pawn as a long-term target.', 'Construye el muro compacto …e6 y conserva el peón e5 como objetivo a largo plazo.'),
}
const AL_DXE5_THEIR_NOTES = {
  0: l('White claims the centre; your knight starts the familiar provocation.', 'Las blancas toman el centro; tu caballo inicia la provocación familiar.'),
  2: l('White gains space and expects your knight to waste time.', 'Las blancas ganan espacio y esperan que tu caballo pierda tiempo.'),
  4: l('White supports e5 with d4 and tries to build a fixed broad centre.', 'Las blancas apoyan e5 con d4 e intentan construir un centro amplio fijo.'),
  6: l('White develops and prepares to recapture on e5 with either knight or pawn.', 'Las blancas desarrollan y preparan recapturar en e5 con caballo o peón.'),
  8: l('White recaptures with the pawn, keeping pieces at home but leaving e5 exposed.', 'Las blancas recapturan con el peón, manteniendo las piezas atrás pero dejando e5 expuesto.'),
  10: l('White questions the bishop immediately, but spends a tempo before developing.', 'Las blancas interrogan al alfil de inmediato, pero gastan un tiempo antes de desarrollar.'),
  12: l('White recaptures with the queen and centralises it early, accepting a future target.', 'Las blancas recapturan con la dama y la centralizan pronto, aceptando un objetivo futuro.'),
}
const AL_BXC3 = 'e4 Nf6 e5 Nd5 Nc3 Nxc3 bxc3 d5 d4 c5 Nf3 Nc6 Be2 Bg4 O-O e6'
const AL_BXC3_NOTES = {
  1: l('Challenge e4 immediately; do not fear the direct knight attack on d5.', 'Desafía e4 de inmediato; no temas el ataque directo del caballo sobre d5.'),
  3: l('Centralise the knight and make White prove the attack is useful.', 'Centraliza el caballo y obliga a las blancas a demostrar que el ataque es útil.'),
  5: l('Exchange when challenged. Doubling White’s c-pawns is a structural achievement, not a concession.', 'Cambia cuando te desafíen. Doblar los peones c blancos es un logro estructural, no una concesión.'),
  7: l('Occupy the centre immediately with …d5. Speed matters more than preserving the knight.', 'Ocupa el centro de inmediato con …d5. La velocidad importa más que conservar el caballo.'),
  9: l('Strike with …c5 before White supports the broad centre. Attack both d4 and the doubled c-pawns.', 'Golpea con …c5 antes de que las blancas apoyen el centro amplio. Ataca d4 y los peones c doblados.'),
  11: l('Develop with pressure on d4 instead of defending passively.', 'Desarrolla con presión sobre d4 en vez de defenderte pasivamente.'),
  13: l('Pin the knight and add another question to White’s centre.', 'Clava al caballo y añade otra pregunta al centro blanco.'),
  15: l('Secure the king position with …e6 while keeping the central tension alive.', 'Asegura la posición del rey con …e6 manteniendo viva la tensión central.'),
}
const AL_BXC3_THEIR_NOTES = {
  0: l('White claims the centre; your knight starts the familiar provocation.', 'Las blancas toman el centro; tu caballo inicia la provocación familiar.'),
  2: l('White gains space and expects your knight to keep running.', 'Las blancas ganan espacio y esperan que tu caballo siga huyendo.'),
  4: l('White attacks d5 directly and invites the exchange that defines this branch.', 'Las blancas atacan d5 directamente e invitan al cambio que define esta rama.'),
  6: l('White recaptures toward the centre, but accepts doubled c-pawns and queenside weaknesses.', 'Las blancas recapturan hacia el centro, pero aceptan peones c doblados y debilidades laterales.'),
  8: l('White rebuilds the centre with d4 and hopes the pawn mass restricts you.', 'Las blancas reconstruyen el centro con d4 y esperan que la masa de peones te restrinja.'),
  10: l('White develops and protects the central squares before castling.', 'Las blancas desarrollan y protegen las casillas centrales antes de enrocar.'),
  12: l('White develops modestly and prepares to secure the king.', 'Las blancas desarrollan modestamente y preparan asegurar al rey.'),
  14: l('White castles, but the c3 and d4 pawns still need piece protection.', 'Las blancas enrocan, pero los peones c3 y d4 aún necesitan protección de piezas.'),
}
const AL_DXC3 = 'e4 Nf6 e5 Nd5 Nc3 Nxc3 dxc3 d5 Qf3 c6 Bf4 Bf5 O-O-O e6 Qe3 h6 h4 Qa5 Kb1 b5 Nf3 c5'
const AL_DXC3_NOTES = {
  1: l('Challenge e4 immediately; the direct Nc3 branch begins the same way.', 'Desafía e4 de inmediato; la rama directa Cc3 empieza igual.'),
  3: l('Centralise the knight and wait for White to choose the recapture.', 'Centraliza el caballo y espera que las blancas elijan la recaptura.'),
  5: l('Exchange the knight. You gain time for the centre while White’s pawn structure changes shape.', 'Cambia el caballo. Ganas tiempo para el centro mientras la estructura blanca cambia de forma.'),
  7: l('Occupy the centre with …d5 before White’s queen and bishops coordinate.', 'Ocupa el centro con …d5 antes de que la dama y los alfiles blancos se coordinen.'),
  9: l('Support the centre and keep the light squares firm before expanding.', 'Apoya el centro y mantén firmes las casillas claras antes de expandirte.'),
  11: l('Develop the bishop actively outside the pawn chain.', 'Desarrolla el alfil activamente fuera de la cadena de peones.'),
  13: l('Build the …e6 wall only after the bishop has escaped.', 'Construye el muro …e6 solo después de que el alfil escapó.'),
  15: l('Use …h6 to give the bishop air and slow White’s kingside pawn storm.', 'Usa …h6 para dar aire al alfil y frenar la avalancha blanca de rey.'),
  17: l('Activate the queen and start the queenside counterplay while White is committed long.', 'Activa la dama e inicia el contrajuego lateral cuando las blancas ya están comprometidas largo.'),
  19: l('Expand with …b5. This is not greed; it is the prepared minority-style pawn wave.', 'Expándete con …b5. No es codicia; es la ola de peones preparada en el flanco de dama.'),
  21: l('Add …c5 and open lines toward White’s king. The central occupation becomes a queenside attack.', 'Añade …c5 y abre líneas hacia el rey blanco. La ocupación central se convierte en ataque lateral.'),
}
const AL_DXC3_THEIR_NOTES = {
  0: l('White claims the centre; your knight starts the familiar provocation.', 'Las blancas toman el centro; tu caballo inicia la provocación familiar.'),
  2: l('White gains space and expects your knight to move again.', 'Las blancas ganan espacio y esperan que tu caballo se mueva otra vez.'),
  4: l('White attacks d5 directly, forcing the exchange you were already willing to make.', 'Las blancas atacan d5 directamente, forzando el cambio que ya estabas dispuesto a hacer.'),
  6: l('White recaptures with the d-pawn, avoiding doubled c-pawns but opening quick development for both sides.', 'Las blancas recapturan con el peón d, evitando doblar los c pero abriendo desarrollo rápido para ambos bandos.'),
  8: l('White centralises the queen early and prepares long castling.', 'Las blancas centralizan pronto la dama y preparan el enroque largo.'),
  10: l('White develops the bishop actively and supports the attacking setup.', 'Las blancas desarrollan el alfil activamente y apoyan la estructura de ataque.'),
  12: l('White castles long and announces a race: your queenside play must be direct.', 'Las blancas enrocan largo y anuncian una carrera: tu juego lateral debe ser directo.'),
  14: l('White centralises the queen more safely and keeps the kingside pawn storm available.', 'Las blancas centralizan la dama más segura y mantienen disponible la avalancha de rey.'),
  16: l('White pushes h4 and tries to make your fianchetto-free king position uncomfortable.', 'Las blancas empujan h4 e intentan incomodar a tu rey sin fianchetto.'),
  18: l('White steps off the c-file and admits your queenside expansion is dangerous.', 'Las blancas salen de la columna c y admiten que tu expansión lateral es peligrosa.'),
  20: l('White develops the last knight, but your …c5 opens lines before the attack lands.', 'Las blancas desarrollan el último caballo, pero tu …c5 abre líneas antes de que llegue el ataque.'),
}
const AL_CHASE = 'e4 Nf6 e5 Nd5 c4 Nb6 c5 Nd5 Nc3 e6 d4 Nxc3 bxc3 b6 cxb6 axb6 Nf3 Bb7'
const AL_CHASE_NOTES = {
  1: l('Challenge e4 and invite the chase. Every pawn step forward is a square left behind.', 'Desafía e4 e invita a la persecución. Cada paso de peón deja casillas atrás.'),
  3: l('Centralise the knight; the first chase has not harmed you.', 'Centraliza el caballo; la primera persecución no te ha dañado.'),
  5: l('Retreat with tempo and tempt the c-pawn one step too far.', 'Retrocede con tiempo y tienta al peón c a dar un paso de más.'),
  7: l('Return to d5. The knight lost time, but White paid with an overextended pawn chain.', 'Vuelve a d5. El caballo perdió tiempo, pero las blancas pagaron con una cadena sobreextendida.'),
  9: l('Support the knight and open the dark bishop before striking the chain.', 'Apoya el caballo y abre el alfil de casillas negras antes de golpear la cadena.'),
  11: l('Exchange when the knight is challenged; doubled c-pawns weaken White’s queenside.', 'Cambia cuando el caballo sea desafiado; los peones c doblados debilitan el flanco de dama blanco.'),
  13: l('Attack the advanced c-pawn with …b6. The chase pawn becomes the target.', 'Ataca el peón c avanzado con …b6. El peón perseguidor se convierte en objetivo.'),
  15: l('Recapture with the a-pawn and open the a-file while keeping a healthy structure.', 'Recaptura con el peón a y abre la columna a manteniendo una estructura sana.'),
  17: l('Develop the bishop to b7 and point it at the centre White tried to build.', 'Desarrolla el alfil a b7 y apúntalo al centro que las blancas intentaron construir.'),
}
const AL_CHASE_THEIR_NOTES = {
  0: l('White claims the centre; your knight immediately asks for a decision.', 'Las blancas toman el centro; tu caballo pide de inmediato una decisión.'),
  2: l('White pushes the knight and gains space, accepting the Alekhine bargain.', 'Las blancas expulsan al caballo y ganan espacio, aceptando el trueque Alekhine.'),
  4: l('White starts the Chase Variation, using the c-pawn as a battering ram.', 'Las blancas inician la variante de la Persecución, usando el peón c como ariete.'),
  6: l('White chases the knight again and grabs queenside space, but leaves holes behind.', 'Las blancas persiguen otra vez al caballo y ganan espacio lateral, pero dejan huecos atrás.'),
  8: l('White attacks the knight a third time and tries to force a concession.', 'Las blancas atacan el caballo por tercera vez e intentan forzar una concesión.'),
  10: l('White builds the centre with d4 and hopes the c5-e5 chain will cramp you.', 'Las blancas construyen el centro con d4 y esperan que la cadena c5-e5 te ahogue.'),
  12: l('White recaptures toward the centre but accepts doubled c-pawns and a fragile queenside.', 'Las blancas recapturan hacia el centro pero aceptan peones c doblados y un flanco de dama frágil.'),
  14: l('White exchanges the overextended pawn before it becomes a permanent weakness.', 'Las blancas cambian el peón sobreextendido antes de que sea una debilidad permanente.'),
  16: l('White develops and protects the central squares after the structural exchange.', 'Las blancas desarrollan y protegen las casillas centrales tras el cambio estructural.'),
}

const ALEKHINE_SETUP: Lesson = {
  id: 'alekhine-setup',
  category: 'systems',
  system: 'alekhine',
  level: 1,
  side: 'b',
  title: l('Build the Alekhine from move one', 'Construye la Alekhine desde la primera jugada'),
  intro: l(
    'Do not memorise a knight tour — learn the bargain. You let White build a broad centre, then undermine it with …d6, …c6, …Bg7 and the freeing …c5 break.',
    'No memorices un paseo de caballo: aprende el trueque. Dejas que las blancas construyan un centro amplio y luego lo socavas con …d6, …c6, …Ag7 y la ruptura liberadora …c5.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(AL_MAIN),
          before: lastMoveOf(AL_MAIN),
      text: l("This is the Kengis shell, the knight is still on d5.", "Esta es la coraza Kengis, el caballo sigue en d5."),
      arrows: [...arrows('plan', 'b8d7 c6c5'), ...arrows('key', 'g7e5')],
      marks: [marks('key', 'd5')[0], marks('key', 'e5')[0]],
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: AL_MAIN, notes: AL_MAIN_NOTES, theirNotes: AL_MAIN_THEIR_NOTES, text: l("Play the Kengis main line.", "Juega la línea principal Kengis.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_MAIN, notes: AL_MAIN_NOTES, theirNotes: AL_MAIN_THEIR_NOTES, text: l("From memory: provoke, undermine, fianchetto.", "De memoria: provoca, mina, fianchetta.") },
    
    
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: AL_BXC3, notes: AL_BXC3_NOTES, theirNotes: AL_BXC3_THEIR_NOTES, text: l("White chooses 3.Nc3 and recaptures toward the centre with bxc3.", "Las blancas eligen 3.Cc3 y recapturan hacia el centro con.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_BXC3, notes: AL_BXC3_NOTES, theirNotes: AL_BXC3_THEIR_NOTES, text: l("The bxc3 branch from memory, …Nxc3.", "La rama bxc3 de memoria, …Cxc3.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_DXC3, notes: AL_DXC3_NOTES, theirNotes: AL_DXC3_THEIR_NOTES, text: l("White recaptures with dxc3.", "Las blancas recapturan con dxc3.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_DXE5, notes: AL_DXE5_NOTES, theirNotes: AL_DXE5_THEIR_NOTES, text: l("White recaptures on e5 with the pawn.", "Las blancas recapturan en e5 con el peón.") },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_CHASE, notes: AL_CHASE_NOTES, theirNotes: AL_CHASE_THEIR_NOTES, text: l("The Chase Variation from memory, let the c-pawn run.", "La variante de la Persecución de memoria.") },
    {
      kind: 'concept',
      fen: after(AL_MAIN),
          before: lastMoveOf(AL_MAIN),
      text: l("You have rebuilt the Alekhine against the important move orders.", "Reconstruiste la Alekhine contra los órdenes importantes."),
      marks: [marks('key', 'e5')[0], marks('key', 'd4')[0], marks('key', 'd5')[0]],
      arrows: arrows('plan', 'c6c5 d5f4 g7e5'),
    },
  ],
}

export const ALEKHINE: Lesson[] = [
  ALEKHINE_SETUP,
  {
    id: 'alekhine-plans',
    category: 'systems',
    system: 'alekhine',
    level: 2,
    side: 'b',
    title: l('Kengis patience and the c5 break', 'Paciencia Kengis y la ruptura c5'),
    intro: l(
      'The Alekhine is not passive defence. Learn why the knight can stay on d5, when …Nd7 comes, how …c5 frees the position, and why the recapture on e5 changes your move order.',
      'La Alekhine no es defensa pasiva. Aprende por qué el caballo puede quedarse en d5, cuándo llega …Cd7, cómo libera …c5 y por qué la recaptura en e5 cambia tu orden de jugadas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: PROVOKED,
          before: PROVOKED_LAST,
        text: l("The opening bargain is visible already, White owns more space.", "El trueque inicial ya se ve, las blancas tienen más espacio."),
        arrows: arrows('plan', 'd7d6 c7c5'),
        marks: marks('key', 'e5'),
      },
      
      
      {
        kind: 'puzzle',
        fen: MODEL_CONTINUATION,
          before: MODEL_CONTINUATION_LAST,
        text: l("Start the Kengis knight manoeuvre that challenges e5 without panic.", "Inicia la maniobra Kengis que desafía e5 sin pánico."),
        moves: uci(MODEL_CONTINUATION, 'Nd7 Nf3 Nc7'),
        why: l(
          '…Nd7! attacks the advanced knight. When it retreats, …Nc7 keeps the other knight flexible and clears d5 ideas; Black is reorganising, not running away.',
          '¡…Cd7! ataca al caballo avanzado. Cuando retrocede, …Cc7 mantiene flexible al otro caballo y despeja ideas de d5; las negras se reorganizan, no huyen.',
        ),
        arrows: [...arrows('route', 'b8d7 d5c7'), ...arrows('threat', 'd7e5')],
        marks: marks('key', 'e5'),
      },
      
      
      {
        kind: 'puzzle',
        fen: C4_CHALLENGE,
          before: C4_CHALLENGE_LAST,
        text: l("Use the Kengis break now.", "Usa ahora la ruptura Kengis."),
        moves: uci(C4_CHALLENGE, 'c5 dxc5 Qxd1+ Rxd1 Bxe5'),
        why: l("…c5! strikes d4 immediately. The liquidation is fine for Black: queens come off, the g7 bishop eats the loose e5 knight, and White’s space has become weak squares.", "¡…c5! golpea d4 de inmediato."),
        arrows: [...arrows('key', 'c7c5 d8d1 g7e5'), ...arrows('threat', 'c5d4')],
        marks: [marks('key', 'd4')[0], marks('weak', 'e5')[0]],
      },
      
      {
        kind: 'concept',
        fen: after("c5 dxc5 Qxd1+ Rxd1 Bxe5 cxb6 Bxc3+ bxc3", C4_CHALLENGE),
          before: FOUR_NC3_SYNTH_LAST,
        text: l("…c5 liquidates favourably — queens off, weak squares remain.", "…c5 liquida bien: damas fuera, quedan casillas débiles."),
        arrows: [...arrows('plan', 'b8c6 c7c5'), ...arrows('threat', 'e5d4')],
        marks: [marks('weak', 'c3')[0], marks('key', 'd4')[0]],
      },
    ],
  },
  {
    id: 'alekhine-traps',
    category: 'systems',
    system: 'alekhine',
    level: 3,
    side: 'b',
    title: l('Punish greedy pawn grabs', 'Castiga las capturas codiciosas'),
    intro: l(
      'Alekhine tactics punish the price of greed: queens that raid before development, pawns pushed beyond support, and pieces dragged away from the bishop they were protecting.',
      'Las tácticas Alekhine castigan el precio de la codicia: damas que saquean antes del desarrollo, peones empujados sin apoyo y piezas arrastradas lejos del alfil que protegían.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: QF3_GREED,
          before: QF3_GREED_LAST,
        text: l("White’s queen has eaten b7 in the sharpest Kengis sideline.", "La dama blanca se comió b7 en la línea más aguda Kengis."),
        arrows: arrows('key', 'c8b7'),
        marks: [marks('weak', 'b7')[0], marks('key', 'c2')[0]],
      },
      
      {
        kind: 'puzzle',
        fen: QF3_GREED,
          before: QF3_GREED_LAST,
        text: l("Punish the queen raid: trap her, take material.", "Castiga la incursión de la dama."),
        moves: uci(QF3_GREED, 'Bxb7 Be2 Bxg2 Rg1 Nc2+'),
        why: l(
          '…Bxb7! takes the queen and develops at once. After Be2, …Bxg2! wins more material while White’s king remains displaced.',
          '¡…Axb7! toma la dama y desarrolla a la vez. Tras Ae2, ¡…Axg2! gana más material mientras el rey blanco sigue desplazado.',
        ),
        arrows: [...arrows('key', 'c8b7 b7g2 b4c2'), ...arrows('plan', 'c7c5')],
        marks: [marks('weak', 'd1')[0], marks('key', 'a1')[0]],
      },
      {
        kind: 'concept',
        fen: CHASE_TRAP,
          before: CHASE_TRAP_LAST,
        text: l("The Chase trap begins with patience: …Bxc5!", "La trampa de la Persecución empieza con paciencia: ¡…Axc5!"),
        arrows: [...arrows('key', 'b4c3 d8e7'), ...arrows('threat', 'e7e5')],
        marks: [marks('weak', 'c3')[0], marks('weak', 'e1')[0]],
      },
      {
        kind: 'puzzle',
        fen: CHASE_TRAP,
          before: CHASE_TRAP_LAST,
        text: l("Use the pin and check, then centralise the queen.", "Usa la clavada y el jaque, luego centraliza la dama."),
        moves: uci(CHASE_TRAP, 'Bxc3+ Kf1 Qe7'),
        why: l(
          '…Bxc3+! is the point of the deflection. The white king is forced to f1, and …Qe7! centralises with pressure on e5 and the dark squares while White remains uncoordinated.',
          '¡…Axc3+! es la clave de la desviación. El rey blanco queda forzado a f1 y …De7! centraliza presionando e5 y las casillas negras mientras las blancas siguen descoordinadas.',
        ),
        arrows: [...arrows('key', 'b4c3 d8e7'), ...arrows('threat', 'e7e5')],
        marks: [marks('weak', 'f1')[0], marks('weak', 'c3')[0]],
      },
      {
        kind: 'concept',
        fen: KENGIS_TACTIC,
          before: KENGIS_TACTIC_LAST,
        text: l("Even the quiet Kengis has tactics.", "Incluso la tranquila Kengis tiene táctica."),
        arrows: [...arrows('key', 'd5c3 e6c4'), ...arrows('threat', 'b2c3')],
        marks: [marks('weak', 'c4')[0], marks('key', 'c3')[0]],
      },
      {
        kind: 'puzzle',
        fen: KENGIS_TACTIC,
          before: KENGIS_TACTIC_LAST,
        text: l("Use the deflection — drag the pawn onto the square your pieces aim at.", "Usa el desvío: arrastra al peón a la casilla que apuntan tus piezas."),
        moves: uci(KENGIS_TACTIC, 'Nxc3 bxc3 Bxc4 Re1 Bxd3 Qxd3 e5'),
        why: l("…Nxc3! is not a random sacrifice. After bxc3 the c4 bishop is loose, …Bxc4 wins it, and the later …e5 gives Black central momentum against White’s damaged structure.", "¡…Cxc3! no es un sacrificio aleatorio."),
        arrows: [...arrows('key', 'd5c3 e6c4 c4d3'), ...arrows('plan', 'e7e5')],
        marks: [marks('key', 'c3')[0], marks('weak', 'c4')[0]],
      },
      {
        kind: 'concept',
        fen: after("Nxc3 bxc3 Bxc4 Re1 Bxd3 Qxd3 e5 Be3 exd4 cxd4", KENGIS_TACTIC),
        text: l(
          "…Nxc3! — bxc3 loosens the bishop, …Bxc4 wins it.",
          "…Cxc3: bxc3 afloja el alfil y …Axc4 lo gana.",
        ),
        arrows: [...arrows('key', 'd5c3 e6c4 c4d3'), ...arrows('plan', 'e7e5')],
        marks: [marks('key', 'c3')[0], marks('weak', 'c4')[0]],
      },
    ],
  },
]
