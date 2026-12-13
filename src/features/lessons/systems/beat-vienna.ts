import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess Vienna crash course and Levy Rozman's Vienna chapter in
// "How to Win at Chess". All teaching text is original.

const VI_GAMBIT = "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Qf3 f5 d4 Be7 Nge2 O-O"
const VI_FD = "e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Be7 Nf3 Nc6"
const VI_NF3 = "e4 e5 Nc3 Nf6 Nf3 Nc6 Bc4 Bb4 O-O O-O d3 d6"
const VI_G3 = "e4 e5 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2 Nxc3 bxc3 Bc5"
const START = after('')
const VI_OFFER = after('e4 e5 Nc3 Nf6 f4')
const VI_GAMBIT_POS = after(VI_GAMBIT)
const VI_FD_START = after('e4 e5 Nc3 Nf6 Bc4')
const VI_FD_QH5 = after('e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5')
const VI_FD_POS = after(VI_FD)
const VI_GAMBIT_NOTES = {
  1: l("Take the centre and give White the e4 pawn that must be defended.", "Toma el centro y entrega a las blancas el peón de e4 que deben defender."),
  3: l("Attack e4 and invite the Vienna player to reveal f4 before you commit.", "Ataca e4 e invita al jugador de la Vienesa a revelar f4 antes de comprometerte."),
  5: l("Counter in the centre; accepting f4 only helps White kick your knight.", "Contrarresta en el centro; aceptar f4 solo ayuda a las blancas a expulsar tu caballo."),
  7: l("Win the pawn back and plant the knight where White must spend time on it.", "Recupera el peón y coloca el caballo donde las blancas deban gastar tiempo en él."),
  9: l("Feed the knight instead of retreating it; your broad centre is the antidote.", "Entrega el caballo en lugar de retirarlo; tu amplio centro es el antídoto."),
  11: l("Develop and cover the king before opening the e-file.", "Desarrolla y cubre al rey antes de abrir la columna e."),
  13: l("Castle out of the centre with equal material and active pieces.", "Enroca fuera del centro con material igualado y piezas activas."),
}
const VI_GAMBIT_THEIR = {
  0: l("White claims the centre and opens lines for fast piece play.", "Las blancas reclaman el centro y abren líneas para un juego rápido de piezas."),
  2: l("White defends e4 while keeping f4 and early queen moves available.", "Las blancas defienden e4 y mantienen disponibles f4 y las salidas tempranas de dama."),
  4: l("White offers the f-pawn, hoping acceptance lets e5 kick your knight.", "Las blancas ofrecen el peón f, esperando que si lo aceptas, e5 expulse tu caballo."),
  6: l("White removes your centre pawn and opens the f-file before developing.", "Las blancas eliminan tu peón central y abren la columna f antes de desarrollar."),
  8: l("White attacks e4 quickly, but the queen now blocks the king knight.", "Las blancas atacan e4 rápidamente, pero la dama ahora bloquea al caballo de rey."),
  10: l("White builds the broad centre the gambit was designed to buy.", "Las blancas construyen el amplio centro que el gambito estaba diseñado para conseguir."),
  12: l("White develops around the queen and prepares to catch up safely.", "Las blancas se desarrollan alrededor de la dama y se preparan para recuperar con seguridad."),
}
const VI_FD_NOTES = {
  1: l("Take the centre and give White the e4 pawn that must be defended.", "Toma el centro y entrega a las blancas el peón de e4 que deben defender."),
  3: l("Attack e4 and invite the Vienna player to reveal f4 before you commit.", "Ataca e4 e invita al jugador de la Vienesa a revelar f4 antes de comprometerte."),
  5: l("Take the pawn: if White wins it back, ...d5 forks bishop and knight.", "Toma el peón: si las blancas lo recuperan, ...d5 hace una horquilla a alfil y caballo."),
  7: l("Retreat with gain of time, attacking the c4 bishop and covering f7.", "Retrocede ganando tiempo, atacando el alfil de c4 y cubriendo f7."),
  9: l("Develop the bishop and prepare to castle; calm moves deflate Qh5.", "Desarrolla el alfil y prepárate para enrocar; las jugadas tranquilas desinflan Qh5."),
  11: l("Develop toward the centre and increase pressure on White's loose position.", "Desarrolla hacia el centro y aumenta la presión sobre la posición suelta de las blancas."),
}
const VI_FD_THEIR = {
  0: l("White claims the centre and opens lines for fast piece play.", "Las blancas reclaman el centro y abren líneas para un juego rápido de piezas."),
  2: l("White defends e4 while keeping f4 and early queen moves available.", "Las blancas defienden e4 y mantienen disponibles f4 y las salidas tempranas de dama."),
  4: l("White points at f7 and hopes your knight capture is only greed.", "Las blancas apuntan a f7 y esperan que capturar con tu caballo sea solo codicia."),
  6: l("White attacks e5 and eyes f7, trying to turn the position into a trap.", "Las blancas atacan e5 y apuntan a f7, intentando convertir la posición en una trampa."),
  8: l("White keeps the bishop pointing at f7 for a later discovered shot.", "Las blancas mantienen el alfil apuntando a f7 para un golpe descubierto posterior."),
  10: l("White finally develops and looks for Nb5 or pressure on e5.", "Las blancas por fin se desarrollan y buscan Nb5 o presión sobre e5."),
}
const VI_NF3_NOTES = {
  1: l("Take the centre and give White the e4 pawn that must be defended.", "Toma el centro y entrega a las blancas el peón de e4 que deben defender."),
  3: l("Attack e4 and invite the Vienna player to reveal f4 before you commit.", "Ataca e4 e invita al jugador de la Vienesa a revelar f4 antes de comprometerte."),
  5: l("Develop symmetrically and control d4; now White must declare a plan.", "Desarrolla simétricamente y controla d4; ahora las blancas deben declarar un plan."),
  7: l("Pin the knight that guards e4 and prepare to undo White's coordination.", "Clava el caballo que defiende e4 y prepárate para deshacer la coordinación blanca."),
  9: l("Castle before central tension opens the board.", "Enroca antes de que la tensión central abra el tablero."),
  11: l("Secure e5 and open the light-squared bishop without weakening the king.", "Asegura e5 y abre el alfil de casillas claras sin debilitar al rey."),
}
const VI_NF3_THEIR = {
  0: l("White claims the centre and opens lines for fast piece play.", "Las blancas reclaman el centro y abren líneas para un juego rápido de piezas."),
  2: l("White defends e4 while keeping f4 and early queen moves available.", "Las blancas defienden e4 y mantienen disponibles f4 y las salidas tempranas de dama."),
  4: l("White develops normally and may transpose into quieter Italian structures.", "Las blancas se desarrollan con normalidad y pueden transponer a estructuras italianas más tranquilas."),
  6: l("White points at f7 but no longer has the same early queen jump.", "Las blancas apuntan a f7 pero ya no tienen el mismo salto temprano de dama."),
  8: l("White removes the king from the centre before the tension breaks.", "Las blancas sacan al rey del centro antes de que estalle la tensión."),
  10: l("White keeps the centre compact and waits for your bishop to decide.", "Las blancas mantienen el centro compacto y esperan a que tu alfil se decida."),
}
const VI_G3_NOTES = {
  1: l("Take the centre and give White the e4 pawn that must be defended.", "Toma el centro y entrega a las blancas el peón de e4 que deben defender."),
  3: l("Attack e4 and invite the Vienna player to reveal f4 before you commit.", "Ataca e4 e invita al jugador de la Vienesa a revelar f4 antes de comprometerte."),
  5: l("Strike before the fianchetto settles; the centre matters more than symmetry.", "Golpea antes de que se asiente el fianchetto; el centro importa más que la simetría."),
  7: l("Recapture actively and centralize the knight instead of hiding the queen.", "Recaptura activamente y centraliza el caballo en lugar de esconder la dama."),
  9: l("Exchange at the right moment, leaving White with split queenside pawns.", "Cambia en el momento adecuado, dejando a las blancas con peones de flanco de dama partidos."),
  11: l("Develop actively and eye f2 while White rebuilds the centre.", "Desarrolla activamente y vigila f2 mientras las blancas reconstruyen el centro."),
}
const VI_G3_THEIR = {
  0: l("White claims the centre and opens lines for fast piece play.", "Las blancas reclaman el centro y abren líneas para un juego rápido de piezas."),
  2: l("White defends e4 while keeping f4 and early queen moves available.", "Las blancas defienden e4 y mantienen disponibles f4 y las salidas tempranas de dama."),
  4: l("White chooses a slow fianchetto and hopes to control the centre from afar.", "Las blancas eligen un fianchetto lento y esperan controlar el centro desde lejos."),
  6: l("White exchanges in the centre and tries to make your knight declare itself.", "Las blancas cambian en el centro e intentan obligar a tu caballo a definirse."),
  8: l("White puts the bishop on the long diagonal and pressures your knight.", "Las blancas colocan el alfil en la gran diagonal y presionan tu caballo."),
  10: l("White accepts split pawns to keep a broad central structure.", "Las blancas aceptan peones divididos para mantener una estructura central amplia."),
}

