import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Sources studied: GothamChess/RCA trap transcripts (Englund w7r5mP6rw1w, Blackmar-Diemer
// mxtUxgupAHY, Jobava London Xha0tJXiE0Y, Punish the London 7fvXidscmCM), Queen's Gambit and
// London transcripts, Georgiev "Fighting the London System", Sawyer "London 2.Bf4 Tactics",
// and classical opening-trap references. Explanations are original; only the public moves/ideas are used.
// Spanish translations are injected below after authoring; L keeps every user-facing string localized.

export const TRAPS_D4: Lesson[] = [
  {
    id: "traps-d4-qg-a",
    category: 'traps',
    title: l("The False Pin", "La clavada falsa"),
    intro: l("Five Queen’s Gambit traps: false pins, queen nets, underpromotion, poisoned pawns.", "Cinco trampas del Gambito de Dama: clavadas falsas, redes a la dama, subpromoción, peones envenenados."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6", before: ["c3", "d5"], text: l("The pin is fake — the queen can be taken and won back with check.", "La clavada es falsa: la dama puede tomarse y recuperarse con jaque."), arrows: [{uci: "g5d8", tone: "threat"}, {uci: "f6d5", tone: "threat"}, {uci: "f8b4", tone: "threat"}, {uci: "f6d5", tone: "key"}, {uci: "f8b4", tone: "key"}], marks: [{square: "d5", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6", text: l("White has just grabbed in the centre — punish the false pin.", "Las blancas acaban de robar en el centro: castiga la falsa clavada."), moves: ["f6d5", "g5d8", "f8b4"], why: l("Nxd5! sacrifices the queen only for a moment. Bb4+ is the point: White cannot answer the check cleanly, and Black emerges a piece ahead.", "¡Nxd5! sacrifica la dama solo por un momento. Bb4+ es la clave: las blancas no pueden responder al jaque limpiamente y las negras quedan con pieza de ventaja."), arrows: [{uci: "f6d5", tone: "key"}, {uci: "f8b4", tone: "key"}], marks: [{square: "d5", tone: "key"}] },
      { kind: 'concept', fen: "r1bk3r/pppn1ppp/8/3n4/1b1P4/8/PP1QPPPP/R3KBNR w KQ - 0 9", text: l("Bb4+ — the check wins the queen back, a piece up.", "Ab4+: el jaque recupera la dama, un pieza arriba."), arrows: [{uci: "f8b4", tone: "key"}], marks: [{square: "d5", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-a-2",
    category: 'traps',
    title: l("Cambridge Springs", "Cambridge Springs"),
    intro: l("Five Queen’s Gambit traps: false pins, queen nets, underpromotion, poisoned pawns.", "Cinco trampas del Gambito de Dama: clavadas falsas, redes a la dama, subpromoción, peones envenenados."),
    steps: [
      { kind: 'concept', fen: "r1b2rk1/pp1n1ppp/2p1pn2/q2p2B1/1bPP4/2NBP3/PPQN1PPP/R3K2R b KQ - 7 9", before: ["f1", "d3"], text: l("The capture order is everything — take with the pawn, then take again between captures.", "El orden de las capturas lo es todo: toma con el peón y otra vez entre capturas."), arrows: [{uci: "d5c4", tone: "threat"}, {uci: "c4d3", tone: "threat"}, {uci: "a5e1", tone: "threat"}, {uci: "d5c4", tone: "key"}, {uci: "c4d3", tone: "key"}, {uci: "d7f6", tone: "key"}], marks: [{square: "d3", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b2rk1/pp1n1ppp/2p1pn2/q2p2B1/1bPP4/2NBP3/PPQN1PPP/R3K2R b KQ - 7 9", text: l("Spring Cambridge Springs.", "Activa el Cambridge Springs."), moves: ["d5c4", "g5f6", "c4d3", "c2d3", "d7f6"], why: l("The order matters. First ...dxc4!, then ...cxd3! between captures. White loses the bishop pair battle and Black wins a piece for nothing.", "El orden importa. Primero ...dxc4!, luego ...cxd3! entre capturas. Las blancas pierden la batalla de la pareja de alfiles y las negras ganan una pieza gratis."), arrows: [{uci: "d5c4", tone: "key"}, {uci: "c4d3", tone: "key"}, {uci: "d7f6", tone: "key"}], marks: [{square: "d3", tone: "key"}] },
      { kind: 'concept', fen: "r1b2rk1/pp3ppp/2p1pn2/7q/1b1PP3/2NQ4/PP1N1PPP/R3K2R w KQ - 1 13", text: l("…cxd3 — the bishop falls between captures. A piece won cleanly.", "…cxd3: el alfil cae entre capturas. Una pieza limpia."), arrows: [{uci: "d7f6", tone: "key"}], marks: [{square: "d3", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-a-3",
    category: 'traps',
    title: l("Lasker Underpromotion", "La subpromoción de Lasker"),
    intro: l("Five Queen’s Gambit traps: false pins, queen nets, underpromotion, poisoned pawns.", "Cinco trampas del Gambito de Dama: clavadas falsas, redes a la dama, subpromoción, peones envenenados."),
    steps: [
      { kind: 'concept', fen: "rnbqk1nr/ppp2ppp/8/4P3/1BP5/4p3/PP3PPP/RN1QKBNR b KQkq - 0 6", before: ["d2", "b4"], text: l("Keep the pawn alive with check, then underpromote with check — the knight drags the king out.", "Mantén vivo al peón con jaque y corona a caballo con jaque: el caballo arrastra al rey fuera."), arrows: [{uci: "e3f2", tone: "threat"}, {uci: "f2g1", tone: "threat"}, {uci: "e3f2", tone: "key"}, {uci: "f2g1", tone: "key"}], marks: [{square: "f2", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqk1nr/ppp2ppp/8/4P3/1BP5/4p3/PP3PPP/RN1QKBNR b KQkq - 0 6", text: l("White has taken the bishop. Unleash the famous Lasker underpromotion.", "Las blancas han tomado el alfil. Desata la famosa subpromoción de Lasker."), moves: ["e3f2", "e1e2", "f2g1n"], why: l("exf2+ keeps the pawn alive, then fxg1=N+ promotes to a knight with check. White’s king is dragged out and Black’s attack becomes overwhelming.", "exf2+ mantiene vivo al peón, luego fxg1=N+ promociona a caballo con jaque. El rey blanco es arrastrado hacia afuera y el ataque negro se vuelve abrumador."), arrows: [{uci: "e3f2", tone: "key"}, {uci: "f2g1", tone: "key"}], marks: [{square: "f2", tone: "key"}] },
      { kind: 'concept', fen: "rnb1k1nr/ppp2ppp/8/4P3/1BP4q/8/PP4PP/RN1QKBnR w kq - 2 9", text: l("fxg1=N+ — underpromotion with check. The king is dragged out.", "fxg1=C+: subpromoción con jaque. El rey es arrastrado fuera."), arrows: [{uci: "f2g1", tone: "key"}], marks: [{square: "f2", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-a-4",
    category: 'traps',
    title: l("Rubinstein Trap", "La trampa Rubinstein"),
    intro: l("Five Queen’s Gambit traps: false pins, queen nets, underpromotion, poisoned pawns.", "Cinco trampas del Gambito de Dama: clavadas falsas, redes a la dama, subpromoción, peones envenenados."),
    steps: [
      { kind: 'concept', fen: "r1bqr1k1/1p1nb1pp/p1p5/3p1p2/3PnB2/2NBPN2/PPQ2PPP/2R2RK1 w - - 0 13", before: ["f7", "f5"], text: l("Sacrifice the knight in the centre — the recapture seals the queen behind her own pieces.", "Sacrifica el caballo en el centro: la recaptura encierra a la dama tras sus propias piezas."), arrows: [{uci: "c3d5", tone: "threat"}, {uci: "f4c7", tone: "threat"}, {uci: "c3d5", tone: "key"}, {uci: "f4c7", tone: "key"}], marks: [{square: "d5", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqr1k1/1p1nb1pp/p1p5/3p1p2/3PnB2/2NBPN2/PPQ2PPP/2R2RK1 w - - 0 13", text: l("Spring the Rubinstein trap.", "Activa la trampa Rubinstein."), moves: ["c3d5", "c6d5", "f4c7"], why: l("Nxd5! is a positional sacrifice. If Black recaptures, Bc7 seals the queen on d8 behind its own pieces; Black must give up material to save it.", "Nxd5! es un sacrificio posicional. Si las negras recapturan, Bc7 encierra a la dama en d8 tras sus propias piezas; las negras deben entregar material para salvarla."), arrows: [{uci: "c3d5", tone: "key"}, {uci: "f4c7", tone: "key"}], marks: [{square: "d5", tone: "key"}] },
      { kind: 'concept', fen: "r1b1r1k1/1pQnb1pp/p7/3p1p2/3Pn3/3BPN2/PP3PPP/2R2RK1 b - - 0 15", text: l("Bc7 — the queen is sealed on d8 behind her own pieces.", "Ac7: la dama queda encerrada en d8 tras sus piezas."), arrows: [{uci: "f4c7", tone: "key"}], marks: [{square: "d5", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-a-5",
    category: 'traps',
    title: l("The Trapped Rook", "La torre atrapada"),
    intro: l("Five Queen’s Gambit traps: false pins, queen nets, underpromotion, poisoned pawns.", "Cinco trampas del Gambito de Dama: clavadas falsas, redes a la dama, subpromoción, peones envenenados."),
    steps: [
      { kind: 'concept', fen: "rnbqkbnr/p3pppp/8/1p6/2pP4/4P3/1P3PPP/RNBQKBNR w KQkq - 0 6", before: ["c6", "b5"], text: l("Opening the diagonal first hits the rook trapped in the corner.", "Abrir primero la diagonal golpea a la torre atrapada en la esquina."), arrows: [{uci: "d1f3", tone: "threat"}, {uci: "f3a8", tone: "threat"}, {uci: "d1f3", tone: "key"}, {uci: "f3c6", tone: "key"}], marks: [{square: "a8", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkbnr/p3pppp/8/1p6/2pP4/4P3/1P3PPP/RNBQKBNR w KQkq - 0 6", text: l("Strike before the rook can move.", "Golpea antes de que la torre pueda moverse."), moves: ["d1f3", "b8c6", "f3c6"], why: l("Qf3! hits a8 at once. Nc6 blocks the line, but then Qxc6+ simply wins the knight; greedy pawn-holding has cost material.", "¡Qf3! golpea a8 de inmediato. Nc6 bloquea la línea, pero entonces Qxc6+ simplemente gana el caballo; la avaricia de conservar el peón ha costado material."), arrows: [{uci: "d1f3", tone: "key"}, {uci: "f3c6", tone: "key"}], marks: [{square: "a8", tone: "key"}] },
      { kind: 'concept', fen: "r2qkbnr/p2bpppp/Q7/1p6/2pP4/4P3/1P3PPP/RNB1KBNR b KQkq - 2 8", text: l("Qxc6+ — the knight falls, and the rook still drops.", "Qxc6+: cae el caballo y la torre también."), arrows: [{uci: "f3c6", tone: "key"}], marks: [{square: "a8", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-b",
    category: 'traps',
    title: l("The Poisoned c7", "El c7 envenenado"),
    intro: l("Five more Queen’s Gambit snares — poisoned pawns lose on the spot.", "Cinco trampas más del Gambito de Dama: los peones envenenados pierden al instante."),
    steps: [
      { kind: 'concept', fen: "rnbq1rk1/ppN1bp2/4pn1p/3p2p1/2PP4/6B1/PP2PPPP/R2QKBNR b KQ - 0 8", before: ["b5", "c7"], text: l("The checking diagonal wins the queen — she can only block, never escape.", "La diagonal de jaque gana la dama: solo puede bloquear, nunca escapar."), arrows: [{uci: "f8b4", tone: "threat"}, {uci: "b4d2", tone: "threat"}, {uci: "d1d2", tone: "threat"}, {uci: "e7b4", tone: "key"}, {uci: "b4d2", tone: "key"}], marks: [{square: "c7", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbq1rk1/ppN1bp2/4pn1p/3p2p1/2PP4/6B1/PP2PPPP/R2QKBNR b KQ - 0 8", text: l("White has swallowed c7. Show why the pawn was poisoned.", "Las blancas han engullido c7. Demuestra por qué el peón estaba envenenado."), moves: ["e7b4", "d1d2", "b4d2", "e1d2"], why: l("Bb4+ is the point of the whole h6-g5 setup: the check wins the queen, and the c7 pawn was never worth it.", "Bb4+ es el punto de toda la preparación h6-g5: el jaque gana la dama, y el peón de c7 nunca valió la pena."), arrows: [{uci: "e7b4", tone: "key"}, {uci: "b4d2", tone: "key"}], marks: [{square: "c7", tone: "key"}] },
      { kind: 'concept', fen: "rnbq1rk1/ppN2p2/4p2p/3p2p1/2PPn3/6B1/PP2PPPP/R1K2BNR b - - 2 11", text: l("Bxd2+ — the bishop takes the queen. c7 was poisoned.", "Axd2+: el alfil toma la dama. c7 estaba envenenado."), arrows: [{uci: "e1d2", tone: "key"}], marks: [{square: "c7", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-b-2",
    category: 'traps',
    title: l("The Greedy Bishop", "El alfil codicioso"),
    intro: l("Five more Queen’s Gambit snares — poisoned pawns lose on the spot.", "Cinco trampas más del Gambito de Dama: los peones envenenados pierden al instante."),
    steps: [
      { kind: 'concept', fen: "rBbqkbnr/pp3ppp/4p3/3p4/2Pp4/2N5/PP2PPPP/R2QKBNR b KQkq - 0 5", before: ["f4", "b8"], text: l("…dxc4, …cxb2 — the pawn ram opens b4 for …Bb4+.", "…dxc4 y …cxb2: el peón ariete abre b4 para …Ab4+."), arrows: [{uci: "d4c3", tone: "threat"}, {uci: "c3b2", tone: "threat"}, {uci: "f8b4", tone: "threat"}, {uci: "d4c3", tone: "key"}, {uci: "c3b2", tone: "key"}, {uci: "f8b4", tone: "key"}], marks: [{square: "b2", tone: "weak"}] },
      { kind: 'puzzle', fen: "rBbqkbnr/pp3ppp/4p3/3p4/2Pp4/2N5/PP2PPPP/R2QKBNR b KQkq - 0 5", text: l("White has grabbed the rook. Punish the greedy bishop.", "Las blancas han capturado la torre. Castiga al alfil codicioso."), moves: ["d4c3", "b8e5", "c3b2", "e5b2", "f8b4"], why: l("dxc3! turns the c-pawn into a battering ram. The b2 pawn falls, and Bb4+ wins the queen on the long diagonal.", "¡dxc3! convierte al peón c en un ariete. El peón b2 cae, y Bb4+ gana la dama en la gran diagonal."), arrows: [{uci: "d4c3", tone: "key"}, {uci: "c3b2", tone: "key"}, {uci: "f8b4", tone: "key"}], marks: [{square: "b2", tone: "key"}] },
      { kind: 'concept', fen: "r1bqk1nr/pp3ppp/4p3/3p4/2P5/8/PB1bPPPP/R3KBNR w KQkq - 0 9", text: l("…Bb4+ wins the queen — the long diagonal decides.", "…Ab4+ gana la dama: decide la diagonal larga."), arrows: [{uci: "f8b4", tone: "key"}], marks: [{square: "b2", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-b-3",
    category: 'traps',
    title: l("The a5 Fork", "La horquilla en a5"),
    intro: l("Five more Queen’s Gambit snares — poisoned pawns lose on the spot.", "Cinco trampas más del Gambito de Dama: los peones envenenados pierden al instante."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/pp2pppp/2p5/6B1/2PPp3/4P3/PP3PPP/R2QKBNR b KQkq - 0 6", before: ["e2", "e3"], text: l("Check first and attack the loose bishop in the same move — a fork the king must answer.", "Da jaque primero y ataca al alfil suelto en la misma jugada: una horquilla que el rey debe responder."), arrows: [{uci: "d8a5", tone: "threat"}, {uci: "a5g5", tone: "threat"}, {uci: "d8a5", tone: "key"}, {uci: "a5g5", tone: "key"}], marks: [{square: "g5", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/pp2pppp/2p5/6B1/2PPp3/4P3/PP3PPP/R2QKBNR b KQkq - 0 6", text: l("Spring the fork — check and bishop.", "Activa la horquilla: jaque y alfil."), moves: ["d8a5", "d1d2", "a5g5"], why: l("Qa5+ is a fork: White must answer the check, and Qxg5 collects the bishop next move.", "Qa5+ es una horquilla: las blancas deben responder al jaque, y Qxg5 captura el alfil en la jugada siguiente."), arrows: [{uci: "d8a5", tone: "key"}, {uci: "a5g5", tone: "key"}], marks: [{square: "g5", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kb1r/pp2pppp/2p4q/8/2PPp2P/4P3/PP1Q1PP1/R3KBNR w KQkq - 1 9", text: l("Qxg5 — the check ordered the retreat; the bishop falls.", "Qxg5: el jaque forzó la retirada; el alfil cae."), arrows: [{uci: "a5g5", tone: "key"}], marks: [{square: "g5", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-b-4",
    category: 'traps',
    title: l("Albin Mate", "Mate Albin"),
    intro: l("Five more Queen’s Gambit snares — poisoned pawns lose on the spot.", "Cinco trampas más del Gambito de Dama: los peones envenenados pierden al instante."),
    steps: [
      { kind: 'concept', fen: "r1bqk1nr/ppp2ppp/8/4n3/1bPpP3/N7/PP1BNPPP/R2QKB1R b KQkq - 3 8", before: ["f4", "d2"], text: l("…Bb4+ forces Bd2 — then …Nd3 is mate, boxed in.", "…Ab4+ fuerza Ad2 y luego …Cd3 es mate, encerrado."), arrows: [{uci: "e5d3", tone: "threat"}, {uci: "b4d2", tone: "threat"}, {uci: "e5d3", tone: "key"}], marks: [{square: "d3", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqk1nr/ppp2ppp/8/4n3/1bPpP3/N7/PP1BNPPP/R2QKB1R b KQkq - 3 8", text: l("White has blocked with Bd2. Deliver the Albin mate.", "Las blancas han bloqueado con Bd2. Ejecuta el mate del Albin."), moves: ["e5d3"], why: l("Nd3 is mate: the knight covers e1 and c1, the bishop on b4 cuts d2, and no white piece can capture the knight.", "Nd3 es mate: el caballo cubre e1 y c1, el alfil de b4 corta d2, y ninguna pieza blanca puede capturar el caballo."), arrows: [{uci: "e5d3", tone: "key"}], marks: [{square: "d3", tone: "key"}] },
      { kind: 'concept', fen: "r1bqk1nr/ppp2ppp/8/8/1bPpP3/N2n4/PP1BNPPP/R2QKB1R w KQkq - 4 9", text: l("…Nd3# — mate. The knight covers e1 and c1; d2 is cut.", "…Cd3#: mate. El caballo cubre e1 y c1; d2 está cortado."), arrows: [{uci: "e5d3", tone: "key"}], marks: [{square: "d3", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-qg-b-5",
    category: 'traps',
    title: l("The Zwischenzug", "El zwischenzug"),
    intro: l("Five more Queen’s Gambit snares — poisoned pawns lose on the spot.", "Cinco trampas más del Gambito de Dama: los peones envenenados pierden al instante."),
    steps: [
      { kind: 'concept', fen: "rnb1kb1r/ppp1pppp/5n2/8/3qP3/3B4/PP3PPP/RNBQK1NR w KQkq - 0 6", before: ["d8", "d4"], text: l("Check first — the block wastes a tempo, and the queen falls next.", "Primero jaque: el bloqueo pierde un tempo, y la dama cae después."), arrows: [{uci: "d3b5", tone: "threat"}, {uci: "b5e8", tone: "threat"}, {uci: "d1d4", tone: "threat"}, {uci: "d3b5", tone: "key"}, {uci: "d1d4", tone: "key"}], marks: [{square: "d4", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1kb1r/ppp1pppp/5n2/8/3qP3/3B4/PP3PPP/RNBQK1NR w KQkq - 0 6", text: l("Win the queen with the check.", "Gana la dama con el jaque."), moves: ["d3b5", "c7c6", "d1d4"], why: l("Bb5+ is the zwischenzug: White checks first, and only after Black blocks does Qxd4 collect the queen.", "Bb5+ es el zwischenzug: las blancas dan jaque primero, y solo después de que las negras se interpongan, Qxd4 captura la dama."), arrows: [{uci: "d3b5", tone: "key"}, {uci: "d1d4", tone: "key"}], marks: [{square: "d4", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kb1r/pp2pppp/5n2/1p6/3QP3/4B3/PP3PPP/RN2K1NR b KQkq - 1 8", text: l("Qxd4 — the exposed queen falls after the forced block.", "Qxd4: la dama expuesta cae tras el bloqueo forzado."), arrows: [{uci: "d1d4", tone: "key"}], marks: [{square: "d4", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-indian",
    category: 'traps',
    title: l("Kieninger Trap", "La trampa Kieninger"),
    intro: l("Budapest, Fajarowicz, Monticelli, Nimzo, King’s Indian — natural moves lose here.", "Budapest, Fajarowicz, Monticelli, Nimzo e India de Rey: aquí las jugadas naturales pierden."),
    steps: [
      { kind: 'concept', fen: "r1b1k2r/ppppqppp/2n5/4n3/1PP2B2/5N2/1P1NPPPP/R2QKB1R b KQkq - 0 8", before: ["a3", "b4"], text: l("…Nd3 mates — the knight covers e1 and c1, bishop cuts d2.", "…Cd3 es mate: el caballo cubre e1 y c1, el alfil corta d2."), arrows: [{uci: "e5d3", tone: "threat"}, {uci: "b4d2", tone: "threat"}, {uci: "e5d3", tone: "key"}], marks: [{square: "d3", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b1k2r/ppppqppp/2n5/4n3/1PP2B2/5N2/1P1NPPPP/R2QKB1R b KQkq - 0 8", text: l("White has taken the bishop. Deliver the Kieninger mate.", "Las blancas han capturado el alfil. Ejecuta el mate de Kieninger."), moves: ["e5d3"], why: l("Nd3 is mate: the knight covers e1 and c1, the bishop on b4 controls d2, and the white king has no flight square.", "Nd3 es mate: el caballo cubre e1 y c1, el alfil de b4 controla d2, y el rey blanco no tiene casilla de escape."), arrows: [{uci: "e5d3", tone: "key"}], marks: [{square: "d3", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k2r/ppppqppp/2n5/8/1PP2B2/3n1N2/1P1NPPPP/R2QKB1R w KQkq - 1 9", text: l("…Nd3# — mate in the Budapest. The king has no flight.", "…Cd3#: mate en el Budapest. El rey no tiene salida."), arrows: [{uci: "e5d3", tone: "key"}], marks: [{square: "d3", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-indian-2",
    category: 'traps',
    title: l("Fajarowicz Trap", "La trampa Fajarowicz"),
    intro: l("Budapest, Fajarowicz, Monticelli, Nimzo, King’s Indian — natural moves lose here.", "Budapest, Fajarowicz, Monticelli, Nimzo e India de Rey: aquí las jugadas naturales pierden."),
    steps: [
      { kind: 'concept', fen: "rnbqk2r/ppp2ppp/8/8/2P5/5NK1/PP2P2P/RNBQ1B1R b kq - 0 8", before: ["f2", "g3"], text: l("The sacrifices drag the king off the file — the open file then collects the queen.", "Los sacrificios arrastran al rey fuera de la columna: la columna abierta cobra entonces a la dama."), arrows: [{uci: "d8d1", tone: "threat"}, {uci: "d8d1", tone: "key"}], marks: [{square: "d1", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqk2r/ppp2ppp/8/8/2P5/5NK1/PP2P2P/RNBQ1B1R b kq - 0 8", text: l("Win the queen down the d-file.", "Gana la dama por la columna d."), moves: ["d8d1"], why: l("Qxd1 wins the queen. The two minor pieces were a fair price, and the open d-file does the rest.", "Qxd1 gana la dama. Las dos piezas menores fueron un precio justo, y la columna d abierta hace el resto."), arrows: [{uci: "d8d1", tone: "key"}], marks: [{square: "d1", tone: "key"}] },
      { kind: 'concept', fen: "rnb1k2r/pppq1ppp/8/8/2P5/2N2NK1/PP2P2P/R1B2B1R w kq - 2 10", text: l("…Qxd1 — the queen falls. Two pieces bought her.", "…Qxd1: cae la dama. Dos piezas la compraron."), arrows: [{uci: "d8d1", tone: "key"}], marks: [{square: "d1", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-indian-3",
    category: 'traps',
    title: l("Monticelli Trap", "La trampa Monticelli"),
    intro: l("Budapest, Fajarowicz, Monticelli, Nimzo, King’s Indian — natural moves lose here.", "Budapest, Fajarowicz, Monticelli, Nimzo e India de Rey: aquí las jugadas naturales pierden."),
    steps: [
      { kind: 'concept', fen: "rn1q1rk1/p1pp1ppp/1p2p3/6N1/2PP4/2n3P1/PPQ1PPbP/R3K2R w KQ - 0 11", before: ["b7", "g2"], text: l("Queen and knight converge on the corner square — grabbing allows mate there.", "La dama y el caballo convergen en la casilla de esquina: tomar permite mate allí."), arrows: [{uci: "c2h7", tone: "threat"}, {uci: "g5h7", tone: "threat"}, {uci: "c2h7", tone: "key"}], marks: [{square: "h7", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1q1rk1/p1pp1ppp/1p2p3/6N1/2PP4/2n3P1/PPQ1PPbP/R3K2R w KQ - 0 11", text: l("Finish with the Monticelli mate.", "Termina con el mate Monticelli."), moves: ["c2h7"], why: l("Qxh7 is mate: the queen lands next to the king and the knight on g5 protects her.", "Qxh7 es mate: la dama aterriza junto al rey y el caballo de g5 la protege."), arrows: [{uci: "c2h7", tone: "key"}], marks: [{square: "h7", tone: "key"}] },
      { kind: 'concept', fen: "rn1q1rk1/p1pp1ppQ/1p2p3/6N1/2PP4/2n3P1/PP2PPbP/R3K2R b KQ - 0 11", text: l("Qxh7# — mate. The g5 knight guards the queen.", "Qxh7#: mate. El caballo de g5 protege a la dama."), arrows: [{uci: "c2h7", tone: "key"}], marks: [{square: "h7", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-indian-4",
    category: 'traps',
    title: l("Nimzo Sacrifice", "El sacrificio Nimzo"),
    intro: l("Budapest, Fajarowicz, Monticelli, Nimzo, King’s Indian — natural moves lose here.", "Budapest, Fajarowicz, Monticelli, Nimzo e India de Rey: aquí las jugadas naturales pierden."),
    steps: [
      { kind: 'concept', fen: "rnbq1rk1/pp1p1ppp/4pn2/2b3B1/2P5/P1N5/1PQ1PPPP/R3KBNR b KQ - 1 7", before: ["c1", "g5"], text: l("The bishop check drags the king out — a knight fork follows against king and bishop.", "El jaque de alfil arrastra al rey fuera: sigue una horquilla de caballo contra rey y alfil."), arrows: [{uci: "c5f2", tone: "threat"}, {uci: "f6g4", tone: "threat"}, {uci: "d8g5", tone: "threat"}, {uci: "c5f2", tone: "key"}, {uci: "f6g4", tone: "key"}, {uci: "d8g5", tone: "key"}], marks: [{square: "f2", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbq1rk1/pp1p1ppp/4pn2/2b3B1/2P5/P1N5/1PQ1PPPP/R3KBNR b KQ - 1 7", text: l("Break the pin with a sacrifice.", "Rompe la clavada con un sacrificio."), moves: ["c5f2", "e1f2", "f6g4", "f2f3", "d8g5"], why: l("Bxf2+ drags the king out, Ng4+ forks king and bishop, and Qxg5 collects the pinned piece.", "Bxf2+ arrastra al rey hacia fuera, Ng4+ da un tenedor a rey y alfil, y Qxg5 recoge la pieza clavada."), arrows: [{uci: "c5f2", tone: "key"}, {uci: "f6g4", tone: "key"}, {uci: "d8g5", tone: "key"}], marks: [{square: "f2", tone: "key"}] },
      { kind: 'concept', fen: "rnb2rk1/pp1p1ppp/4p3/5q2/2P3n1/P1N2K2/1P2P1PP/R1Q2BNR w - - 2 11", text: l("Qxg5 — the king chase wins the pinned bishop.", "Tras la persecución del rey, Qxg5 gana el alfil clavado."), arrows: [{uci: "d8g5", tone: "key"}], marks: [{square: "f2", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-indian-5",
    category: 'traps',
    title: l("King’s Indian Fork", "La horquilla India de Rey"),
    intro: l("Budapest, Fajarowicz, Monticelli, Nimzo, King’s Indian — natural moves lose here.", "Budapest, Fajarowicz, Monticelli, Nimzo e India de Rey: aquí las jugadas naturales pierden."),
    steps: [
      { kind: 'concept', fen: "r1bqr3/pppnpkbp/3p2pn/8/2PP1PP1/2N2N1P/PP2B3/R1BQK2R w KQ - 1 13", before: ["f6", "d7"], text: l("Check first, then fork king and queen with the same knight.", "Primero jaque, luego la misma pieza en horquilla contra rey y dama."), arrows: [{uci: "f3g5", tone: "threat"}, {uci: "g5e6", tone: "threat"}, {uci: "e6d8", tone: "threat"}, {uci: "f3g5", tone: "key"}, {uci: "g5e6", tone: "key"}], marks: [{square: "d8", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqr3/pppnpkbp/3p2pn/8/2PP1PP1/2N2N1P/PP2B3/R1BQK2R w KQ - 1 13", text: l("Black has chosen Nd7. Fork the king and queen.", "Las negras han elegido Nd7. Horca al rey y a la dama."), moves: ["f3g5", "f7f8", "g5e6"], why: l("Ng5+ checks the exposed king, and Ne6 attacks d8. Black loses the queen for a knight.", "Ng5+ da jaque al rey expuesto, y Ne6 ataca d8. Las negras pierden la dama por un caballo."), arrows: [{uci: "f3g5", tone: "key"}, {uci: "g5e6", tone: "key"}], marks: [{square: "d8", tone: "key"}] },
      { kind: 'concept', fen: "r1bNr1k1/pppnp1bp/3p2pn/8/2PP1PP1/2N4P/PP2B3/R1BQK2R b KQ - 0 15", text: l("Ne6+ — king and queen forked. Black loses queen for knight.", "Ce6+: rey y dama en horquilla. Las negras pierden dama por caballo."), arrows: [{uci: "g5e6", tone: "key"}], marks: [{square: "d8", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-systems",
    category: 'traps',
    title: l("Grünfeld Queen Trap", "La trampa de dama Grünfeld"),
    intro: l("Grünfeld, Benko, Slav, Catalan, Benoni — development can lose here.", "Grünfeld, Benko, Eslava, Catalana y Benoni: aquí desarrollar puede perder."),
    steps: [
      { kind: 'concept', fen: "r1b1k2r/pp2ppbp/2n3p1/1Rp5/3PP3/q4N2/P1QB1PPP/4KB1R w Kkq - 4 12", before: ["b8", "c6"], text: l("Box the queen with the rook lift — a bishop covers her last escape square.", "Encierra a la dama con la torre: un alfil cubre su última casilla de escape."), arrows: [{uci: "b5b3", tone: "threat"}, {uci: "f1b5", tone: "threat"}, {uci: "a3a4", tone: "threat"}, {uci: "b5b3", tone: "key"}, {uci: "f1b5", tone: "key"}], marks: [{square: "a3", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b1k2r/pp2ppbp/2n3p1/1Rp5/3PP3/q4N2/P1QB1PPP/4KB1R w Kkq - 4 12", text: l("Trap the queen with the rook lift.", "Atrapa a la dama con la torre."), moves: ["b5b3", "a3a4", "f1b5"], why: l("Rb3 wins the queen: Qa4 is the only try, and Bb5 seals every escape square.", "Rb3 gana la dama: Qa4 es el único intento, y Bb5 cierra todas las casillas de escape."), arrows: [{uci: "b5b3", tone: "key"}, {uci: "f1b5", tone: "key"}], marks: [{square: "a3", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k2r/pp2ppbp/2n3p1/1Rp5/3PP3/5N2/P1QB1PPP/4K2R b Kkq - 0 14", text: l("Bb5 — every escape is covered. The queen is trapped.", "Ab5: todas las salidas están cubiertas. La dama está atrapada."), arrows: [{uci: "f1b5", tone: "key"}], marks: [{square: "a3", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-systems-2",
    category: 'traps',
    title: l("Benko Mate", "Mate Benko"),
    intro: l("Grünfeld, Benko, Slav, Catalan, Benoni — development can lose here.", "Grünfeld, Benko, Eslava, Catalana y Benoni: aquí desarrollar puede perder."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/3ppppp/5n2/1NpP4/1p6/8/PP2QPPP/R1B1KBNR w KQkq - 2 9", before: ["e4", "f6"], text: l("…Nd6 mates — Qe2 pins e7, Black’s pieces block the king.", "…Cd6 es mate: Qe2 clava e7 y las piezas negras bloquean al rey."), arrows: [{uci: "b5d6", tone: "threat"}, {uci: "e2e8", tone: "threat"}, {uci: "b5d6", tone: "key"}], marks: [{square: "d6", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/3ppppp/5n2/1NpP4/1p6/8/PP2QPPP/R1B1KBNR w KQkq - 2 9", text: l("Black has taken on e4. Deliver the Benko mate.", "Las negras han tomado en e4. Ejecuta el mate de la Benko."), moves: ["b5d6"], why: l("Nd6 is mate: the knight checks e8, covers c8 and f7, and Black’s queen, bishop and pawns block the rest.", "Nd6 es mate: el caballo da jaque desde e8, cubre c8 y f7, y la dama, el alfil y los peones negros bloquean el resto."), arrows: [{uci: "b5d6", tone: "key"}], marks: [{square: "d6", tone: "key"}] },
      { kind: 'concept', fen: "rnbqkb1r/3ppppp/3N1n2/2pP4/1p6/8/PP2QPPP/R1B1KBNR b KQkq - 3 9", text: l("Nd6# — mate. The knight checks e8 and covers f7.", "Cd6#: mate. El caballo da jaque en e8 y cubre f7."), arrows: [{uci: "b5d6", tone: "key"}], marks: [{square: "d6", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-systems-3",
    category: 'traps',
    title: l("Slav Rook Trap", "La trampa de torre Eslava"),
    intro: l("Grünfeld, Benko, Slav, Catalan, Benoni — development can lose here.", "Grünfeld, Benko, Eslava, Catalana y Benoni: aquí desarrollar puede perder."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/p3pppp/5n2/1p6/2pP4/2N1P3/1P3PPP/R1BQKBNR w KQkq - 0 7", before: ["c6", "b5"], text: l("Opening the diagonal first attacks the rook trapped in the corner.", "Abrir primero la diagonal ataca a la torre atrapada en la esquina."), arrows: [{uci: "d1f3", tone: "threat"}, {uci: "f3a8", tone: "threat"}, {uci: "d1f3", tone: "key"}, {uci: "f3c6", tone: "key"}], marks: [{square: "a8", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/p3pppp/5n2/1p6/2pP4/2N1P3/1P3PPP/R1BQKBNR w KQkq - 0 7", text: l("Win the exchange with the queen.", "Gana la calidad con la dama."), moves: ["d1f3", "b8c6", "f3c6"], why: l("Qf3 attacks the trapped rook. Nc6 blocks the diagonal, but Qxc6+ wins the knight and the rook still falls.", "Qf3 ataca a la torre atrapada. Nc6 bloquea la diagonal, pero Qxc6+ gana el caballo y la torre también cae."), arrows: [{uci: "d1f3", tone: "key"}, {uci: "f3c6", tone: "key"}], marks: [{square: "a8", tone: "key"}] },
      { kind: 'concept', fen: "r2qkb1r/p2bpppp/Q4n2/1p6/2pP4/2N1P3/1P3PPP/R1B1KBNR b KQkq - 2 9", text: l("Qxc6+ — knight taken, rook still falls. Exchange won.", "Qxc6+: caballo tomado y la torre también cae. Calidad ganada."), arrows: [{uci: "f3c6", tone: "key"}], marks: [{square: "a8", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-systems-4",
    category: 'traps',
    title: l("Catalan Queen Check", "Jaque de dama Catalana"),
    intro: l("Grünfeld, Benko, Slav, Catalan, Benoni — development can lose here.", "Grünfeld, Benko, Eslava, Catalana y Benoni: aquí desarrollar puede perder."),
    steps: [
      { kind: 'concept', fen: "rn1qk2r/p1p2ppp/bp2pn2/3p4/1bPP4/2N1P1N1/PP3PPP/R1BQKB1R w KQkq - 0 7", before: ["d7", "d5"], text: l("Check and attack the loose bishop in the same move — the king must answer first.", "Jaque y ataque al alfil suelto en la misma jugada: el rey debe responder primero."), arrows: [{uci: "d1a4", tone: "threat"}, {uci: "a4b4", tone: "threat"}, {uci: "d1a4", tone: "key"}, {uci: "a4b4", tone: "key"}], marks: [{square: "b4", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qk2r/p1p2ppp/bp2pn2/3p4/1bPP4/2N1P1N1/PP3PPP/R1BQKB1R w KQkq - 0 7", text: l("Win the loose bishop with the check.", "Gana el alfil suelto con el jaque."), moves: ["d1a4", "d8d7", "a4b4"], why: l("Qa4+ forces the queen to d7, and Qxb4 collects the bishop. The Catalan bishop on g2 controls the key light squares.", "Qa4+ obliga a la dama a ir a d7, y Qxb4 captura el alfil. El alfil catalán de g2 controla las casillas blancas clave."), arrows: [{uci: "d1a4", tone: "key"}, {uci: "a4b4", tone: "key"}], marks: [{square: "b4", tone: "key"}] },
      { kind: 'concept', fen: "rn2k2r/p2q1ppp/bp2pn2/2Pp4/1QP5/2N1P1N1/PP3PPP/R1B1KB1R b KQkq - 0 9", text: l("Qxb4 — the check forced the block; the bishop falls.", "Qxb4: el jaque forzó el bloqueo; el alfil cae."), arrows: [{uci: "a4b4", tone: "key"}], marks: [{square: "b4", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-systems-5",
    category: 'traps',
    title: l("Benoni Knight Win", "Ataque al caballo Benoni"),
    intro: l("Grünfeld, Benko, Slav, Catalan, Benoni — development can lose here.", "Grünfeld, Benko, Eslava, Catalana y Benoni: aquí desarrollar puede perder."),
    steps: [
      { kind: 'concept', fen: "rnb1kb1r/pp2qppp/3p4/2pP4/4n3/2N2N2/PP3PPP/R1BQKB1R w KQkq - 0 8", before: ["f6", "e4"], text: l("Check while staying on the rank — the loose knight falls after the block.", "Jaque manteniéndote en la fila: el caballo suelto cae tras el bloqueo."), arrows: [{uci: "d1a4", tone: "threat"}, {uci: "a4e4", tone: "threat"}, {uci: "d1a4", tone: "key"}, {uci: "a4e4", tone: "key"}], marks: [{square: "e4", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1kb1r/pp2qppp/3p4/2pP4/4n3/2N2N2/PP3PPP/R1BQKB1R w KQkq - 0 8", text: l("Win the knight with the queen check.", "Gana el caballo con el jaque de dama."), moves: ["d1a4", "b8d7", "a4e4"], why: l("Qa4+ checks while keeping the queen on the fourth rank. After the block, Qxe4+ takes the knight; recapturing the queen costs Black everything.", "Da4+ da jaque manteniendo la dama en la cuarta fila. Tras la cobertura, Dxe4+ captura el caballo; recapturar la dama le cuesta todo a las negras."), arrows: [{uci: "d1a4", tone: "key"}, {uci: "a4e4", tone: "key"}], marks: [{square: "e4", tone: "key"}] },
      { kind: 'concept', fen: "r1b1kb1r/pp1n1ppp/3p4/2pP4/4N3/5N2/PP3PPP/R1B1KB1R b KQkq - 0 10", text: l("Qxe4+ — the knight falls after the forced block.", "Qxe4+: el caballo cae tras el bloqueo forzado."), arrows: [{uci: "a4e4", tone: "key"}], marks: [{square: "e4", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-misc",
    category: 'traps',
    title: l("Trompowsky Fork", "La horquilla Trompowsky"),
    intro: l("Trompowsky, Jobava, London, Colle, Stonewall — natural development loses material.", "Trompowsky, Jobava, Londres, Colle y Stonewall: desarrollar natural pierde material."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/pp1ppppp/2p2n2/6B1/3P4/4P3/PPP2PPP/RN1QKBNR b KQkq - 0 3", before: ["e2", "e3"], text: l("Check first and attack the loose bishop in the same move — a fork the king must answer.", "Da jaque primero y ataca al alfil suelto en la misma jugada: una horquilla que el rey debe responder."), arrows: [{uci: "d8a5", tone: "threat"}, {uci: "a5g5", tone: "threat"}, {uci: "d8a5", tone: "key"}, {uci: "a5g5", tone: "key"}], marks: [{square: "g5", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/pp1ppppp/2p2n2/6B1/3P4/4P3/PPP2PPP/RN1QKBNR b KQkq - 0 3", text: l("Win the bishop with the fork.", "Gana el alfil con la horquilla."), moves: ["d8a5", "c2c3", "a5g5"], why: l("Qa5+ is a double attack: the check must be answered, and Qxg5 wins the bishop next move.", "Qa5+ es un ataque doble: el jaque debe responderse, y Qxg5 gana el alfil en la jugada siguiente."), arrows: [{uci: "d8a5", tone: "key"}, {uci: "a5g5", tone: "key"}], marks: [{square: "g5", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kb1r/pp1ppppp/2p2n2/q7/3P4/2P1P3/PP1N1PPP/R2QKBNR w KQkq - 2 6", text: l("Qxg5 — answer the check first; the bishop falls next.", "Qxg5: primero responde al jaque; luego cae el alfil."), arrows: [{uci: "a5g5", tone: "key"}], marks: [{square: "g5", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-misc-2",
    category: 'traps',
    title: l("Jobava London", "El Jobava de Londres"),
    intro: l("Trompowsky, Jobava, London, Colle, Stonewall — natural development loses material.", "Trompowsky, Jobava, Londres, Colle y Stonewall: desarrollar natural pierde material."),
    steps: [
      { kind: 'concept', fen: "1rbqkb1r/ppp1pppp/2n2n2/1N1p4/3P1B2/8/PPP1PPPP/R2QKBNR w KQk - 4 5", before: ["a8", "b8"], text: l("Remove the defender first — the knight then forks king and rook.", "Elimina primero al defensor: el caballo hace entonces horquilla a rey y torre."), arrows: [{uci: "f4c7", tone: "threat"}, {uci: "b5c7", tone: "threat"}, {uci: "f4c7", tone: "key"}, {uci: "b5c7", tone: "key"}], marks: [{square: "c7", tone: "weak"}] },
      { kind: 'puzzle', fen: "1rbqkb1r/ppp1pppp/2n2n2/1N1p4/3P1B2/8/PPP1PPPP/R2QKBNR w KQk - 4 5", text: l("Win the exchange with the Jobava bishop.", "Gana la calidad con el alfil Jobava."), moves: ["f4c7", "d8c7", "b5c7"], why: l("Bxc7! removes the defender of d6. If Qxc7, Nxc7+ forks king and rook, and Black loses the exchange.", "¡Bxc7! elimina al defensor de d6. Si Qxc7, Nxc7+ hace horquilla al rey y la torre, y las negras pierden el cambio."), arrows: [{uci: "f4c7", tone: "key"}, {uci: "b5c7", tone: "key"}], marks: [{square: "c7", tone: "key"}] },
      { kind: 'concept', fen: "1rb2b1r/pp1kpppp/2n2n2/3N4/3P4/8/PPP1PPPP/R2QKBNR b KQ - 0 7", text: l("Nxc7+ — king and rook forked. The exchange is won.", "Cxc7+: rey y torre en horquilla. La calidad está ganada."), arrows: [{uci: "b5c7", tone: "key"}], marks: [{square: "c7", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-misc-3",
    category: 'traps',
    title: l("London Queen Hunt", "La caza de dama en Londres"),
    intro: l("Trompowsky, Jobava, London, Colle, Stonewall — natural development loses material.", "Trompowsky, Jobava, Londres, Colle y Stonewall: desarrollar natural pierde material."),
    steps: [
      { kind: 'concept', fen: "r1b1kbnr/pp2pppp/2n5/2pN4/3P1B2/4P3/PqP2PPP/R2QKBNR w KQkq - 0 6", before: ["b6", "b2"], text: l("Hunt the queen with knight and rook in turn — she is forked at the end of the hunt.", "Caza a la dama con caballo y torre por turnos: al final queda en horquilla."), arrows: [{uci: "a1b1", tone: "threat"}, {uci: "d5c7", tone: "threat"}, {uci: "b2a2", tone: "threat"}, {uci: "a1b1", tone: "key"}, {uci: "d5c7", tone: "key"}], marks: [{square: "b2", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b1kbnr/pp2pppp/2n5/2pN4/3P1B2/4P3/PqP2PPP/R2QKBNR w KQkq - 0 6", text: l("Black has eaten b2. Start the queen hunt.", "Las negras se han comido b2. Comienza la caza de la dama."), moves: ["a1b1", "b2a2", "d5c7"], why: l("Nd5 hits c7, Rb1 chases the queen, and Nc7+ forks king and rook. The two pawns cost Black a rook and a wrecked position.", "Nd5 golpea c7, Rb1 persigue a la dama, y Nc7+ hace horquilla al rey y la torre. Los dos peones les cuestan a las negras una torre y una posición destrozada."), arrows: [{uci: "a1b1", tone: "key"}, {uci: "d5c7", tone: "key"}], marks: [{square: "b2", tone: "key"}] },
      { kind: 'concept', fen: "N1bk1bnr/pp2pppp/2n5/2p5/3P1B2/4P3/q1P2PPP/1R1QKBNR b K - 0 8", text: l("Nc7+ forks king and rook — the hunt wins the exchange.", "Cc7+ hace horquilla a rey y torre: la caza gana la calidad."), arrows: [{uci: "d5c7", tone: "key"}], marks: [{square: "b2", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-misc-4",
    category: 'traps',
    title: l("Colle Greek Gift", "El regalo griego Colle"),
    intro: l("Trompowsky, Jobava, London, Colle, Stonewall — natural development loses material.", "Trompowsky, Jobava, Londres, Colle y Stonewall: desarrollar natural pierde material."),
    steps: [
      { kind: 'concept', fen: "rnb2rk1/ppqn1ppp/4p3/b2pP3/3p4/2PB1N2/PP1N1PPP/R1BQR1K1 w - - 1 11", before: ["f6", "d7"], text: l("The wedge controls the escape square — the classic bishop sacrifice opens the king.", "La cuña controla la casilla de escape: el clásico sacrificio de alfil abre al rey."), arrows: [{uci: "d3h7", tone: "threat"}, {uci: "f3g5", tone: "threat"}, {uci: "d1h5", tone: "threat"}, {uci: "d3h7", tone: "key"}], marks: [{square: "h7", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb2rk1/ppqn1ppp/4p3/b2pP3/3p4/2PB1N2/PP1N1PPP/R1BQR1K1 w - - 1 11", text: l("Launch the Colle Greek Gift.", "Lanza el regalo griego Colle."), moves: ["d3h7"], why: l("Bxh7+ is decisive here: the e5 pawn controls f6, the bishop on a5 cannot capture the knight on g5, and the black queen is cut off from h7.", "Bxh7+ es decisivo aquí: el peón e5 controla f6, el alfil de a5 no puede capturar el caballo de g5 y la dama negra está cortada de h7."), arrows: [{uci: "d3h7", tone: "key"}], marks: [{square: "h7", tone: "key"}] },
      { kind: 'concept', fen: "rnb2r1k/ppqn1ppB/4p3/b2pP3/3p4/1NP2N2/PP3PPP/R1BQR1K1 b - - 2 12", text: l("Bxh7+ — Kxh7 forced. The mating hunt begins, queen next.", "Axh7+: Axh7 forzado. Empieza la caza de mate, dama después."), arrows: [{uci: "d3h7", tone: "key"}], marks: [{square: "h7", tone: "key"}] },
    ],
  },
  {
    id: "traps-d4-misc-5",
    category: 'traps',
    title: l("Stonewall Greek Gift", "El regalo griego Stonewall"),
    intro: l("Trompowsky, Jobava, London, Colle, Stonewall — natural development loses material.", "Trompowsky, Jobava, Londres, Colle y Stonewall: desarrollar natural pierde material."),
    steps: [
      { kind: 'concept', fen: "rnbq1rk1/p2nb1pp/1pp1p3/3pp2Q/3P1P2/2PBP3/PP1N2PP/R1B2RK1 w - - 0 11", before: ["f6", "e5"], text: l("The queen supports the sacrifice — the pawn grab weakened the corner cover.", "La dama apoya el sacrificio: la captura de peón debilitó la cobertura de esquina."), arrows: [{uci: "d3h7", tone: "threat"}, {uci: "h5h7", tone: "threat"}, {uci: "d3h7", tone: "key"}], marks: [{square: "h7", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbq1rk1/p2nb1pp/1pp1p3/3pp2Q/3P1P2/2PBP3/PP1N2PP/R1B2RK1 w - - 0 11", text: l("Break through with the Stonewall bishop.", "Rompe con el alfil Stonewall."), moves: ["d3h7"], why: l("Bxh7+ is the Stonewall payoff: the queen on h5 supports the sacrifice, and Black’s king is dragged into a lost attack.", "Bxh7+ es la recompensa del Stonewall: la dama en h5 apoya el sacrificio, y el rey negro es arrastrado a un ataque perdido."), arrows: [{uci: "d3h7", tone: "key"}], marks: [{square: "h7", tone: "key"}] },
      { kind: 'concept', fen: "rnbq1r1k/p2nb1p1/1pp1p1B1/3pp2Q/3P1P2/2P1P3/PP1N2PP/R1B2RK1 b - - 2 12", text: l("Bxh7+ — the king is dragged out. The attack is decisive.", "Axh7+: el rey es arrastrado fuera. El ataque es decisivo."), arrows: [{uci: "d3h7", tone: "key"}], marks: [{square: "h7", tone: "key"}] },
    ],
  },
]
