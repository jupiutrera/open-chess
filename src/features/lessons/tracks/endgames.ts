import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Endgame principles: minority attack, knight vs bad bishop, good bishop, rook activity,
// two weaknesses, king and majorities. Positions are teaching constructions;
// all teaching text is original.
//
// Format v2 (docs/LESSON-FORMAT.md): Principle, Try, Land — then auto drills.

export const ENDGAME_LESSONS: Lesson[] = [
  {
    id: "endgame-minority-attack",
    category: "endgames",
    title: l("The minority attack endgame", "El final del ataque de minorías"),
    intro: l("Two pawns can wound three. In the Carlsbad structure the minority attack is not a middlegame trick: it creates weaknesses that are still deciding the endgame many moves later.", "Dos peones pueden herir a tres. En la estructura de Carlsbad, el ataque de minorías no es un truco del medio juego: crea debilidades que siguen decidiendo el final muchas jugadas después."),
    steps: [
      { kind: 'concept', fen: "r4rk1/pp1b1ppp/2p2n2/3p4/PP1P4/3BPN2/5PPP/R4RK1 w - - 0 1", text: l("Two pawns lever against three. Trade, fix backward pawns, own the file.", "Dos peones atacan a tres. Cambia, fija retrasados y domina la columna."), arrows: [{ uci: "b4b5", tone: "plan" }, { uci: "a4b5", tone: "plan" }], marks: [{ square: "b7", tone: "weak" }, { square: "a7", tone: "weak" }] },
      { kind: 'puzzle', fen: "r4rk1/pp1b1ppp/2p2n2/3p4/PP1P4/3BPN2/5PPP/R4RK1 w - - 0 1", text: l("Lever the pawn majority against their three — start the break now.", "Apalanca la mayoría de peones contra sus tres: empieza la ruptura ahora."), moves: ["b4b5", "c6b5", "a4b5"], why: l("b5 cxb5 axb5 leaves b7 backward and a7 fixed: permanent targets on open files.", "b5 cxb5 axb5 deja b7 retrasado y a7 fijo: objetivos permanentes en columnas abiertas."), arrows: [{ uci: "b4b5", tone: "plan" }, { uci: "a4b5", tone: "plan" }], marks: [{ square: "b7", tone: "weak" }, { square: "a7", tone: "weak" }] },
      { kind: 'concept', fen: "r1r3k1/pp1b1ppp/8/RP1p4/3Pn3/3BPN2/5PPP/5RK1 w - - 3 4", text: l("Backward pawns fixed. Rooks own their files.", "Peones retrasados fijos. Torres dominan columnas."), arrows: [{ uci: "b4b5", tone: "plan" }, { uci: "a4b5", tone: "plan" }], marks: [{ square: "b7", tone: "weak" }, { square: "a7", tone: "weak" }] },
    ],
  },
  {
    id: "endgame-knight-vs-bad-bishop",
    category: "endgames",
    title: l("Knight against the bad bishop", "Caballo contra el alfil malo"),
    intro: l("A bad bishop is not bad because of a label. It is bad when its own fixed pawns block every diagonal and the knight owns the squares they cannot cover.", "Un alfil malo no lo es por una etiqueta. Lo es cuando sus propios peones fijados bloquean todas las diagonales y el caballo domina las casillas que no pueden cubrir."),
    steps: [
      { kind: 'concept', fen: "8/p2b1pkp/1pp1p1p1/3pP3/3P1P2/P1P5/1P1N2PP/6K1 w - - 0 1", text: l("Fixed pawns jail the bishop. Knight owns dark squares bishop cannot reach.", "Peones fijos encierran al alfil. Caballo domina oscuras inalcanzables para él."), arrows: [{ uci: "g1f2", tone: "route" }, { uci: "c3c4", tone: "route" }], marks: [{ square: "d5", tone: "weak" }, { square: "c6", tone: "weak" }] },
      { kind: 'puzzle', fen: "8/p2b1pkp/1pp1p1p1/3pP3/3P1P2/P1P5/1P1N2PP/6K1 w - - 0 1", text: l("Improve king, then c4.", "Mejora el rey, luego c4."), moves: ["g1f2", "d7c8", "c3c4"], why: l("Kf2 centralizes while nothing escapes. c4 hits the chain; dark squares open wider.", "Rf2 centraliza sin que nada escape. c4 ataca la cadena; se abren casillas oscuras."), arrows: [{ uci: "g1f2", tone: "route" }, { uci: "c3c4", tone: "route" }], marks: [{ square: "d5", tone: "weak" }, { square: "c6", tone: "weak" }] },
      { kind: 'concept', fen: "8/p4pkp/1pp1p1p1/2PpP3/3P1P2/P2b4/1P1N1KPP/8 w - - 1 4", text: l("Chain challenged. Knight routes through dark holes.", "Cadena atacada. Caballo entra por agujeros oscuros."), arrows: [{ uci: "g1f2", tone: "route" }, { uci: "c3c4", tone: "route" }], marks: [{ square: "d5", tone: "weak" }, { square: "c6", tone: "weak" }] },
    ],
  },
  {
    id: "endgame-good-bishop",
    category: "endgames",
    title: l("Make the good bishop work", "Haz trabajar al alfil bueno"),
    intro: l("A bishop is good when it has scope, targets and influence on both wings. The colour of your pawns matters, but activity is the real verdict.", "Un alfil es bueno cuando tiene alcance, objetivos e influencia en ambos flancos. El color de tus peones importa, pero la actividad es el verdadero veredicto."),
    steps: [
      { kind: 'concept', fen: "2k5/5b2/p7/P1p2p1p/P4P1P/2K2B2/8/8 w - - 0 1", text: l("Good bishop: open diagonals, distant targets, both wings covered.", "Alfil bueno: diagonales abiertas, objetivos lejanos, ambos flancos cubiertos."), arrows: [{ uci: "f3e2", tone: "route" }, { uci: "e2c4", tone: "route" }], marks: [{ square: "h5", tone: "weak" }, { square: "c4", tone: "key" }] },
      { kind: 'puzzle', fen: "2k5/5b2/p7/P1p2p1p/P4P1P/2K2B2/8/8 w - - 0 1", text: l("Improve bishop, keep pressure.", "Mejora el alfil, mantén presión."), moves: ["f3e2"], why: l("Be2 keeps pressure on h5 and covers c4. Influence stays; Black must move.", "Ae2 presiona h5 y cubre c4. La influencia queda; mueven las negras."), arrows: [{ uci: "f3e2", tone: "route" }, { uci: "e2c4", tone: "route" }], marks: [{ square: "h5", tone: "weak" }, { square: "c4", tone: "key" }] },
      { kind: 'concept', fen: "8/1k3b2/p7/P4p1p/P1p2P1P/8/3KB3/8 w - - 0 3", text: l("Bishop watches h5 and c4. Black progress stays slow.", "Alfil vigila h5 y c4. Negras avanzan lento."), arrows: [{ uci: "f3e2", tone: "route" }, { uci: "e2c4", tone: "route" }], marks: [{ square: "h5", tone: "weak" }, { square: "c4", tone: "key" }] },
    ],
  },
  {
    id: "endgame-rook-activity",
    category: "endgames",
    title: l("Rook activity decides endgames", "La actividad de torre decide finales"),
    intro: l("In rook endgames material matters, but activity often matters more. An entry to the seventh rank or the right place behind a passer can be worth a pawn.", "En los finales de torre el material importa, pero la actividad suele importar más. Entrar en séptima o situarse bien detrás de un peón pasado puede valer un peón."),
    steps: [
      { kind: 'concept', fen: "r5k1/pp3ppp/8/8/P7/1P4P1/5PKP/4R3 w - - 0 1", text: l("Open file needs entry. Rook on seventh hits pawns sideways, cages king.", "Columna abierta necesita entrada. Torre en séptima ataca lateral, encierra rey."), arrows: [{ uci: "e1e7", tone: "route" }], marks: [{ square: "b7", tone: "weak" }, { square: "f7", tone: "weak" }] },
      { kind: 'puzzle', fen: "r5k1/pp3ppp/8/8/P7/1P4P1/5PKP/4R3 w - - 0 1", text: l("Land rook on seventh.", "Lleva la torre a séptima."), moves: ["e1e7"], why: l("Re7 attacks unmoved pawns and confines the king. Everything becomes loose.", "Te7 ataca peones quietos y encierra al rey. Todo queda flojo."), arrows: [{ uci: "e1e7", tone: "route" }], marks: [{ square: "b7", tone: "weak" }, { square: "f7", tone: "weak" }] },
      { kind: 'concept', fen: "1r4k1/1p2Rppp/p7/8/PP6/6P1/5PKP/8 w - - 0 3", text: l("Seventh rank seized. King caged, pawns targeted.", "Séptima tomada. Rey encerrado, peones atacados."), arrows: [{ uci: "e1e7", tone: "route" }], marks: [{ square: "b7", tone: "weak" }, { square: "f7", tone: "weak" }] },
    ],
  },
  {
    id: "endgame-two-weaknesses",
    category: "endgames",
    title: l("Two weaknesses, no hurry", "Dos debilidades, sin prisa"),
    intro: l("One weakness can usually be defended. The winning method is to fix it, create or expose a second weakness, and improve every piece before cashing in.", "Una debilidad normalmente puede defenderse. El método ganador es fijarla, crear o exponer una segunda debilidad y mejorar cada pieza antes de cobrar."),
    steps: [
      { kind: 'concept', fen: "8/1k6/6p1/P6p/5K2/6P1/8/8 w - - 2 2", text: l("One weakness can be defended. Fix one, attack a second.", "Una debilidad se defiende. Fija una, ataca la segunda."), arrows: [{ uci: "f4g5", tone: "route" }, { uci: "g5g6", tone: "route" }], marks: [{ square: "g6", tone: "weak" }, { square: "h5", tone: "weak" }] },
      { kind: 'puzzle', fen: "8/1k6/6p1/P6p/5K2/6P1/8/8 w - - 2 2", text: l("Your king belongs near the second weakness — march it there.", "Tu rey pertenece junto a la segunda debilidad: llévalo hasta allí."), moves: ["f4g5", "b7a6", "g5g6"], why: l("King cannot guard a5 and g6. Kxg6 wins the second weakness while passer chains him.", "Rey no guarda a5 y g6. Rxg6 gana segunda debilidad; pasado lo encadena."), arrows: [{ uci: "f4g5", tone: "route" }, { uci: "g5g6", tone: "route" }], marks: [{ square: "g6", tone: "weak" }, { square: "h5", tone: "weak" }] },
      { kind: 'concept', fen: "8/8/8/1k5K/8/6P1/8/8 w - - 1 5", text: l("Two fronts, one king. Second weakness falls.", "Dos frentes, un rey. Segunda debilidad cae."), arrows: [{ uci: "f4g5", tone: "route" }, { uci: "g5g6", tone: "route" }], marks: [{ square: "g6", tone: "weak" }, { square: "h5", tone: "weak" }] },
    ],
  },
  {
    id: "endgame-king-majority",
    category: "endgames",
    title: l("King and pawn majorities", "Rey y mayorías de peones"),
    intro: l("The king becomes a fighting piece, and a pawn majority becomes a factory for passed pawns. Activate the king first, then use the majority with a concrete purpose.", "El rey se convierte en pieza de combate y la mayoría de peones en una fábrica de peones pasados. Activa primero el rey y luego usa la mayoría con un propósito concreto."),
    steps: [
      { kind: 'concept', fen: "8/6p1/4k3/p7/P7/4K3/6P1/8 w - - 0 1", text: l("Endgame king fights first. Centralize before pushing pawns.", "Rey de final lucha primero. Centraliza antes de avanzar peones."), arrows: [{ uci: "e3e4", tone: "route" }], marks: [{ square: "e4", tone: "key" }, { square: "d5", tone: "key" }] },
      { kind: 'puzzle', fen: "8/6p1/4k3/p7/P7/4K3/6P1/8 w - - 0 1", text: l("Centralize king now.", "Centraliza el rey ahora."), moves: ["e3e4"], why: l("Ke4 keeps both wings open, attacks pawns, supports future passers.", "Re4 mantiene ambos flancos abiertos, ataca peones y apoya futuros pasados."), arrows: [{ uci: "e3e4", tone: "route" }], marks: [{ square: "e4", tone: "key" }, { square: "d5", tone: "key" }] },
      { kind: 'concept', fen: "8/6p1/2k5/p7/P2K4/8/6P1/8 w - - 4 3", text: l("King central. Both wings now within reach.", "Rey central. Ambos flancos a su alcance."), arrows: [{ uci: "e3e4", tone: "route" }], marks: [{ square: "e4", tone: "key" }, { square: "d5", tone: "key" }] },
    ],
  },
]