export const BEAT_VIENNA: Lesson[] = [
{
  id: 'beat-vienna-setup',
  category: 'systems',
  system: 'beat-vienna',
  level: 1,
  side: 'b',
  title: l("Meet the Vienna from move one", "Enfrenta la Vienesa desde la primera jugada"),
  intro: l("You will answer the Vienna by hand: counter the gambit with ...d5, use the Frankenstein-Dracula capture against Bc4, and stay active against calm versions.", "Responderás a la Vienesa jugando tú mismo: contra el gambito con ...d5, la captura Frankenstein-Dracula contra Bc4 y actividad contra las versiones tranquilas."),
  steps: [
    {
      kind: 'concept',
      fen: VI_GAMBIT_POS,
      text: l("This is the anti-gambit picture, your knight is secure on e4, your king is safe.", "Esta es la imagen anti-gambito, tu caballo está seguro en e4."),
      arrows: arrows('key','d7d5 f7f5'),
      marks: marks('key','e4 d5 f4'),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: VI_GAMBIT,
      notes: VI_GAMBIT_NOTES,
      theirNotes: VI_GAMBIT_THEIR,
      text: l("Play the main answer to the Vienna Gambit.", "Juega la respuesta principal al Gambito de Viena."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: VI_GAMBIT,
      notes: VI_GAMBIT_NOTES,
      theirNotes: VI_GAMBIT_THEIR,
      text: l("Repeat the Vienna Gambit antidote from memory.", "Repite de memoria el antídoto contra el Gambito de Viena."),
    },
    
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: VI_FD,
      notes: VI_FD_NOTES,
      theirNotes: VI_FD_THEIR,
      text: l("White chooses Bc4. Walk the Frankenstein-Dracula counter carefully.", "Las blancas eligen Bc4. Recorre con cuidado la defensa Frankenstein-Dracula."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: VI_FD,
      notes: VI_FD_NOTES,
      theirNotes: VI_FD_THEIR,
      text: l("Repeat the Frankenstein-Dracula defence from memory.", "Repite de memoria la defensa Frankenstein-Dracula."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: VI_NF3,
      notes: VI_NF3_NOTES,
      theirNotes: VI_NF3_THEIR,
      text: l("White plays the calm Vienna.", "Las blancas juegan la Viena tranquila."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: VI_G3,
      notes: VI_G3_NOTES,
      theirNotes: VI_G3_THEIR,
      text: l("White fianchettoes. From memory, strike the centre before the bishop.", "Las blancas hacen fianchetto."),
    },
    {
      kind: 'concept',
      fen: VI_FD_POS,
      text: l("You now own four Vienna answers.", "Ahora dominas cuatro respuestas a la Viena."),
      arrows: arrows('key','f6e4 d7d5'),
      marks: marks('key','e4 f2'),
    },
  ],
},
{
  id: 'beat-vienna-1',
  category: 'systems',
  system: 'beat-vienna',
  level: 2,
  side: 'b',
  title: l("Exploit the Vienna looseness", "Aprovecha la debilidad de la Vienesa"),
  intro: l("The Vienna hides aggression behind Nc3, but f4 weakens the king and Qf3 can block White's own knight. Learn how Black turns those costs into central counterplay.", "La Vienesa esconde agresión tras Cc3, pero f4 debilita al rey y Df3 puede bloquear al propio caballo blanco. Aprende cómo las negras convierten esos costes en contrajuego central."),
  steps: [
    {
      kind: 'concept',
      fen: VI_GAMBIT_POS,
      text: l("The gambit position is a receipt.", "La posición del gambito es un recibo."),
      arrows: arrows('key','e8g8 f7f5'),
      marks: marks('weak','f4 e5'),
    },
    
    {
      kind: 'puzzle',
      fen: VI_OFFER,
      moves: uci(VI_OFFER, 'd5'),
      text: l("Choose the move that takes away the gambit's point.", "Elige el movimiento que quita sentido al gambito."),
      why: l("...d5! counterattacks before e5 can kick the knight. The centre becomes a fight Black welcomes, not a trap Black accepts.", "¡...d5! contraataca antes de que e5 pueda expulsar el caballo. El centro se convierte en una lucha que las negras reciben con gusto, no en una trampa que aceptan."),
      arrows: arrows('key','d7d5'),
      marks: marks('key','d5'),
    },
    {
      kind: 'concept',
      fen: VI_FD_START,
      text: l("Bc4 looks like a normal developing move.", "Bc4 parece un movimiento normal de desarrollo."),
      arrows: arrows('key','f6e4'),
      marks: marks('weak','f2 c4'),
    },
    {
      kind: 'puzzle',
      fen: VI_FD_START,
      moves: uci(VI_FD_START, 'Nxe4 Nxe4 d5'),
      text: l("Take the central pawn, then fork your way back.", "Toma el peón central y luego vuelve con la horquilla."),
      why: l("...Nxe4! works because ...d5 forks bishop and knight after White recaptures. Black temporarily invests a piece and gets it back with central control.", "¡...Nxe4! funciona porque ...d5 hace una horquilla a alfil y caballo después de que las blancas recapturen. Las negras invierten temporalmente una pieza y la recuperan con control del centro."),
      arrows: arrows('key','f6e4 d7d5'),
      marks: marks('key','e4 d5'),
    },
    
    {
      kind: 'concept',
      fen: after("Nxe4 Nxe4 d5 Bd3 dxe4 Bxe4", VI_FD_START),
      text: l("Qf3 is fast but costly.", "Qf3 es rápido pero costoso."),
      arrows: arrows('key','f7f5'),
      marks: marks('weak','f3 e4'),
    },
  ],
},
{
  id: 'beat-vienna-2',
  category: 'systems',
  system: 'beat-vienna',
  level: 3,
  side: 'b',
  title: l("Vienna traps turned back", "Trampas de la Vienesa devueltas"),
  intro: l("Vienna players rely on speed: the f4 pawn bait, the Qh5 attack, and tactical tricks around f7. Learn what they want, then turn the same move-order tricks against them.", "Los jugadores de la Vienesa dependen de la velocidad: el cebo del peón f4, el ataque Dh5 y los trucos tácticos alrededor de f7. Aprende lo que quieren y devuelve los mismos trucos de orden de jugadas."),
  steps: [
    {
      kind: 'concept',
      fen: VI_OFFER,
      text: l("The first Vienna trap is acceptance.", "La primera trampa de la Viena es la aceptación."),
      arrows: arrows('threat','e5f4 e4e5'),
      marks: marks('weak','f4'),
    },
    
    
    {
      kind: 'concept',
      fen: VI_FD_QH5,
      text: l("The Frankenstein-Dracula trap begins with Qh5. White attacks e5 and eyes f7, hoping you panic.", "La trampa Frankenstein-Dracula comienza con Qh5."),
      arrows: arrows('threat','h5e5 h5e4'),
      marks: marks('key','d6'),
    },
    
    {
      kind: 'puzzle',
      fen: VI_FD_QH5,
      moves: uci(VI_FD_QH5, 'Nd6'),
      text: l("Find the calm knight retreat that defuses the trap.", "Encuentra la retirada tranquila del caballo que desactiva la trampa."),
      why: l("...Nd6! retreats with gain of time. It attacks the c4 bishop, covers f7, and leaves White's queen exposed.", "...Nd6! retrocede ganando tiempo. Ataca el alfil de c4, cubre f7 y deja expuesta a la dama blanca."),
      arrows: arrows('key','e4d6'),
      marks: marks('key','d6'),
    },
    {
      kind: 'puzzle',
      fen: VI_FD_START,
      moves: uci(VI_FD_START, 'Nxe4 Nxe4 d5'),
      text: l("Punish the loose move order.", "Castiga el orden de jugadas flojo."),
      why: l("...Nxe4! is the counter-trap. If White recaptures, ...d5 forks the pieces and Black wins the central argument.", "...Nxe4! es la contramedida. Si las blancas recapturan, ...d5 bifurca las piezas y las negras ganan el debate central."),
      arrows: arrows('key','f6e4 d7d5'),
      marks: marks('key','d5'),
    },
    {
      kind: 'concept',
      fen: after("Nxe4 Nxe4 d5 Bd3 dxe4 Bxe4", VI_FD_START),
      text: l("The Vienna is dangerous only when you accept its framing.", "La Viena solo es peligrosa cuando aceptas su planteamiento."),
      arrows: arrows('plan','d7d5 f6e4'),
      marks: marks('key','d5 e4 c3'),
    },
  ],
},
]

export const BEAT_VIENNA_INFO: SystemInfo = {
  id: 'beat-vienna',
  side: 'b',
  family: 'beat',
  counters: 'vienna',
  name: l("Beat the Vienna", "Vence a la Vienesa"),
  tagline: l("Answer f4 with d5, defuse Qh5, and use the Frankenstein-Dracula counter", "Responde a f4 con d5, desactiva Qh5 y usa el contragolpe Frankenstein-Dracula"),
}
