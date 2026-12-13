import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Standard endgame theory: key squares, triangulation, corresponding squares,
// breakthroughs, rook endings (cutoff, short side, Vancura, Tarrasch), bishop vs knight,
// opposite bishops and the wrong-coloured bishop. Textbook constructions and public
// game fragments; every line checked with Stockfish; all teaching text is original.
// Land positions follow the engine PV at depth 18+ after the teaching line.
//
// Format v2 (docs/LESSON-FORMAT.md): Principle, Try, Land — then auto drills.

export const ENDGAME_THEORY: Lesson[] = [
  {
    id: "endgame-theory-key-squares",
    category: "endgames",
    title: l("Key squares and triangulation", "Casillas clave y triangulación"),
    intro: l("In a king-and-pawn ending you do not need to calculate every line. Every pawn has key squares: get your king onto one and the pawn queens. When the kings block each other, a three-move triangle can hand the move to your opponent.", "En un final de rey y peón no hace falta calcularlo todo. Cada peón tiene casillas clave: lleva tu rey a una y el peón corona. Cuando los reyes se bloquean, un triángulo de tres jugadas le pasa el turno al rival."),
    steps: [
      { kind: 'concept', fen: "8/8/5k2/8/2K1P3/8/8/8 w - - 0 1", text: l("King on key square in front of pawn: pawn queens.", "Rey en casilla clave delante del peón: peón corona."), arrows: [{ uci: "c4d5", tone: "route" }, { uci: "d5d6", tone: "route" }], marks: [{ square: "d6", tone: "key" }, { square: "e6", tone: "key" }, { square: "f6", tone: "key" }] },
      { kind: 'puzzle', fen: "8/8/5k2/8/2K1P3/8/8/8 w - - 0 1", text: l("Head for key squares.", "Ve a las casillas clave."), moves: ["c4d5", "f6f7", "d5d6"], why: l("Kd5 aims at d6 and e6 together. Black cannot guard both; Kd6 lands.", "Rd5 apunta a d6 y e6. Negras no cubren ambas; Rd6 aterriza."), arrows: [{ uci: "c4d5", tone: "route" }, { uci: "d5d6", tone: "route" }], marks: [{ square: "d6", tone: "key" }, { square: "e6", tone: "key" }, { square: "f6", tone: "key" }] },
      { kind: 'concept', fen: "8/8/3K4/4P1k1/8/8/8/8 w - - 1 4", text: l("Key square held. Pawn walks home behind king.", "Clave ocupada. Peón avanza tras el rey."), arrows: [{ uci: "c4d5", tone: "route" }, { uci: "d5d6", tone: "route" }], marks: [{ square: "d6", tone: "key" }, { square: "e6", tone: "key" }, { square: "f6", tone: "key" }] },
    ],
  },
  {
    id: "endgame-theory-corresponding-squares",
    category: "endgames",
    title: l("Corresponding squares and the outside passer", "Casillas conjugadas y el peón pasado alejado"),
    intro: l("When the kings cannot pass each other, every square of one king has a partner square for the other. And when the pawns are spread out, a passed pawn far from the action is worth more than its weight: it drags the enemy king away.", "Cuando los reyes no pueden cruzarse, cada casilla de un rey tiene una casilla pareja para el otro. Y cuando los peones están repartidos, un peón pasado lejos de la acción vale más de lo que parece: arrastra al rey rival lejos."),
    steps: [
      { kind: 'concept', fen: "8/k7/3p4/p2P1p2/P2P1P2/8/8/K7 w - - 0 1", text: l("Match every king square with its partner. Timing wins.", "Iguala cada casilla del rey con su pareja. El momento decide."), arrows: [{ uci: "a1b1", tone: "route" }, { uci: "b1c1", tone: "route" }], marks: [{ square: "a7", tone: "key" }, { square: "b7", tone: "key" }] },
      { kind: 'puzzle', fen: "8/k7/3p4/p2P1p2/P2P1P2/8/8/K7 w - - 0 1", text: l("Find winning king move.", "Halla la jugada ganadora del rey."), moves: ["a1b1", "a7b7", "b1c1"], why: l("Kb1 forces Black off partner squares. Kc1 repeats; Black must step aside.", "Rb1 obliga a salir de parejas. Rc1 repite; negras deben ceder."), arrows: [{ uci: "a1b1", tone: "route" }, { uci: "b1c1", tone: "route" }], marks: [{ square: "a7", tone: "key" }, { square: "b7", tone: "key" }] },
      { kind: 'concept', fen: "3k4/8/3p4/p2P1p2/P2P1P2/8/8/3K4 w - - 6 4", text: l("Partner stolen. Black king must give way.", "Pareja robada. Rey negro debe ceder."), arrows: [{ uci: "a1b1", tone: "route" }, { uci: "b1c1", tone: "route" }], marks: [{ square: "a7", tone: "key" }, { square: "b7", tone: "key" }] },
    ],
  },
  {
    id: "endgame-theory-breakthroughs",
    category: "endgames",
    title: l("Breakthroughs and pawn races", "Rupturas y carreras de peones"),
    intro: l("Pawn endings are decided by counting. Three pawns facing three can tear a hole with a sacrifice, a king can chase two goals with one diagonal walk, and in a race the first new queen may swallow the second.", "Los finales de peones se deciden contando. Tres peones contra tres pueden abrir brecha con un sacrificio, un rey puede perseguir dos objetivos con una sola marcha en diagonal, y en una carrera la primera dama nueva puede tragarse a la segunda."),
    steps: [
      { kind: 'concept', fen: "6k1/ppp5/8/PPP5/8/8/8/7K w - - 0 1", text: l("Middle pawn first. Sacrifice tears hole; wing pawn runs free.", "Peón central primero. Sacrificio abre hueco; extremo corre libre."), arrows: [{ uci: "b5b6", tone: "plan" }, { uci: "c5c6", tone: "plan" }, { uci: "a5a6", tone: "plan" }], marks: [{ square: "a8", tone: "key" }] },
      { kind: 'puzzle', fen: "6k1/ppp5/8/PPP5/8/8/8/7K w - - 0 1", text: l("Break through with the middle pawn first — the wing pawn runs free after.", "Rompe primero con el peón central: el peón de ala corre libre después."), moves: ["b5b6", "a7b6", "c5c6", "b7c6", "a5a6"], why: l("b6 attacks a7 and c7. Either capture frees wing pawn; two cannot stop one.", "b6 ataca a7 y c7. Cualquier captura libera un extremo; dos no paran uno."), arrows: [{ uci: "b5b6", tone: "plan" }, { uci: "c5c6", tone: "plan" }, { uci: "a5a6", tone: "plan" }], marks: [{ square: "a8", tone: "key" }] },
      { kind: 'concept', fen: "6k1/2p5/Pp6/8/2p5/8/6K1/8 w - - 0 5", text: l("Chain torn open. Last pawn runs to queen.", "Cadena rota. Último peón corre a dama."), arrows: [{ uci: "b5b6", tone: "plan" }, { uci: "c5c6", tone: "plan" }, { uci: "a5a6", tone: "plan" }], marks: [{ square: "a8", tone: "key" }] },
    ],
  },
  {
    id: "endgame-theory-rook-cutoff-activity",
    category: "endgames",
    title: l("Rook endings: cut off the king", "Finales de torre: cortar al rey"),
    intro: l("A rook is a fence. It can close a whole rank or file in front of the enemy king while your own king walks with the pawn. And in rook endings activity comes first: a passive rook that only blockades is often a lost piece already.", "Una torre es una valla. Puede cerrar una fila o columna entera delante del rey rival mientras tu rey avanza con el peón. Y en los finales de torre la actividad manda: una torre pasiva que solo bloquea muchas veces ya está perdida."),
    drill: "cutoff",
    steps: [
      { kind: 'concept', fen: "r7/8/8/2R5/1P1k4/1K6/8/8 w - - 0 1", text: l("Rook fence cuts king off. King and pawn advance behind it.", "Valla de torre corta al rey. Rey y peón avanzan tras ella."), arrows: [{ uci: "c5c6", tone: "route" }, { uci: "c6a6", tone: "route" }, { uci: "b3a4", tone: "route" }], marks: [{ square: "c6", tone: "key" }, { square: "a6", tone: "key" }] },
      { kind: 'puzzle', fen: "r7/8/8/2R5/1P1k4/1K6/8/8 w - - 0 1", text: l("Lift the rook fence so king and pawn advance behind it.", "Levanta la cerca de torre para que rey y peón avancen tras ella."), moves: ["c5c6", "a8b8", "c6a6", "d4d5", "b3a4"], why: l("Rc6 keeps king below sixth, prepares b5. Rook slides aside; pawn marches escorted.", "Tc6 mantiene rey bajo sexta fila, prepara b5. Torre se aparta; peón avanza escoltado."), arrows: [{ uci: "c5c6", tone: "route" }, { uci: "c6a6", tone: "route" }, { uci: "b3a4", tone: "route" }], marks: [{ square: "c6", tone: "key" }, { square: "a6", tone: "key" }] },
      { kind: 'concept', fen: "1r6/8/R7/K7/1P6/4k3/8/8 w - - 8 5", text: l("King cut off. Pawn escorted by king and rook.", "Rey cortado. Peón escoltado por rey y torre."), arrows: [{ uci: "c5c6", tone: "route" }, { uci: "c6a6", tone: "route" }, { uci: "b3a4", tone: "route" }], marks: [{ square: "c6", tone: "key" }, { square: "a6", tone: "key" }] },
    ],
  },
  {
    id: "endgame-theory-rook-defences",
    category: "endgames",
    title: l("Rook endings: short side and Vancura", "Finales de torre: lado corto y Vancura"),
    intro: l("When your king cannot stand in front of the enemy pawn, all is not lost. Put it on the short side, keep your rook far away on the long side, and check from the side. Against a rook pawn the Vancura setup adds a second drawing net.", "Cuando tu rey no puede plantarse delante del peón rival, no todo está perdido. Colócalo en el lado corto, mantén tu torre lejos en el lado largo y da jaques laterales. Contra un peón de torre, el esquema de Vancura añade una segunda red de tablas."),
    drill: "vancura",
    steps: [
      { kind: 'concept', fen: "4K3/4P1k1/8/8/8/8/r7/5R2 b - - 0 1", text: l("King short side, rook far away: side checks hold draw.", "Rey lado corto, torre lejana: jaques laterales aguantan."), arrows: [{ uci: "a2a8", tone: "key" }, { uci: "a8a7", tone: "key" }, { uci: "a7a6", tone: "key" }], marks: [{ square: "a8", tone: "key" }] },
      { kind: 'puzzle', fen: "4K3/4P1k1/8/8/8/8/r7/5R2 b - - 0 1", text: l("Only one move holds. Check from distance.", "Solo una jugada aguanta. Jaque desde lejos."), moves: ["a2a8", "e8d7", "a8a7", "d7d6", "a7a6"], why: l("Ra8+ checks from long side. Approaching rook walks away from e7; rook returns and wins it.", "Ta8+ jaquea desde lado largo. Al acercarse, torre se aleja de e7; vuelve y lo gana."), arrows: [{ uci: "a2a8", tone: "key" }, { uci: "a8a7", tone: "key" }, { uci: "a7a6", tone: "key" }], marks: [{ square: "a8", tone: "key" }] },
      { kind: 'concept', fen: "8/4P1k1/8/r7/3K4/8/8/5R2 b - - 8 5", text: l("Checks keep rook at distance. Draw holds.", "Jaques mantienen distancia. Tablas aguantan."), arrows: [{ uci: "a2a8", tone: "key" }, { uci: "a8a7", tone: "key" }, { uci: "a7a6", tone: "key" }], marks: [{ square: "a8", tone: "key" }] },
    ],
  },
  {
    id: "endgame-theory-tarrasch-rule",
    category: "endgames",
    title: l("Tarrasch’s rule: rooks behind passers", "La regla de Tarrasch: torres detrás de los pasados"),
    intro: l("Tarrasch’s rule is simple: put your rook behind a passed pawn — behind yours and behind theirs. Behind your own passer it pushes with it; behind an enemy passer it attacks it without ever being chained in front of it.", "La regla de Tarrasch es simple: pon tu torre detrás de un peón pasado, detrás del tuyo y detrás del suyo. Detrás de tu propio pasado empuja con él; detrás de un pasado enemigo lo ataca sin quedar encadenada delante."),
    steps: [
      { kind: 'concept', fen: "3r4/5pk1/8/8/P7/2R3P1/6K1/8 w - - 0 1", text: l("Rook behind passed pawn always: push it or hunt it.", "Torre tras peón pasado siempre: empújalo o cázalo."), arrows: [{ uci: "c3a3", tone: "key" }, { uci: "a4a5", tone: "key" }, { uci: "g2f3", tone: "route" }], marks: [{ square: "a3", tone: "key" }] },
      { kind: 'puzzle', fen: "3r4/5pk1/8/8/P7/2R3P1/6K1/8 w - - 0 1", text: l("Get the rook behind the passed pawn — push it or hunt it from there.", "Lleva la torre tras el peón pasado: empújalo o cázalo desde allí."), moves: ["c3a3", "d8a8", "a4a5", "a8a6", "g2f3"], why: l("Ra3 supports every pawn step. Black rook chains in front; a5 is protected from behind.", "Ta3 apoya cada avance. Torre negra queda delante; a5 protegido desde atrás."), arrows: [{ uci: "c3a3", tone: "key" }, { uci: "a4a5", tone: "key" }, { uci: "g2f3", tone: "route" }], marks: [{ square: "a3", tone: "key" }] },
      { kind: 'concept', fen: "8/4kp2/r7/P7/5K2/R5P1/8/8 w - - 5 5", text: l("Rook behind passer. Every step supported.", "Torre tras el pasado. Cada paso apoyado."), arrows: [{ uci: "c3a3", tone: "key" }, { uci: "a4a5", tone: "key" }, { uci: "g2f3", tone: "route" }], marks: [{ square: "a3", tone: "key" }] },
    ],
  },
  {
    id: "endgame-theory-bishop-or-knight",
    category: "endgames",
    title: l("Bishop or knight: choose by geometry", "¿Alfil o caballo? Decide por geometría"),
    intro: l("The bishop-versus-knight verdict is written by the pawns. Spread them across both wings and the bishop’s long legs usually win. Put the fight on one narrow front and the knight’s jumps, blockades and tactical tricks come alive.", "El veredicto entre alfil y caballo lo escriben los peones. Espárcelos por ambos flancos y las piernas largas del alfil suelen ganar. Pon la lucha en un frente estrecho y los saltos, bloqueos y trucos tácticos del caballo cobran vida."),
    steps: [
      { kind: 'concept', fen: "8/6k1/7n/P7/4B3/2K5/8/8 w - - 0 1", text: l("Passed pawns on both wings stretch knight too thin.", "Pasados en ambos flancos estiran demasiado al caballo."), arrows: [{ uci: "a5a6", tone: "route" }, { uci: "a6a7", tone: "route" }], marks: [{ square: "h6", tone: "weak" }] },
      { kind: 'puzzle', fen: "8/6k1/7n/P7/4B3/2K5/8/8 w - - 0 1", text: l("Start the outside passed pawn — the knight's short legs are stretched too thin.", "Pon en marcha el peón pasado exterior: las piernas cortas del caballo quedan estiradas."), moves: ["a5a6", "h6f7", "a6a7", "f7d6"], why: l("a6 exploits knight short legs. It returns too late; a7 leaves perfect defence needed.", "a6 explota piernas cortas del caballo. Vuelve tarde; a7 exige defensa perfecta."), arrows: [{ uci: "a5a6", tone: "route" }, { uci: "a6a7", tone: "route" }], marks: [{ square: "h6", tone: "weak" }] },
      { kind: 'concept', fen: "6k1/P7/3n4/8/3K4/3B4/8/8 b - - 4 4", text: l("Knight sprinting back. Passer already advanced.", "Caballo corriendo atrás. Pasado ya avanzado."), arrows: [{ uci: "a5a6", tone: "route" }, { uci: "a6a7", tone: "route" }], marks: [{ square: "h6", tone: "weak" }] },
    ],
  },
  {
    id: "endgame-theory-opposite-bishops",
    category: "endgames",
    title: l("Opposite bishops: the fortress", "Alfiles de color opuesto: la fortaleza"),
    intro: l("When the bishops sit on opposite colours, the board splits in two: one bishop can never touch the squares the other lives on. That is the best drawing weapon in chess — if the defender plants a fortress on his strong colour in time.", "Cuando los alfiles viven en colores opuestos, el tablero se parte en dos: un alfil nunca toca las casillas del otro. Es la mejor arma de tablas del ajedrez, si el defensor planta a tiempo una fortaleza en su color fuerte."),
    drill: "opposite-bishops",
    steps: [
      { kind: 'concept', fen: "8/3k4/1K1b4/PP6/8/8/8/8 b - - 0 1", text: l("Opposite bishops split board. King and bishop guard both colours.", "Alfiles opuestos dividen tablero. Rey y alfil cubren ambos colores."), arrows: [{ uci: "d7c8", tone: "route" }, { uci: "c8b8", tone: "route" }, { uci: "b8a8", tone: "route" }], marks: [{ square: "a8", tone: "key" }, { square: "b8", tone: "key" }] },
      { kind: 'puzzle', fen: "8/3k4/1K1b4/PP6/8/8/8/8 b - - 0 1", text: l("Run king to corner fast.", "Corre el rey a la esquina."), moves: ["d7c8", "a5a6", "c8b8", "a6a7", "b8a8"], why: l("Kc8 races to a8-b8 zone before pawns climb. King holds light square; bishop dark.", "Rc8 corre a zona a8-b8 antes de que suban peones. Rey cubre claras; alfil, oscuras."), arrows: [{ uci: "d7c8", tone: "route" }, { uci: "c8b8", tone: "route" }, { uci: "b8a8", tone: "route" }], marks: [{ square: "a8", tone: "key" }, { square: "b8", tone: "key" }] },
      { kind: 'concept', fen: "k7/P7/KP6/2b5/8/8/8/8 b - - 0 5", text: l("King in corner zone. Fortress almost complete.", "Rey en zona de esquina. Fortaleza casi completa."), arrows: [{ uci: "d7c8", tone: "route" }, { uci: "c8b8", tone: "route" }, { uci: "b8a8", tone: "route" }], marks: [{ square: "a8", tone: "key" }, { square: "b8", tone: "key" }] },
    ],
  },
  {
    id: "endgame-theory-wrong-bishop",
    category: "endgames",
    title: l("The wrong-coloured bishop", "El alfil de color equivocado"),
    intro: l("A rook pawn promotes on a corner square of one single colour. If your bishop cannot ever touch that colour, the pawn can never queen while the defending king sits in the corner — however much material you are ahead.", "Un peón de torre corona en una casilla de esquina de un único color. Si tu alfil no puede tocar jamás ese color, el peón nunca será dama mientras el rey defensor se siente en la esquina, por mucho material que tengas de ventaja."),
    drill: "wrong-bishop",
    steps: [
      { kind: 'concept', fen: "8/3k4/8/PK6/8/8/5B2/8 b - - 0 1", text: l("Wrong-colour bishop never guards queening square. Corner holds draw.", "Alfil color equivocado nunca cubre coronación. Esquina aguanta tablas."), arrows: [{ uci: "d7c8", tone: "route" }, { uci: "c8b8", tone: "route" }, { uci: "b8a8", tone: "route" }], marks: [{ square: "c8", tone: "key" }, { square: "b8", tone: "key" }, { square: "a8", tone: "key" }] },
      { kind: 'puzzle', fen: "8/3k4/8/PK6/8/8/5B2/8 b - - 0 1", text: l("Run the king to the corner zone in time — the wrong-colour bishop never guards it.", "Corre con el rey a la zona de esquina a tiempo: el alfil de color equivocado nunca la guarda."), moves: ["d7c8", "a5a6", "c8b8", "a6a7", "b8a8"], why: l("Kc8 reaches corner zone in time. Kb8 and Ka8 dance answers pawn march.", "Rc8 llega a tiempo a la esquina. Rb8 y Ra8 responden al avance."), arrows: [{ uci: "d7c8", tone: "route" }, { uci: "c8b8", tone: "route" }, { uci: "b8a8", tone: "route" }], marks: [{ square: "c8", tone: "key" }, { square: "b8", tone: "key" }, { square: "a8", tone: "key" }] },
      { kind: 'concept', fen: "8/Pk6/8/8/8/2K5/5B2/8 b - - 4 5", text: l("King cornered. Pawn stopped forever.", "Rey en esquina. Peón parado para siempre."), arrows: [{ uci: "d7c8", tone: "route" }, { uci: "c8b8", tone: "route" }, { uci: "b8a8", tone: "route" }], marks: [{ square: "c8", tone: "key" }, { square: "b8", tone: "key" }, { square: "a8", tone: "key" }] },
    ],
  },
]
