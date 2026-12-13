import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Sources studied: transcripts of trap videos (Fried Liver hLFSufXxtuI, Traxler v1jkj-HPLdw,
// Stafford Jp9_zvfPt6A, Danish Nd7ZiSvdwN8, Evans fG52OQytDxc, 10-traps fotEfEXL60o) and
// Rozman "How to Win at Chess" trap chapters. All teaching text is original.

export const TRAPS_OPEN: Lesson[] = [
  {
    id: "traps-open-a",
    category: 'traps',
    title: l("Fried Liver", "Hígado Frito"),
    intro: l("Five 1.e4 e5 traps: Fried Liver, Traxler, Legal’s Mate and more.", "Cinco trampas de 1.e4 e5: Hígado Frito, Traxler, mate de Legal y más."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6", before: ["f6", "d5"], text: l("The knight sacrifice drags the king out — a queen check skewers king and knight.", "El sacrificio de caballo arrastra al rey fuera: un jaque de dama ensarta a rey y caballo."), arrows: [{uci: "g5f7", tone: "key"}, {uci: "c4f7", tone: "threat"}, {uci: "d1f3", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "d5", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6", text: l("Black just grabbed the pawn. Detonate the Fried Liver.", "Las negras acaban de comer el peón. Detona el Hígado Frito."), moves: ["g5f7", "e8f7", "d1f3", "f7e6"], why: l("The sacrifice drags the king to f7, then Qf3+ skewers king and knight. Black must walk the king into the centre — your attack plays itself from there.", "El sacrificio arrastra al rey a f7 y luego Df3+ clava rey y caballo. Las negras deben pasear al rey por el centro: tu ataque se juega solo desde ahí."), arrows: [{uci: "g5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d5", tone: "key"}] },
      { kind: 'concept', fen: "r1bq1b1r/ppp3pp/4k3/3np3/1nB5/2N2Q2/PPPP1PPP/R1B1K2R w KQ - 4 9", text: l("The king is dragged into the centre — exposed and weak.", "El rey es arrastrado al centro: expuesto y débil."), arrows: [{uci: "f7e6", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d5", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-a-2",
    category: 'traps',
    title: l("Traxler Counterattack", "El contraataque Traxler"),
    intro: l("Five 1.e4 e5 traps: Fried Liver, Traxler, Legal’s Mate and more.", "Cinco trampas de 1.e4 e5: Hígado Frito, Traxler, mate de Legal y más."),
    steps: [
      { kind: 'concept', fen: "r1bqk2r/pppp1Npp/2n2n2/4p3/2B1P3/8/PPPP1KPP/RNBQ3R b kq - 0 6", before: ["e1", "f2"], text: l("Fork king and queen with check — the attack renews faster than the defence.", "Horquilla a rey y dama con jaque: el ataque se renueva más rápido que la defensa."), arrows: [{uci: "f6e4", tone: "key"}, {uci: "d8h4", tone: "threat"}, {uci: "e4f2", tone: "threat"}], marks: [{square: "f2", tone: "weak"}, {square: "e4", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqk2r/pppp1Npp/2n2n2/4p3/2B1P3/8/PPPP1KPP/RNBQ3R b kq - 0 6", text: l("Fork and hunt — strike back.", "Horquilla y caza: contraataca."), moves: ["f6e4", "f2g1", "d8h4"], why: l("Nxe4+! forks king and queen; after Kg1, Qh4! renews the attack against f2 and h2. The Traxler’s counter-sacrifice is faster than White’s fork.", "¡Cxe4+! hace horquilla a rey y dama; tras Rg1, ¡Dh4! renueva el ataque contra f2 y h2. El contrasacrificio del Traxler es más rápido que la horquilla blanca."), arrows: [{uci: "f6e4", tone: "key"}], marks: [{square: "f2", tone: "key"}, {square: "e4", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k2r/pppp1Npp/2n5/4p3/2B4q/6n1/PPPP3P/RNBQ2KR w kq - 0 9", text: l("…Qh4 — f2 and h2 are both under fire. The hunt continues.", "…Qh4: f2 y h2 están bajo fuego. Continúa la caza."), arrows: [{uci: "d8h4", tone: "key"}], marks: [{square: "f2", tone: "key"}, {square: "e4", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-a-3",
    category: 'traps',
    title: l("Legal’s Mate", "Mate de Legal"),
    intro: l("Five 1.e4 e5 traps: Fried Liver, Traxler, Legal’s Mate and more.", "Cinco trampas de 1.e4 e5: Hígado Frito, Traxler, mate de Legal y más."),
    steps: [
      { kind: 'concept', fen: "r2qkbnr/ppp2ppp/2np4/4N3/2B1P3/2N4P/PPPP1PP1/R1BbK2R w KQkq - 0 7", before: ["h5", "d1"], text: l("The queen was the bait — after the capture, bishop and knight cover every square.", "La dama era el cebo: tras la captura, alfil y caballo cubren todas las casillas."), arrows: [{uci: "c4f7", tone: "key"}, {uci: "c3d5", tone: "threat"}, {uci: "e5d7", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "d5", tone: "key"}] },
      { kind: 'puzzle', fen: "r2qkbnr/ppp2ppp/2np4/4N3/2B1P3/2N4P/PPPP1PP1/R1BbK2R w KQkq - 0 7", text: l("Black took the queen. Deliver Legal’s Mate.", "Las negras tomaron la dama. Da el Mate de Legal."), moves: ["c4f7", "e8e7", "c3d5"], why: l("Bxf7+! Ke7 Nd5# — the bishop and knight cover every square. The queen sacrifice was the whole point.", "¡Axf7+! Re7 Cd5#: el alfil y el caballo cubren todas las casillas. El sacrificio de dama era todo el punto."), arrows: [{uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d5", tone: "key"}] },
      { kind: 'concept', fen: "r2q1bnr/ppp1kBpp/2np4/3NN3/4P3/7P/PPPP1PP1/R1BbK2R b KQ - 2 8", text: l("Nd5# — mate. Bishop and knight cover every square.", "Cd5#: mate. Alfil y caballo cubren todas las casillas."), arrows: [{uci: "c3d5", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d5", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-a-4",
    category: 'traps',
    title: l("Poisoned Pawns Mate", "Mate de peones envenenados"),
    intro: l("Five 1.e4 e5 traps: Fried Liver, Traxler, Legal’s Mate and more.", "Cinco trampas de 1.e4 e5: Hígado Frito, Traxler, mate de Legal y más."),
    steps: [
      { kind: 'concept', fen: "r1b1kbnr/pppp1Npp/8/6q1/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 0 5", before: ["e5", "f7"], text: l("Take the pawn and seal the box — the knight covers every escape.", "Toma el peón y cierra la caja: el caballo cubre todas las huidas."), arrows: [{uci: "g5g2", tone: "key"}, {uci: "g2e4", tone: "threat"}, {uci: "d4f3", tone: "threat"}], marks: [{square: "e1", tone: "weak"}, {square: "g2", tone: "key"}, {square: "f3", tone: "key"}] },
      { kind: 'puzzle', fen: "r1b1kbnr/pppp1Npp/8/6q1/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 0 5", text: l("White took the second pawn. Mate him.", "Blancas tomaron el segundo peón. Dale mate."), moves: ["g5g2", "h1f1", "g2e4", "c4e2", "d4f3"], why: l("Qxg2! Rf1 Qxe4+ Be2 Nf3# — the knight on f3 covers every escape and the queen seals the box. Two pawns were a cheap price for mate.", "¡Dxg2! Tf1 Dxe4+ Ae2 Cf3#: el caballo de f3 cubre toda fuga y la dama sella la caja. Dos peones fueron baratos por un mate."), arrows: [{uci: "g5g2", tone: "key"}], marks: [{square: "e1", tone: "key"}, {square: "g2", tone: "key"}, {square: "f3", tone: "key"}] },
      { kind: 'concept', fen: "r1b1kbnr/pppp1Npp/8/8/4q3/5n2/PPPPBP1P/RNBQKR2 w Qkq - 2 8", text: l("…Nf3# — mate. The knight covers every escape.", "…Cf3#: mate. El caballo cubre todas las salidas."), arrows: [{uci: "d4f3", tone: "key"}], marks: [{square: "e1", tone: "key"}, {square: "g2", tone: "key"}, {square: "f3", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-a-5",
    category: 'traps',
    title: l("Greco’s Trap", "La trampa de Greco"),
    intro: l("Five 1.e4 e5 traps: Fried Liver, Traxler, Legal’s Mate and more.", "Cinco trampas de 1.e4 e5: Hígado Frito, Traxler, mate de Legal y más."),
    steps: [
      { kind: 'concept', fen: "r1bqk2r/pppp1ppp/2n5/8/2BP4/2b2N2/P4PPP/R1BQ1RK1 w kq - 0 10", before: ["b4", "c3"], text: l("Seal the king's castling square — the uncastled king never escapes.", "Cierra la casilla de enroque del rey: el rey sin enrocar nunca escapa."), arrows: [{uci: "c1a3", tone: "key"}, {uci: "a3f8", tone: "threat"}, {uci: "c4b5", tone: "threat"}, {uci: "f1e1", tone: "threat"}], marks: [{square: "f8", tone: "weak"}, {square: "a3", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqk2r/pppp1ppp/2n5/8/2BP4/2b2N2/P4PPP/R1BQ1RK1 w kq - 0 10", text: l("Black has grabbed on c3. Spring Greco’s trap.", "Las negras han comido en c3. Suelta la trampa de Greco."), moves: ["c1a3", "d7d5", "c4b5", "c3a1", "f1e1"], why: l("Ba3! seals f8, so Black cannot castle. Bb5 and Re1+ turn the open lines into a winning attack; the exchange never mattered.", "¡Aa3! sella f8 y las negras no pueden enrocar. Ab5 y Te1+ convierten las líneas abiertas en ataque ganador; la calidad nunca importó."), arrows: [{uci: "c1a3", tone: "key"}], marks: [{square: "f8", tone: "key"}, {square: "a3", tone: "key"}] },
      { kind: 'concept', fen: "r2qk2r/ppp2ppp/2n1b3/1B1p4/3P4/B4N2/P1Q2PPP/b3R1K1 b kq - 3 13", text: l("Re1 — castling is sealed off. The open centre decides.", "Te1: el enroque está sellado. Decide el centro abierto."), arrows: [{uci: "f1e1", tone: "key"}], marks: [{square: "f8", tone: "key"}, {square: "a3", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-b",
    category: 'traps',
    title: l("Ponziani Check", "Jaque Ponziani"),
    intro: l("Ponziani, Petrov copycat, both sides of the Stafford, and the Hanham gift.", "Ponziani, el imitador Petrov, ambos lados del Stafford y el regalo Hanham."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/ppp1nppp/3p4/3PN3/4n3/2P5/PP3PPP/RNBQKB1R w KQkq - 0 7", before: ["d7", "d6"], text: l("Check — the knight never moves, and the blocking piece is pinned and won.", "Jaque: el caballo nunca se mueve, y la pieza que bloquea queda clavada y perdida."), arrows: [{uci: "f1b5", tone: "key"}, {uci: "b5e8", tone: "threat"}, {uci: "e5d7", tone: "threat"}], marks: [{square: "d7", tone: "weak"}, {square: "b5", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/ppp1nppp/3p4/3PN3/4n3/2P5/PP3PPP/RNBQKB1R w KQkq - 0 7", text: l("Ignore the kick — spring the check.", "Ignora la patada: activa el jaque."), moves: ["f1b5", "c8d7", "b5d7"], why: l("Bb5+! means the knight never moves. After the block, Bxd7+ wins the pinned piece — Black’s knights still hang.", "Ab5+!: el caballo nunca se mueve. Tras el bloqueo, Axd7+ gana la pieza clavada y los caballos negros siguen colgando."), arrows: [{uci: "f1b5", tone: "key"}], marks: [{square: "d7", tone: "key"}, {square: "b5", tone: "key"}] },
      { kind: 'concept', fen: "r3kb1r/pppNnppp/3p4/3P4/4n3/2P5/PP3PPP/RNBQK2R b KQkq - 0 9", text: l("Bxd7+ — the pinned piece falls. The kick wasted a tempo.", "Axd7+: la pieza clavada cae. La patada perdió un tiempo."), arrows: [{uci: "b5d7", tone: "key"}], marks: [{square: "d7", tone: "key"}, {square: "b5", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-b-2",
    category: 'traps',
    title: l("Petrov Copycat", "El imitador Petrov"),
    intro: l("Ponziani, Petrov copycat, both sides of the Stafford, and the Hanham gift.", "Ponziani, el imitador Petrov, ambos lados del Stafford y el regalo Hanham."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/pppp1ppp/5n2/4N3/8/8/PPPPQPPP/RNB1KB1R w KQkq - 2 5", before: ["e4", "f6"], text: l("Jump with discovered check while attacking the queen — block or save her, never both.", "Salta con jaque descubierto atacando a la dama: bloquea o sálvala, nunca ambas."), arrows: [{uci: "e5c6", tone: "key"}, {uci: "e2e8", tone: "threat"}, {uci: "c6d8", tone: "threat"}], marks: [{square: "d8", tone: "weak"}, {square: "c6", tone: "key"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/pppp1ppp/5n2/4N3/8/8/PPPPQPPP/RNB1KB1R w KQkq - 2 5", text: l("Black just retreated the knight home. Spring the double attack.", "Las negras acaban de retirar el caballo. Ejecuta el ataque doble."), moves: ["e5c6"], why: l("Nc6+! The knight jumps with discovered check while attacking the queen on d8. Black can block the check or save the queen — never both. The copycat pays the bill.", "¡Cc6+! El caballo salta con jaque descubierto mientras ataca a la dama en d8. Las negras pueden tapar el jaque o salvar la dama, nunca ambas. El imitador paga la factura."), arrows: [{uci: "e5c6", tone: "key"}], marks: [{square: "d8", tone: "key"}, {square: "c6", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kb1r/ppppNppp/5n2/8/8/8/PPPPQPPP/RNB1KB1R b KQkq - 0 6", text: l("Black must block the check or save the queen — never both.", "Las negras deben bloquear el jaque o salvar la dama: nunca ambas."), arrows: [{uci: "e5c6", tone: "key"}], marks: [{square: "d8", tone: "key"}, {square: "c6", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-b-3",
    category: 'traps',
    title: l("Stafford Gambit", "El Gambito Stafford"),
    intro: l("Ponziani, Petrov copycat, both sides of the Stafford, and the Hanham gift.", "Ponziani, el imitador Petrov, ambos lados del Stafford y el regalo Hanham."),
    steps: [
      { kind: 'concept', fen: "r1bqk2r/ppp2ppp/2p2n2/2b3B1/4P3/3P4/PPP2PPP/RN1QKB1R b KQkq - 2 6", before: ["c1", "g5"], text: l("Break the pin with a counter-capture — greed allows a mating attack on the exposed king.", "Rompe la clavada con una contracaptura: la codicia permite un ataque de mate al rey expuesto."), arrows: [{uci: "f6e4", tone: "key"}, {uci: "c5f2", tone: "threat"}, {uci: "c8g4", tone: "threat"}], marks: [{square: "f2", tone: "weak"}, {square: "e4", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqk2r/ppp2ppp/2p2n2/2b3B1/4P3/3P4/PPP2PPP/RN1QKB1R b KQkq - 2 6", text: l("White pinned your knight and felt safe. Spring the Stafford.", "Blancas clavaron tu caballo y se sintieron seguras. Suelta el Stafford."), moves: ["f6e4", "g5d8", "c5f2", "e1e2", "c8g4"], why: l("Nxe4! breaks the pin with tempo. After the greedy Bxd8??, Bxf2+! Ke2 Bg4# seals every escape — the two bishops and the knight mate the king White exposed.", "¡Cxe4! rompe la clavada con tempo. Tras la codiciosa Axd8??, ¡Axf2+! Re2 Ag4# sella toda fuga: los dos alfiles y el caballo matan al rey expuesto."), arrows: [{uci: "f6e4", tone: "key"}], marks: [{square: "f2", tone: "key"}, {square: "e4", tone: "key"}] },
      { kind: 'concept', fen: "r2Bk2r/ppp2ppp/2p5/8/4n1b1/3P4/PPP1KbPP/RN1Q1B1R w kq - 2 9", text: l("…Bg4# — mate. The bishops seal every escape square.", "…Ag4#: mate. Los alfiles sellan todas las salidas."), arrows: [{uci: "c8g4", tone: "key"}], marks: [{square: "f2", tone: "key"}, {square: "e4", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-b-4",
    category: 'traps',
    title: l("Stafford Refuted", "El Stafford refutado"),
    intro: l("Ponziani, Petrov copycat, both sides of the Stafford, and the Hanham gift.", "Ponziani, el imitador Petrov, ambos lados del Stafford y el regalo Hanham."),
    steps: [
      { kind: 'concept', fen: "r1bqk2r/ppp2ppp/2p5/2b5/4n3/3P4/PPP1BPPP/RNBQK2R w KQkq - 0 7", before: ["f6", "e4"], text: l("The pawn simply takes the knight — the following check has no teeth.", "El peón simplemente toma el caballo: el jaque que sigue no tiene dientes."), arrows: [{uci: "d3e4", tone: "key"}, {uci: "c5f2", tone: "threat"}, {uci: "e1f2", tone: "threat"}], marks: [{square: "f2", tone: "weak"}, {square: "e4", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqk2r/ppp2ppp/2p5/2b5/4n3/3P4/PPP1BPPP/RNBQK2R w KQkq - 0 7", text: l("Refute it — the check has no teeth.", "Refútalo: el jaque no tiene dientes."), moves: ["d3e4", "c5f2", "e1f2"], why: l("dxe4! wins the knight, and Bxf2+ is met by Kxf2. After Qxd1, Bxd1 or Rxd1 leaves White a piece up.", "dxe4!: gana el caballo y Axf2 se responde con Axf2. Tras Qxd1, Axd1 o Txd1 deja a las blancas una pieza arriba."), arrows: [{uci: "d3e4", tone: "key"}], marks: [{square: "f2", tone: "key"}, {square: "e4", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k2r/ppp2ppp/2p5/8/4P2q/6P1/PPP1BK1P/RNBQ3R b kq - 0 9", text: l("Kxf2 — the check is harmless. White is simply a piece up.", "Axf2: el jaque es inofensivo. Las blancas tienen una pieza de más."), arrows: [{uci: "e1f2", tone: "key"}], marks: [{square: "f2", tone: "key"}, {square: "e4", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-b-5",
    category: 'traps',
    title: l("Hanham Trap", "La trampa Hanham"),
    intro: l("Ponziani, Petrov copycat, both sides of the Stafford, and the Hanham gift.", "Ponziani, el imitador Petrov, ambos lados del Stafford y el regalo Hanham."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/ppp2ppp/5n2/4p3/2B1P3/8/PPP2PPP/RNBQK2R w KQkq - 0 7", before: ["d6", "e5"], text: l("Drag the king off the queen's guard — the queen falls for a bishop.", "Arrastra al rey fuera de la guarda de la dama: la dama cae a cambio de un alfil."), arrows: [{uci: "c4f7", tone: "key"}, {uci: "d1d8", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "d8", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/ppp2ppp/5n2/4p3/2B1P3/8/PPP2PPP/RNBQK2R w KQkq - 0 7", text: l("Black just recaptured on e5. Spring the Hanham trap.", "Las negras acaban de recapturar en e5. Suelta la trampa Hanham."), moves: ["c4f7", "e8f7", "d1d8", "f8b4", "d8d2", "b4d2", "b1d2"], why: l("Bxf7+! Kxf7 Qxd8 wins the queen for a bishop. Bb4+ loses to Qd2! Bxd2+ Nxd2.", "Axf7+ Axf7 Qxd8 gana la dama por un alfil. Ab4+ pierde ante Qd2! Axd2+ Cxd2."), arrows: [{uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d8", tone: "key"}] },
      { kind: 'concept', fen: "r1b4r/p1p2kpp/1p3n2/4p3/4P3/5P2/PPPN2PP/R1B1K2R b KQ - 0 11", text: l("Qxd8 — the queen falls for a bishop. White keeps everything.", "Qxd8: la dama cae por un alfil. Las blancas lo conservan todo."), arrows: [{uci: "b1d2", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d8", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-c",
    category: 'traps',
    title: l("Noah’s Ark", "El Arca de Noé"),
    intro: l("Noah’s Ark, Mortimer, Fishing Pole, Tarrasch, Würzburg — nets from natural moves.", "Arca de Noé, Mortimer, Caña de Pescar, Tarrasch y Würzburg: redes de jugadas naturales."),
    steps: [
      { kind: 'concept', fen: "r1bqkbnr/2p2ppp/p2p4/1p6/3QP3/1B6/PPP2PPP/RNB1K2R b KQkq - 0 8", before: ["d1", "d4"], text: l("Hit the exposed queen with a pawn — the roller cages the bishop behind her.", "Golpea con un peón a la dama expuesta: la avalancha encierra al alfil detrás de ella."), arrows: [{uci: "c7c5", tone: "key"}, {uci: "c5d4", tone: "threat"}, {uci: "c5b4", tone: "threat"}], marks: [{square: "b3", tone: "weak"}, {square: "c5", tone: "key"}, {square: "d4", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqkbnr/2p2ppp/p2p4/1p6/3QP3/1B6/PPP2PPP/RNB1K2R b KQkq - 0 8", text: l("White’s queen took the pawn. Close the net.", "La dama blanca tomó el peón. Cierra la red."), moves: ["c7c5"], why: l("…c5! closes the net. The queen must retreat and the b3 bishop is trapped — a piece won without checks.", "…c5!: cierra la red. La dama debe retroceder y el alfil de b3 está atrapado: una pieza ganada sin jaques."), arrows: [{uci: "c7c5", tone: "key"}], marks: [{square: "b3", tone: "key"}, {square: "c5", tone: "key"}, {square: "d4", tone: "key"}] },
      { kind: 'concept', fen: "r1bqkbnr/5ppp/p2p4/1p6/2p1P3/1BQ5/PPP2PPP/RNB1K2R w KQkq - 0 10", text: l("…c5 — the queen retreats; Bb3 is caged. A piece falls.", "…c5: la dama retrocede; Ab3 está encerrado. Cae una pieza."), arrows: [{uci: "c7c5", tone: "key"}], marks: [{square: "b3", tone: "key"}, {square: "c5", tone: "key"}, {square: "d4", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-c-2",
    category: 'traps',
    title: l("Mortimer Trap", "La trampa Mortimer"),
    intro: l("Noah’s Ark, Mortimer, Fishing Pole, Tarrasch, Würzburg — nets from natural moves.", "Arca de Noé, Mortimer, Caña de Pescar, Tarrasch y Würzburg: redes de jugadas naturales."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/ppppnppp/5n2/1B2N3/4P3/3P4/PPP2PPP/RNBQK2R b KQkq - 0 5", before: ["f3", "e5"], text: l("Drive off the bishop's guard with a pawn — a queen fork follows against king and knight.", "Ahuyenta con un peón al guardián del alfil: sigue una horquilla de dama a rey y caballo."), arrows: [{uci: "c7c6", tone: "key"}, {uci: "d8a5", tone: "threat"}, {uci: "a5e5", tone: "threat"}], marks: [{square: "e5", tone: "weak"}, {square: "a5", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/ppppnppp/5n2/1B2N3/4P3/3P4/PPP2PPP/RNBQK2R b KQkq - 0 5", text: l("Trap the bishop and fork the king.", "Atrapa al alfil y haz horquilla al rey."), moves: ["c7c6", "b5a4", "d8a5", "b1c3", "a5e5"], why: l("…c6! attacks the bishop that guards e5. After the bishop retreats, Qa5+ forks king and knight, and Qxe5+ collects the piece. The pawn was never free.", "¡…c6! ataca al alfil que guarda e5. Tras la retirada, Da5+ hace horquilla a rey y caballo, y Dxe5+ recoge la pieza. El peón nunca fue gratis."), arrows: [{uci: "c7c6", tone: "key"}], marks: [{square: "e5", tone: "key"}, {square: "a5", tone: "key"}] },
      { kind: 'concept', fen: "r1b1kb1r/pp2nppp/2p2n2/3pq3/B3P3/2NP4/PPP2PPP/R1BQ1RK1 w kq - 0 9", text: l("…Qxe5+ — the fork collects the piece. The pawn was never free.", "…Qxe5+: la horquilla cobra la pieza. El peón nunca fue gratis."), arrows: [{uci: "a5e5", tone: "key"}], marks: [{square: "e5", tone: "key"}, {square: "a5", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-c-3",
    category: 'traps',
    title: l("Fishing Pole", "La Caña de Pescar"),
    intro: l("Noah’s Ark, Mortimer, Fishing Pole, Tarrasch, Würzburg — nets from natural moves.", "Arca de Noé, Mortimer, Caña de Pescar, Tarrasch y Würzburg: redes de jugadas naturales."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/pppp1pp1/2n5/1B2p2p/4P1P1/5N2/PPPP1PP1/RNBQ1RK1 b kq - 0 6", before: ["h3", "g4"], text: l("Reopen the file with the pawn capture — the mating attack follows behind it.", "Reabre la columna con la captura de peón: el ataque de mate sigue detrás."), arrows: [{uci: "h5g4", tone: "key"}, {uci: "h8h1", tone: "threat"}, {uci: "d8h4", tone: "threat"}], marks: [{square: "h2", tone: "weak"}, {square: "h4", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/pppp1pp1/2n5/1B2p2p/4P1P1/5N2/PPPP1PP1/RNBQ1RK1 b kq - 0 6", text: l("White swallowed the knight. Reel him in.", "Blancas se tragaron el caballo. Recoge el sedal."), moves: ["h5g4", "f3e1", "d8h4"], why: l("hxg4! reopens the h-file, and after the forced Ne1, Qh4! is a mating attack. The “free” knight was the hook.", "¡hxg4! reabre la columna h y, tras el forzado Ce1, ¡Dh4! es ataque de mate. El caballo «gratis» era el anzuelo."), arrows: [{uci: "h5g4", tone: "key"}], marks: [{square: "h2", tone: "key"}, {square: "h4", tone: "key"}] },
      { kind: 'concept', fen: "r1b1kb1r/pppp1pp1/2n5/1B2p3/4PP1q/6p1/PPPP2P1/RNBQNRK1 w kq - 0 9", text: l("…Qh4 — the h-file pours toward h2. Mate threatens.", "…Qh4: la columna h vierte hacia h2. Amenaza mate."), arrows: [{uci: "d8h4", tone: "key"}], marks: [{square: "h2", tone: "key"}, {square: "h4", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-c-4",
    category: 'traps',
    title: l("Tarrasch Trap", "La trampa Tarrasch"),
    intro: l("Noah’s Ark, Mortimer, Fishing Pole, Tarrasch, Würzburg — nets from natural moves.", "Arca de Noé, Mortimer, Caña de Pescar, Tarrasch y Würzburg: redes de jugadas naturales."),
    steps: [
      { kind: 'concept', fen: "r4rk1/2pqbppp/p1n1b3/1p1pP3/3Nn3/1BP5/PP3PPP/RNBQR1K1 w - - 5 12", before: ["d8", "d7"], text: l("The pawn is pinned and cannot recapture — take the bishop it defended.", "El peón está clavado y no puede recapturar: toma el alfil que defendía."), arrows: [{uci: "d4e6", tone: "key"}, {uci: "e1e6", tone: "threat"}, {uci: "e1e4", tone: "threat"}, {uci: "b3d5", tone: "threat"}], marks: [{square: "e6", tone: "weak"}, {square: "e4", tone: "key"}] },
      { kind: 'puzzle', fen: "r4rk1/2pqbppp/p1n1b3/1p1pP3/3Nn3/1BP5/PP3PPP/RNBQR1K1 w - - 5 12", text: l("Black’s queen stepped onto the d-file. Punish the pin.", "La dama negra entró en la columna d. Castiga la clavada."), moves: ["d4e6", "d7e6", "e1e4"], why: l("Nxe6! wins the bishop: d5 is pinned and cannot recapture. After …Qxe6, Rxe4! collects the knight for free.", "Cxe6!: gana el alfil; d5 está clavado y no puede recapturar. Tras …Qxe6, Txe4 cobra el caballo gratis."), arrows: [{uci: "d4e6", tone: "key"}], marks: [{square: "e6", tone: "key"}, {square: "e4", tone: "key"}] },
      { kind: 'concept', fen: "3r1rk1/2p1bppp/p1n1q3/1p1pP3/8/1BP5/PP3PPP/RNBQR1K1 b - - 2 14", text: l("Rxe4 — after Qxe6 the knight behind the bishop falls free.", "Txe4: tras Qxe6 el caballo tras el alfil cae gratis."), arrows: [{uci: "e1e4", tone: "key"}], marks: [{square: "e6", tone: "key"}, {square: "e4", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-c-5",
    category: 'traps',
    title: l("Würzburg Trap", "La trampa Würzburg"),
    intro: l("Noah’s Ark, Mortimer, Fishing Pole, Tarrasch, Würzburg — nets from natural moves.", "Arca de Noé, Mortimer, Caña de Pescar, Tarrasch y Würzburg: redes de jugadas naturales."),
    steps: [
      { kind: 'concept', fen: "rnb1kb1r/ppp2ppp/8/3pP3/6q1/2NP1Nn1/PPP4P/R1BQKB1R w KQkq - 2 8", before: ["h4", "g4"], text: l("Put the knight in front of its queen on the file — she falls for the rook.", "Pon el caballo frente a su dama en la columna: ella cae a cambio de la torre."), arrows: [{uci: "h1g1", tone: "key"}, {uci: "g1g4", tone: "threat"}], marks: [{square: "g4", tone: "weak"}, {square: "g1", tone: "key"}] },
      { kind: 'puzzle', fen: "rnb1kb1r/ppp2ppp/8/3pP3/6q1/2NP1Nn1/PPP4P/R1BQKB1R w KQkq - 2 8", text: l("Black guarded the knight with …Qg4. Use the g-file.", "Las negras protegieron al caballo con …Dg4. Usa la columna g."), moves: ["h1g1", "g3f1", "g1g4"], why: l("Rg1! attacks the knight with the queen standing behind it. …Nxf1 grabs a bishop but opens the file, and Rxg4 wins the queen for a rook.", "¡Tg1! ataca al caballo con la dama detrás. …Cxf1 se lleva un alfil pero abre la columna, y Txg4 gana la dama por una torre."), arrows: [{uci: "h1g1", tone: "key"}], marks: [{square: "g4", tone: "key"}, {square: "g1", tone: "key"}] },
      { kind: 'concept', fen: "rn2kb1r/ppp2ppp/8/3pP3/6b1/2NP1N1P/PPP5/R1BQKn2 b Qkq - 0 10", text: l("Rxg4 — the queen falls for a rook. The g-file decides.", "Txg4: la dama cae por una torre. Decide la columna g."), arrows: [{uci: "g1g4", tone: "key"}], marks: [{square: "g4", tone: "key"}, {square: "g1", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-d",
    category: 'traps',
    title: l("Frankenstein–Dracula", "Frankenstein-Drácula"),
    intro: l("Frankenstein–Dracula, King’s Gambit, Danish, Evans, Halloween — five attacks.", "Frankenstein-Drácula, Gambito de Rey, Danés, Evans y Halloween: cinco ataques."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/1ppp1ppp/p1nn4/1N2p2Q/8/1B6/PPPP1PPP/R1B1K1NR w KQkq - 0 7", before: ["a7", "a6"], text: l("The knight check clears the long diagonal — the queen mates on it, guarded by the bishop.", "El jaque de caballo despeja la diagonal larga: la dama da mate en ella, guardada por el alfil."), arrows: [{uci: "b5d6", tone: "key"}, {uci: "b3f7", tone: "threat"}, {uci: "h5f7", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "d6", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/1ppp1ppp/p1nn4/1N2p2Q/8/1B6/PPPP1PPP/R1B1K1NR w KQkq - 0 7", text: l("Black kicked the knight. Mate him.", "Las negras echaron al caballo. Dale mate."), moves: ["b5d6", "c7d6", "h5f7"], why: l("Nxd6+! cxd6 clears the b3–f7 diagonal, and Qxf7# is mate: the bishop on b3 protects the queen and covers every escape. The most natural defensive move lost the game.", "¡Cxd6+! cxd6 despeja la diagonal b3–f7, y Dxf7# es mate: el alfil de b3 protege a la dama y cubre toda fuga. La jugada defensiva más natural perdió la partida."), arrows: [{uci: "b5d6", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d6", tone: "key"}] },
      { kind: 'concept', fen: "r1bqkb1r/1p1p1Qpp/p1np4/4p3/8/1B6/PPPP1PPP/R1B1K1NR b KQkq - 0 8", text: l("Qxf7# — mate. The defensive kick opened the diagonal.", "Qxf7#: mate. La patada defensiva abrió la diagonal."), arrows: [{uci: "h5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d6", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-d-2",
    category: 'traps',
    title: l("King’s Gambit Net", "La red del Gambito de Rey"),
    intro: l("Frankenstein–Dracula, King’s Gambit, Danish, Evans, Halloween — five attacks.", "Frankenstein-Drácula, Gambito de Rey, Danés, Evans y Halloween: cinco ataques."),
    steps: [
      { kind: 'concept', fen: "rnbqkbnr/ppp2p1p/3p4/4N3/4PppP/8/PPPP2P1/RNBQKB1R w KQkq - 0 6", before: ["d7", "d6"], text: l("Take the pawn that guarded the kick square — the kick only helped you.", "Toma el peón que guardaba la casilla del avance: el avance solo te ayudó."), arrows: [{uci: "e5g4", tone: "key"}, {uci: "h4g5", tone: "threat"}, {uci: "h1h7", tone: "threat"}], marks: [{square: "g4", tone: "weak"}, {square: "e5", tone: "key"}] },
      { kind: 'puzzle', fen: "rnbqkbnr/ppp2p1p/3p4/4N3/4PppP/8/PPPP2P1/RNBQKB1R w KQkq - 0 6", text: l("Black kicked the knight. Take the pawn that mattered.", "Las negras echaron al caballo. Toma el peón que importaba."), moves: ["e5g4"], why: l("Nxg4! wins the g4 pawn, reopens the h-file and keeps the knight on its ideal square. Black’s …d6 kick only helped White.", "¡Cxg4! gana el peón g4, reabre la columna h y mantiene el caballo en su casilla ideal. El …d6 negro solo ayudó a blancas."), arrows: [{uci: "e5g4", tone: "key"}], marks: [{square: "g4", tone: "key"}, {square: "e5", tone: "key"}] },
      { kind: 'concept', fen: "r1bqkbnr/ppp2p1p/2np4/8/4PpNP/2N5/PPPP2P1/R1BQKB1R b KQkq - 2 7", text: l("Nxg4 — the knight sits perfectly and the h-file opens.", "Cxg4: el caballo queda perfecto y se abre la columna h."), arrows: [{uci: "e5g4", tone: "key"}], marks: [{square: "g4", tone: "key"}, {square: "e5", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-d-3",
    category: 'traps',
    title: l("Danish Gambit", "El Gambito Danés"),
    intro: l("Frankenstein–Dracula, King’s Gambit, Danish, Evans, Halloween — five attacks.", "Frankenstein-Drácula, Gambito de Rey, Danés, Evans y Halloween: cinco ataques."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/ppp2ppp/5n2/4p3/2B5/2N5/PB3PPP/R2QK1NR w KQkq - 0 8", before: ["d6", "e5"], text: l("Drag the king out and win the queen down the open file.", "Arrastra al rey fuera y gana la dama por la columna abierta."), arrows: [{uci: "c4f7", tone: "key"}, {uci: "d1d8", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "d8", tone: "key"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/ppp2ppp/5n2/4p3/2B5/2N5/PB3PPP/R2QK1NR w KQkq - 0 8", text: l("Black recaptured on e5. Cash the Danish cheque.", "Las negras recapturaron en e5. Cobra el cheque danés."), moves: ["c4f7", "e8f7", "d1d8"], why: l("Bxf7+! Kxf7 Qxd8 wins the queen. The two pawns bought two bishops and an open b3–f7 diagonal — Black’s natural recapture handed over the game.", "¡Axf7+! Rxf7 Dxd8 gana la dama. Los dos peones compraron dos alfiles y una diagonal b3–f7 abierta: la recaptura natural negra entregó la partida."), arrows: [{uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d8", tone: "key"}] },
      { kind: 'concept', fen: "r1b2b1r/ppp2kpp/2n2n2/4p3/8/2N5/PB3PPP/R2QK1NR b KQ - 2 10", text: l("Qxd8 — the queen falls for a bishop. The Danish cheque clears.", "Qxd8: la dama cae por un alfil. El cheque danés se cobra."), arrows: [{uci: "d1d8", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d8", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-d-4",
    category: 'traps',
    title: l("Evans Gambit", "El Gambito Evans"),
    intro: l("Frankenstein–Dracula, King’s Gambit, Danish, Evans, Halloween — five attacks.", "Frankenstein-Drácula, Gambito de Rey, Danés, Evans y Halloween: cinco ataques."),
    steps: [
      { kind: 'concept', fen: "r1bqk1nr/pppp1ppp/2n5/b7/2B1P3/2p2N2/P4PPP/RNBQ1RK1 w kq - 0 8", before: ["d4", "c3"], text: l("Hit the weak square — the kick develops while attacking the queen again.", "Golpea la casilla débil: el avance desarrolla mientras ataca otra vez a la dama."), arrows: [{uci: "d1b3", tone: "key"}, {uci: "c1g5", tone: "threat"}, {uci: "b3f7", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "b3", tone: "key"}, {square: "c3", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqk1nr/pppp1ppp/2n5/b7/2B1P3/2p2N2/P4PPP/RNBQ1RK1 w kq - 0 8", text: l("Black took the second pawn. Spring the Evans.", "Las negras tomaron el segundo peón. Suelta el Evans."), moves: ["d1b3", "d8f6", "c1g5", "f6g6", "b1c3"], why: l("Qb3! Qf6 Bg5! Qg6 Nxc3 — White regains the pawn, every piece active. The kick develops while attacking the queen.", "Qb3! Qf6 Ag5! Qg6 Cxc3: las blancas recuperan el peón con todo desarrollado. La patada desarrolla atacando a la dama."), arrows: [{uci: "d1b3", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "b3", tone: "key"}, {square: "c3", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k1nr/pppp1ppp/2n3q1/6B1/2B1P3/2Q2N2/P4PPP/R4RK1 b kq - 0 11", text: l("Nxc3 — the pawn is regained, all pieces developed. Centre intact.", "Cxc3: el peón vuelve, todas las piezas desarrolladas. Centro intacto."), arrows: [{uci: "b1c3", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "b3", tone: "key"}, {square: "c3", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-d-5",
    category: 'traps',
    title: l("Halloween Gambit", "El Gambito Halloween"),
    intro: l("Frankenstein–Dracula, King’s Gambit, Danish, Evans, Halloween — five attacks.", "Frankenstein-Drácula, Gambito de Rey, Danés, Evans y Halloween: cinco ataques."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/pppp1ppp/8/3Pn3/4nP2/2N5/PPP3PP/R1BQKB1R w KQkq - 0 8", before: ["f6", "e4"], text: l("The knight guarded that square all along — take the piece that grabbed there.", "El caballo guardaba esa casilla desde el principio: toma la pieza que robó allí."), arrows: [{uci: "c3e4", tone: "key"}, {uci: "f4e5", tone: "threat"}, {uci: "d5e6", tone: "threat"}], marks: [{square: "e5", tone: "weak"}, {square: "e4", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/pppp1ppp/8/3Pn3/4nP2/2N5/PPP3PP/R1BQKB1R w KQkq - 0 8", text: l("Black grabbed there — collect the piece that took the bait.", "Negras robó allí: cobra la pieza que tomó el cebo."), moves: ["c3e4"], why: l("Nxe4! — the c3 knight was defending e4 the whole time. Black’s greedy knight grab loses a piece; the Halloween pawns did their job.", "¡Cxe4! El caballo de c3 defendía e4 todo el tiempo. La captura codiciosa negra pierde una pieza; los peones Halloween hicieron su trabajo."), arrows: [{uci: "c3e4", tone: "key"}], marks: [{square: "e5", tone: "key"}, {square: "e4", tone: "key"}] },
      { kind: 'concept', fen: "r1bqkb1r/pppp1ppp/6n1/3P4/3QNP2/8/PPP3PP/R1B1KB1R b KQkq - 2 9", text: l("Nxe4 — Black’s knight falls. The pawn storm did its job.", "Cxe4: el caballo negro cae. La tormenta de peones hizo su trabajo."), arrows: [{uci: "c3e4", tone: "key"}], marks: [{square: "e5", tone: "key"}, {square: "e4", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-e",
    category: 'traps',
    title: l("Latvian Trap", "La trampa Letona"),
    intro: l("Latvian, Elephant, Jerome, Scotch sortie, Lolli — the last open traps.", "Letón, Elefante, Jerome, salida Escocesa y Lolli: las últimas trampas abiertas."),
    steps: [
      { kind: 'concept', fen: "rnb1kbnr/ppp3pp/5q2/3p4/2NPp3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 7", before: ["d6", "d5"], text: l("Check hitting the weak square and the king — every block leaves pawns loose.", "Jaque golpeando la casilla débil y al rey: cada bloqueo deja peones sueltos."), arrows: [{uci: "d1h5", tone: "key"}, {uci: "h5e8", tone: "threat"}, {uci: "c4d6", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "h5", tone: "key"}] },
      { kind: 'puzzle', fen: "rnb1kbnr/ppp3pp/5q2/3p4/2NPp3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 7", text: l("Black blocked with …d5. Give the check that wins.", "Las negras bloquearon con …d5. Da el jaque que gana."), moves: ["d1h5"], why: l("Qh5+! is the point: the queen hits f7 and the king, and Black has no comfortable block. The Latvian’s wild pawn grabs left the king naked.", "¡Dh5+! es el punto: la dama golpea f7 y al rey, y las negras no tienen bloqueo cómodo. Las capturas salvajes del Letón dejaron al rey desnudo."), arrows: [{uci: "d1h5", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "h5", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kbnr/ppp4p/5qp1/3Q4/2NPp3/2N5/PPP2PPP/R1B1KB1R b KQkq - 0 8", text: l("Qh5+ — no comfortable block exists. Loose pawns are under fire.", "Qh5+: no hay bloqueo cómodo. Los peones sueltos están bajo fuego."), arrows: [{uci: "d1h5", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "h5", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-e-2",
    category: 'traps',
    title: l("Elephant Gambit", "El Gambito Elefante"),
    intro: l("Latvian, Elephant, Jerome, Scotch sortie, Lolli — the last open traps.", "Letón, Elefante, Jerome, salida Escocesa y Lolli: las últimas trampas abiertas."),
    steps: [
      { kind: 'concept', fen: "rn2kb1r/ppp2ppp/8/3q1b2/4n3/2N2N2/PPP1QPPP/R1B1KB1R w KQkq - 0 8", before: ["d8", "d5"], text: l("Your knight already covers the central square — the queen recapture loses her.", "Tu caballo ya cubre la casilla central: la recaptura de dama la pierde."), arrows: [{uci: "c3d5", tone: "key"}, {uci: "e2e4", tone: "threat"}], marks: [{square: "d5", tone: "weak"}, {square: "c3", tone: "key"}] },
      { kind: 'puzzle', fen: "rn2kb1r/ppp2ppp/8/3q1b2/4n3/2N2N2/PPP1QPPP/R1B1KB1R w KQkq - 0 8", text: l("Your knight was covering that square — take the queen who grabbed there.", "Tu caballo cubría esa casilla: toma a la dama que robó allí."), moves: ["c3d5"], why: l("Nxd5! — the c3 knight was covering d5 all along. The Elephant’s pawn offer was a trap for the queen, not a gift.", "¡Cxd5! El caballo de c3 cubría d5 todo el tiempo. La oferta de peón del Elefante era una trampa para la dama, no un regalo."), arrows: [{uci: "c3d5", tone: "key"}], marks: [{square: "d5", tone: "key"}, {square: "c3", tone: "key"}] },
      { kind: 'concept', fen: "rn2k2r/ppp2ppp/3b4/3N1b2/3Nn3/8/PPP1QPPP/R1B1KB1R b KQkq - 2 9", text: l("Nxd5 — the queen falls. d5 was covered all along.", "Cxd5: la dama cae. d5 estaba cubierto todo el tiempo."), arrows: [{uci: "c3d5", tone: "key"}], marks: [{square: "d5", tone: "key"}, {square: "c3", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-e-3",
    category: 'traps',
    title: l("Jerome Refuted", "El Jerome refutado"),
    intro: l("Latvian, Elephant, Jerome, Scotch sortie, Lolli — the last open traps.", "Letón, Elefante, Jerome, salida Escocesa y Lolli: las últimas trampas abiertas."),
    steps: [
      { kind: 'concept', fen: "r1bqk1nr/pppp1Bpp/2n5/2b1p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4", before: ["c4", "f7"], text: l("Take with the king — there is no second wave behind the sacrifice.", "Toma con el rey: no hay segunda oleada tras el sacrificio."), arrows: [{uci: "e8f7", tone: "key"}, {uci: "f3e5", tone: "threat"}, {uci: "d1h5", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "e5", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqk1nr/pppp1Bpp/2n5/2b1p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4", text: l("White sacrificed there — refute it by trading the attacker off.", "Las blancas sacrificaron allí: refútalo cambiando al atacante."), moves: ["e8f7", "f3e5", "c6e5"], why: l("Kxf7! Nxe5+ Nxe5! — White’s only attacking piece disappears and the Jerome is dead. The attack has no second wave.", "¡Rxf7! Cxe5+ ¡Cxe5!: la única pieza atacante blanca desaparece y el Jerome muere. El ataque no tiene segunda ola."), arrows: [{uci: "e8f7", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "e5", tone: "key"}] },
      { kind: 'concept', fen: "r1bq1knr/pppp2pp/8/2b1n2Q/4P3/8/PPPP1PPP/RNB1K2R w KQ - 2 7", text: l("…Nxe5 — White’s only attacker disappears. Jerome is dead.", "…Cxe5: desaparece el único atacante blanco. Jerome está muerto."), arrows: [{uci: "c6e5", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "e5", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-e-4",
    category: 'traps',
    title: l("Scotch Queen Sortie", "La salida escocesa de dama"),
    intro: l("Latvian, Elephant, Jerome, Scotch sortie, Lolli — the last open traps.", "Letón, Elefante, Jerome, salida Escocesa y Lolli: las últimas trampas abiertas."),
    steps: [
      { kind: 'concept', fen: "r1b1k1nr/pppp1ppp/2n5/2b5/3NP2q/2P3P1/PP3P1P/RNBQKB1R b KQkq - 0 6", before: ["g2", "g3"], text: l("Win the pawn with check — the queen trade keeps the pawn cleanly.", "Gana el peón con jaque: el cambio de damas conserva el peón limpiamente."), arrows: [{uci: "h4e4", tone: "key"}, {uci: "c5f2", tone: "threat"}, {uci: "e4e2", tone: "threat"}], marks: [{square: "e4", tone: "weak"}, {square: "e2", tone: "key"}] },
      { kind: 'puzzle', fen: "r1b1k1nr/pppp1ppp/2n5/2b5/3NP2q/2P3P1/PP3P1P/RNBQKB1R b KQkq - 0 6", text: l("White kicked your queen — punish the loose pawn in the centre.", "Las blancas atacaron a tu dama: castiga al peón suelto del centro."), moves: ["h4e4", "d1e2", "e4e2"], why: l("Qxe4+! wins a pawn with check. Qe2 is met by Qxe2+ — queens off, extra pawn kept.", "Qxe4+: gana un peón con jaque. Qe2 se responde con Qxe2+: damas fuera y peón de más."), arrows: [{uci: "h4e4", tone: "key"}], marks: [{square: "e4", tone: "key"}, {square: "e2", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k1nr/pppp1ppp/8/2b1n3/8/2P3P1/PP2NP1P/RNB1KB1R w KQkq - 1 9", text: l("…Qxe2+ — queens come off. Black keeps the extra pawn.", "…Qxe2+: damas fuera. Las negras conservan el peón de más."), arrows: [{uci: "e4e2", tone: "key"}], marks: [{square: "e4", tone: "key"}, {square: "e2", tone: "key"}] },
    ],
  },
  {
    id: "traps-open-e-5",
    category: 'traps',
    title: l("Lolli Attack", "El ataque Lolli"),
    intro: l("Latvian, Elephant, Jerome, Scotch sortie, Lolli — the last open traps.", "Letón, Elefante, Jerome, salida Escocesa y Lolli: las últimas trampas abiertas."),
    steps: [
      { kind: 'concept', fen: "r1bqk2r/ppp1bppp/2n5/3n2N1/2Bp4/8/PPP2PPP/RNBQ1RK1 w kq - 2 8", before: ["f8", "e7"], text: l("The knight sacrifice drags the king out before castling — a queen check joins with tempo.", "El sacrificio de caballo arrastra al rey fuera antes de enrocar: un jaque de dama se une con tempo."), arrows: [{uci: "g5f7", tone: "key"}, {uci: "c4f7", tone: "threat"}, {uci: "d1f3", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "d5", tone: "key"}] },
      { kind: 'puzzle', fen: "r1bqk2r/ppp1bppp/2n5/3n2N1/2Bp4/8/PPP2PPP/RNBQ1RK1 w kq - 2 8", text: l("Black developed with …Be7. Start the Lolli.", "Las negras desarrollaron con …Ae7. Empieza el Lolli."), moves: ["g5f7", "e8f7", "d1f3"], why: l("Nxf7! Kxf7 Qf3+ — the king is dragged out and the queen joins with tempo. The Lolli is the Fried Liver, ahead of schedule.", "Cxf7! Axf7 Qf3+: el rey es arrastrado fuera y la dama se une con tempo. El Lolli es el Hígado Frito adelantando el reloj."), arrows: [{uci: "g5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d5", tone: "key"}] },
      { kind: 'concept', fen: "r1bq3r/ppp2kpp/2n2b2/3B4/3p4/5Q2/PPP2PPP/RNB2RK1 b - - 0 10", text: l("Qf3+ — the king is dragged out with the centre open.", "Qf3+: el rey es arrastrado fuera con el centro abierto."), arrows: [{uci: "d1f3", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "d5", tone: "key"}] },
    ],
  },
]
