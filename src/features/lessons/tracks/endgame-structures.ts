import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Endgames from opening structures: queenless middlegames from the pawn structures
// of the app opening systems. Positions adapted from classical games; every solver
// move checked with Stockfish; all teaching text is original.
// Land positions follow the engine PV at depth 18+ after the teaching line.
//
// Format v2 (docs/LESSON-FORMAT.md): Principle, Try, Land — then auto drills.

export const ENDGAME_STRUCTURES: Lesson[] = [
  {
    id: "endgame-structures-kid-dxe5",
    category: "endgames",
    title: l("King’s Indian: the dxe5 queen trade", "India de Rey: el cambio de damas con dxe5"),
    intro: l("In the King’s Indian Defence and Beat the King’s Indian, White can answer ...e5 with dxe5 dxe5 and swap queens. It looks drawish, but the fight is for d5 and d6, and Black’s g7 bishop bites on its own e5 pawn.", "En la Defensa India de Rey y en Contra la India de Rey, las blancas pueden responder a ...e5 con dxe5 dxe5 y cambiar damas. Parece tablas, pero la lucha es por d5 y d6, y el alfil negro de g7 choca con su propio peón de e5."),
    side: "w",
    steps: [
      { kind: 'concept', fen: "r1b1rbk1/1pq2p1p/p1pQnnp1/2P1p3/2B1P3/1NN1BP2/PP4PP/1K1R3R w - - 5 17", text: l("Trade queens into lasting clamp: c5 denies b6, d6.", "Cambia damas a tenaza duradera: c5 niega b6 y d6."), arrows: [{ uci: "c3a4", tone: "route" }, { uci: "a4b6", tone: "route" }], marks: [{ square: "b6", tone: "key" }, { square: "d6", tone: "key" }] },
      { kind: 'puzzle', fen: "r1b1rbk1/1pq2p1p/p1pQnnp1/2P1p3/2B1P3/1NN1BP2/PP4PP/1K1R3R w - - 5 17", text: l("Trade queens into the lasting clamp — the ending keeps what the middlegame cannot.", "Cambia damas hacia la mordaza permanente: el final conserva lo que el medio juego no puede."), moves: ["d6c7"], before: ["g7", "f8"], why: l("Qxc7 Nxc7 trades into ending where no pawn covers b6 or d6. Knights head there.", "Dxc7 Cxc7 deja final sin peón que cubra b6 o d6. Caballos van allí."), arrows: [{ uci: "c3a4", tone: "route" }, { uci: "a4b6", tone: "route" }], marks: [{ square: "b6", tone: "key" }, { square: "d6", tone: "key" }] },
      { kind: 'concept', fen: "r1b1rbk1/1pnn1p1p/p1p3p1/2P1p3/N1B1P3/1N2BP2/PP4PP/1K1R3R w - - 2 19", text: l("Queens off. Clamp holds holes b6 and d6.", "Sin damas. Tenaza mantiene huecos b6 y d6."), arrows: [{ uci: "c3a4", tone: "route" }, { uci: "a4b6", tone: "route" }], marks: [{ square: "b6", tone: "key" }, { square: "d6", tone: "key" }] },
    ],
  },
  {
    id: "endgame-structures-d5-wedge",
    category: "endgames",
    title: l("The d5 wedge without queens", "La cuña de d5 sin damas"),
    intro: l("When White answers ...c5 or ...e5 with d5, a pawn wedge splits the board: the Benoni and Czech Benoni you meet in Beat the King’s Indian, and the King’s Indian Defence lines with d5. With queens off, Black loses his kingside attack and keeps the weak d6 pawn.", "Cuando las blancas responden a ...c5 o ...e5 con d5, una cuña de peones parte el tablero: la Benoni y la Benoni checa que ves en Contra la India de Rey, y las líneas con d5 de la Defensa India de Rey. Sin damas, las negras pierden su ataque en el flanco de rey y conservan el peón débil de d6."),
    side: "w",
    steps: [
      { kind: 'concept', fen: "rnbr2k1/pp5p/3p2pn/2pPppN1/4P3/2NB3P/PPP2PP1/R3K2R w KQ - 0 12", text: l("Wedge splits board. Hit chain base e5 before defenders coordinate.", "Cuña divide tablero. Golpea base e5 antes de coordinar defensa."), arrows: [{ uci: "f2f4", tone: "plan" }, { uci: "f4e5", tone: "threat" }] },
      { kind: 'puzzle', fen: "rnbr2k1/pp5p/3p2pn/2pPppN1/4P3/2NB3P/PPP2PP1/R3K2R w KQ - 0 12", text: l("Hit the base of the chain before its defenders coordinate.", "Golpea la base de la cadena antes de que sus defensores se coordinen."), moves: ["f2f4"], before: ["g7", "g6"], why: l("f4 hits e5, base of chain. Castling follows; rook hits f5 and swings to h4.", "f4 ataca e5, base de cadena. Enroque sigue; torre ataca f5 y gira a h4."), arrows: [{ uci: "f2f4", tone: "plan" }, { uci: "f4e5", tone: "threat" }] },
      { kind: 'concept', fen: "r1br2k1/pp5p/n2p2pn/2pP1pN1/4Pp2/2NB3P/PPP3P1/R4RK1 w - - 2 14", text: l("Chain base struck. d6 stays White target.", "Base atacada. d6 sigue objetivo blanco."), arrows: [{ uci: "f2f4", tone: "plan" }, { uci: "f4e5", tone: "threat" }] },
    ],
  },
  {
    id: "endgame-structures-conceded-centre",
    category: "endgames",
    title: l("When Black gives up the centre", "Cuando las negras ceden el centro"),
    intro: l("In the fianchetto King’s Indian (King’s Indian Defence, Beat the King’s Indian) Black sometimes trades his centre pawns away. White keeps the e-pawn, and with the f-pawn beside it gets a mobile majority: f4 and e5 gain space and shut in the g7 bishop.", "En la India de Rey con fianchetto (Defensa India de Rey, Contra la India de Rey) las negras a veces cambian sus peones centrales. Las blancas conservan el peón e y, con el peón f a su lado, tienen una mayoría móvil: f4 y e5 ganan espacio y encierran al alfil de g7."),
    side: "w",
    steps: [
      { kind: 'concept', fen: "1r2r1k1/1bp2pbp/pp3np1/4n3/3BP3/1PN3P1/P3NPBP/R4RK1 w - - 1 17", text: l("No centre pawns left to stop you. Two pawn levers roll forward together.", "No quedan peones centrales que te detengan. Dos palancas de peón avanzan juntas."), arrows: [{ uci: "f4e5", tone: "threat" }] },
      { kind: 'puzzle', fen: "1r2r1k1/1bp2pbp/pp3np1/4n3/3BP3/1PN3P1/P3NPBP/R4RK1 w - - 1 17", text: l("Drive the knight off its square with the lever.", "Expulsa al caballo de su casilla con la palanca."), moves: ["f2f4"], before: ["c8", "b7"], why: l("f4 kicks best knight and lines e5. Bishop on g7 hits wall of pawns.", "f4 expulsa mejor caballo y prepara e5. Alfil de g7 choca con peones."), arrows: [{ uci: "f4e5", tone: "threat" }] },
      { kind: 'concept', fen: "1r2r1k1/1bp2pbp/pp3np1/8/1n1BPP2/1PN3P1/P3N1BP/3R1RK1 w - - 3 19", text: l("Centre majority rolling. Enemy bishop locked out.", "Mayoría central ruede. Alfil rival encerrado fuera."), arrows: [{ uci: "f4e5", tone: "threat" }] },
    ],
  },
  {
    id: "endgame-structures-benko",
    category: "endgames",
    title: l("The Benko ending: a pawn down, files open", "El final Benko: un peón menos, columnas abiertas"),
    intro: l("After 1.d4 Nf6 2.c4 c5 3.d5 b5, Black gives a pawn for the open a- and b-files: the Benko Gambit, met from the ...c5 lines of Beat the King’s Indian. Its secret: the pressure survives the queen trade, so Black is happy to swap queens.", "Tras 1.d4 Cf6 2.c4 c5 3.d5 b5, las negras dan un peón a cambio de las columnas a y b abiertas: el Gambito Benko, que surge de las líneas con ...c5 de Contra la India de Rey. Su secreto: la presión sobrevive al cambio de damas, así que las negras cambian damas con gusto."),
    side: "b",
    steps: [
      { kind: 'concept', fen: "r4rk1/1q1nppbp/3p1np1/2pP4/4P3/2N2NPP/PP2QPK1/R1BR4 b - - 2 14", text: l("Pawn down, files open. Rooks press a3 and b2 forever.", "Peón menos, columnas abiertas. Torres presionan a3 y b2 siempre."), arrows: [{ uci: "f8b8", tone: "route" }, { uci: "b8b2", tone: "threat" }] },
      { kind: 'puzzle', fen: "r4rk1/1q1nppbp/3p1np1/2pP4/4P3/2N2NPP/PP2QPK1/R1BR4 b - - 2 14", text: l("Battery rooks on b-file.", "Batería de torres en columna b."), moves: ["f8b8"], before: ["h1", "d1"], why: l("Rfb8 aims queen and rook at b2; other rook eyes a2. Pressure survives queen trade.", "Tfb8 apunta dama y torre a b2; otra torre vigila a2. Presión sobrevive a damas."), arrows: [{ uci: "f8b8", tone: "route" }, { uci: "b8b2", tone: "threat" }] },
      { kind: 'concept', fen: "rr2n1k1/1q1nppbp/3p2p1/2pP4/P3P3/R1N2NPP/1P2QPK1/2BR4 b - - 2 16", text: l("Files owned. Queenside pawns under fire.", "Columnas dominadas. Peones de dama bajo fuego."), arrows: [{ uci: "f8b8", tone: "route" }, { uci: "b8b2", tone: "threat" }] },
    ],
  },
  {
    id: "endgame-structures-nimzo-light-squares",
    category: "endgames",
    title: l("Nimzo-Indian: owning the light squares", "Nimzoindia: dueño de las casillas blancas"),
    intro: l("In the Nimzo-Indian Defence (and Beat the Nimzo-Indian, seen from the other side) Black gives up the b4 bishop for the c3 knight. White gets the bishop pair and doubled c-pawns. After ...c4, the light squares b3, c4 and e4 belong to Black, and in the ending they decide.", "En la Defensa Nimzoindia (y en Contra la Nimzoindia, vista desde el otro lado) las negras entregan el alfil de b4 por el caballo de c3. Las blancas obtienen la pareja de alfiles y peones c doblados. Tras ...c4, las casillas blancas b3, c4 y e4 son de las negras, y en el final deciden."),
    side: "b",
    steps: [
      { kind: 'concept', fen: "r1b1r1k1/pp3ppp/2n5/q2p4/P1pPB3/B1P1PN2/5PPP/R3QRK1 b - - 0 15", text: l("Fixed dark pawns leave light holes. Chain c4-d5 owns b3.", "Peones oscuros fijos dejan huecos claros. Cadena c4-d5 domina b3."), marks: [{ square: "d5", tone: "key" }, { square: "e4", tone: "key" }] },
      { kind: 'puzzle', fen: "r1b1r1k1/pp3ppp/2n5/q2p4/P1pPB3/B1P1PN2/5PPP/R3QRK1 b - - 0 15", text: l("Recapture in a way that keeps the pawn chain intact.", "Recaptura de un modo que mantenga intacta la cadena de peones."), moves: ["e8e4"], before: ["c2", "e4"], why: l("Rxe4 keeps d5 pawn, so chain still controls b3 and e4. Rook active on fourth.", "Txe4 conserva d5; cadena sigue controlando b3 y e4. Torre activa en cuarta."), marks: [{ square: "d5", tone: "key" }, { square: "e4", tone: "key" }] },
      { kind: 'concept', fen: "r1b1r1k1/pp3ppp/2n5/q2p2N1/P1pP4/B1P1P3/5PPP/RQ3RK1 b - - 3 17", text: l("Chain intact. Light squares belong to Black.", "Cadena intacta. Casillas claras son negras."), marks: [{ square: "d5", tone: "key" }, { square: "e4", tone: "key" }] },
    ],
  },
  {
    id: "endgame-structures-open-centre",
    category: "endgames",
    title: l("Open centre: symmetry is not a draw", "Centro abierto: la simetría no es tablas"),
    intro: l("In the Queen’s Gambit and Beat the Queen’s Gambit, an early ...dxc4 or dxc5 can open the centre; in the King’s Indian Defence and Beat the King’s Indian, dxc5 dxc5 creates the same symmetry. When no central pawns block the files, activity, entry squares and the king matter more than the pawn count.", "En el Gambito de Dama y en Contra el Gambito de Dama, ...dxc4 o dxc5 temprano puede abrir el centro; en la Defensa India de Rey y en Contra la India de Rey, dxc5 dxc5 crea la misma simetría. Cuando ningún peón central bloquea las columnas, la actividad, las casillas de entrada y el rey pesan más que el número de peones."),
    steps: [
      { kind: 'concept', fen: "2r5/1b1rkpp1/pn1bpn1p/1p6/1P6/P1N1PN1P/1B1RBPP1/3R1K2 b - - 3 20", text: l("Symmetry is not draw. Activity, files and king decide.", "Simetría no es tablas. Actividad, columnas y rey deciden."), arrows: [{ uci: "b7f3", tone: "key" }, { uci: "d6e5", tone: "key" }], marks: [{ square: "f2", tone: "weak" }, { square: "f3", tone: "weak" }] },
      { kind: 'puzzle', fen: "2r5/1b1rkpp1/pn1bpn1p/1p6/1P6/P1N1PN1P/1B1RBPP1/3R1K2 b - - 3 20", text: l("Worsen their static pawns with the capture that forces a recapture.", "Empeora sus peones estáticos con la captura que obliga a recapturar."), moves: ["b7f3", "g2f3", "d6e5"], before: ["d4", "d2"], why: l("Bxf3 forces gxf3: doubled f-pawns, king exposed. Remaining bishop sits centrally on e5.", "Axf3 obliga gxf3: peones f doblados, rey expuesto. Alfil queda central en e5."), arrows: [{ uci: "b7f3", tone: "key" }, { uci: "d6e5", tone: "key" }], marks: [{ square: "f2", tone: "weak" }, { square: "f3", tone: "weak" }] },
      { kind: 'concept', fen: "2r5/3nkpp1/pn2p2p/1p2b3/1P6/P1N1PP1P/1B2BP2/2R2K2 b - - 1 23", text: l("King cover broken. Central bishop dominates.", "Cobertura del rey rota. Alfil central domina."), arrows: [{ uci: "b7f3", tone: "key" }, { uci: "d6e5", tone: "key" }], marks: [{ square: "f2", tone: "weak" }, { square: "f3", tone: "weak" }] },
    ],
  },
  {
    id: "endgame-structures-slav-exchange",
    category: "endgames",
    title: l("Slav Exchange: use the extra tempo", "Eslava de los Cambios: usa el tempo de más"),
    intro: l("In the Slav Defence and Beat the Slav, cxd5 cxd5 gives a perfectly symmetrical pawn structure. It is not automatically lifeless: White can strike first on the c-file or in the centre, while Black must stop copying and create a freeing imbalance.", "En la Defensa Eslava y en Contra la Eslava, cxd5 cxd5 produce una estructura de peones perfectamente simétrica. No es automáticamente inerte: las blancas pueden golpear primero en la columna c o en el centro, y las negras deben dejar de copiar y crear un desequilibrio liberador."),
    side: "w",
    steps: [
      { kind: 'concept', fen: "r3k2r/pp3ppp/2n1pn2/qB1pNb2/1b1P1B2/2N1P3/PP3PPP/R2QK2R w KQkq - 4 10", text: l("Symmetry copied is symmetry wasted. Force imbalance first.", "Copiar simetría es perderla. Fuerza desequilibrio primero."), arrows: [{ uci: "b5c6", tone: "key" }], marks: [{ square: "c6", tone: "weak" }, { square: "c7", tone: "weak" }] },
      { kind: 'puzzle', fen: "r3k2r/pp3ppp/2n1pn2/qB1pNb2/1b1P1B2/2N1P3/PP3PPP/R2QK2R w KQkq - 4 10", text: l("Force an imbalance — make the exchange that creates the permanent target.", "Fuerza un desequilibrio: haz el cambio que crea el objetivo permanente."), moves: ["b5c6", "b7c6"], before: ["d8", "a5"], why: l("Bxc6+ drags b-pawn to c6 on open file: permanent target, White first to use it.", "Axc6+ arrastra peón b a c6 en columna abierta: objetivo permanente, primero en usarlo."), arrows: [{ uci: "b5c6", tone: "key" }], marks: [{ square: "c6", tone: "weak" }, { square: "c7", tone: "weak" }] },
      { kind: 'concept', fen: "r3k2r/p4ppp/2p1pn2/q2pNb2/3P1B2/2P1P3/P4PPP/R2Q1RK1 b kq - 0 12", text: l("Imbalance created. Open c-file pressure point fixed.", "Desequilibrio creado. Punto de presión en columna c fijo."), arrows: [{ uci: "b5c6", tone: "key" }], marks: [{ square: "c6", tone: "weak" }, { square: "c7", tone: "weak" }] },
    ],
  },
  {
    id: "endgame-structures-central-majority",
    category: "endgames",
    title: l("Central majority against queenside majority", "Mayoría central contra mayoría de flanco de dama"),
    intro: l("Queen’s Gambit, Grünfeld and Catalan endings often leave White with central pawns against Black’s queenside majority. The central mass is powerful while pieces remain, but the outside majority is a long-term asset if play simplifies too far.", "Los finales del Gambito de Dama, la Grünfeld y la Catalana suelen dejar peones centrales blancos contra una mayoría de flanco de dama negra. La masa central es poderosa mientras quedan piezas, pero la mayoría exterior es un valor a largo plazo si la posición se simplifica demasiado."),
    side: "w",
    steps: [
      { kind: 'concept', fen: "rnb1k2r/pp3ppp/4p3/8/3PP3/5N2/P2q1PPP/1R2KB1R w Kkq - 0 12", text: l("Central majority needs pieces and king near centre.", "Mayoría central necesita piezas y rey cerca del centro."), arrows: [{ uci: "e1d2", tone: "key" }, { uci: "d2e3", tone: "key" }], marks: [{ square: "d2", tone: "key" }, { square: "e3", tone: "key" }] },
      { kind: 'puzzle', fen: "rnb1k2r/pp3ppp/4p3/8/3PP3/5N2/P2q1PPP/1R2KB1R w Kkq - 0 12", text: l("Your king belongs in the centre, beside the majority — not castled away.", "Tu rey pertenece al centro, junto a la mayoría, no enrocado lejos."), moves: ["e1d2", "e8g8"], before: ["a5", "d2"], why: l("Kxd2 stays near centre, defends c3/e3. Castling away would abandon real battlefield.", "Rd2 queda cerca del centro, defiende c3/e3. Enrocar abandonaría el campo real."), arrows: [{ uci: "e1d2", tone: "key" }, { uci: "d2e3", tone: "key" }], marks: [{ square: "d2", tone: "key" }, { square: "e3", tone: "key" }] },
      { kind: 'concept', fen: "rnb2rk1/p4ppp/1p2p3/8/3PP3/4KN2/P4PPP/2R2B1R b - - 1 14", text: l("King central. Majority ready to move.", "Rey central. Mayoría lista para avanzar."), arrows: [{ uci: "e1d2", tone: "key" }, { uci: "d2e3", tone: "key" }], marks: [{ square: "d2", tone: "key" }, { square: "e3", tone: "key" }] },
    ],
  },
  {
    id: "endgame-structures-maroczy-hedgehog",
    category: "endgames",
    title: l("Maroczy Bind and Hedgehog: when the small centre bites back", "Maroczy y Erizo: cuándo contraataca el centro pequeño"),
    intro: l("The Sicilian Defence, Beat the Sicilian, the English Opening and Beat the English all produce Maroczy and Hedgehog structures. White’s c4-e4 bind restricts ...d5 and ...b5; Black’s small centre is passive only until one of those breaks lands.", "La Defensa Siciliana, Contra la Siciliana, la Apertura Inglesa y Contra la Inglesa producen estructuras Maroczy y de Erizo. La tenaza c4-e4 blanca restringe ...d5 y ...b5; el centro pequeño negro solo es pasivo hasta que una de esas rupturas funciona."),
    steps: [
      { kind: 'concept', fen: "r1r3k1/4ppbp/p1np2p1/qp6/2PNP1b1/1PN1B3/P1RQ1PPP/5RK1 w - - 0 15", text: l("Bind c4-e4 survives queen trade. Space stays, breaks stay hard.", "Tenaza c4-e4 sobrevive a damas. Espacio queda; rupturas, difíciles."), arrows: [{ uci: "c3d5", tone: "key" }], marks: [{ square: "d5", tone: "key" }, { square: "b5", tone: "key" }] },
      { kind: 'puzzle', fen: "r1r3k1/4ppbp/p1np2p1/qp6/2PNP1b1/1PN1B3/P1RQ1PPP/5RK1 w - - 0 15", text: l("Welcome the queen trade with the move that keeps the bind.", "Acepta el cambio de damas con la jugada que mantiene la mordaza."), moves: ["c3d5", "a5d2", "c2d2"], before: ["b7", "b5"], why: l("Nd5 attacks queen and welcomes ending: c4-e4 bind remains, breaks b5/d5 hard.", "Cd5 ataca dama y acepta final: tenaza c4-e4 sigue, rupturas b5/d5 difíciles."), arrows: [{ uci: "c3d5", tone: "key" }], marks: [{ square: "d5", tone: "key" }, { square: "b5", tone: "key" }] },
      { kind: 'concept', fen: "r1r3k1/4pp1p/p1np2p1/3N4/2pBP1b1/1P6/P2R1PPP/5RK1 w - - 0 18", text: l("Queens off. Bind and space advantage remain.", "Sin damas. Tenaza y ventaja de espacio quedan."), arrows: [{ uci: "c3d5", tone: "key" }], marks: [{ square: "d5", tone: "key" }, { square: "b5", tone: "key" }] },
    ],
  },
  {
    id: "endgame-structures-isolani-hanging",
    category: "endgames",
    title: l("Isolani and hanging pawns in the endgame", "Peón aislado y peones colgantes en el final"),
    intro: l("The Queen’s Gambit, Beat the Queen’s Gambit, the English Opening and Beat the English often produce an isolated d-pawn or hanging c- and d-pawns. In the middlegame they give space; in the endgame their owner usually wants pieces on, while the defender wants them off.", "El Gambito de Dama, Contra el Gambito de Dama, la Apertura Inglesa y Contra la Inglesa producen a menudo un peón d aislado o peones colgantes c y d. En el medio juego dan espacio; en el final su dueño suele querer conservar piezas, mientras el defensor quiere cambiarlas."),
    steps: [
      { kind: 'concept', fen: "2rr2k1/3q1p1p/p3p1p1/1p2P3/3nQB2/P7/1P3PPP/3RR1K1 b - - 0 22", text: l("Against isolani: trade pieces, blockade front, attack pawn.", "Contra aislado: cambia piezas, bloquea delante, ataca peón."), arrows: [{ uci: "d7d5", tone: "key" }, { uci: "d8d5", tone: "key" }], marks: [{ square: "d5", tone: "key" }] },
      { kind: 'puzzle', fen: "2rr2k1/3q1p1p/p3p1p1/1p2P3/3nQB2/P7/1P3PPP/3RR1K1 b - - 0 22", text: l("Centralize the queen and force the trade that helps the blockade.", "Centraliza la dama y fuerza el cambio que ayuda al bloqueo."), moves: ["d7d5", "e4d5", "d8d5"], before: ["e3", "e4"], why: l("Qd5 forces queens off. Fewer pieces help blockade d5 and attack isolated pawn.", "Dd5 obliga cambio de damas. Menos piezas ayudan a bloquear d5 y atacar aislado."), arrows: [{ uci: "d7d5", tone: "key" }, { uci: "d8d5", tone: "key" }], marks: [{ square: "d5", tone: "key" }] },
      { kind: 'concept', fen: "6k1/5p1p/p3p1p1/1p1rP3/3n4/P3B3/1Pr2PPP/3RRK2 b - - 3 25", text: l("Blockade square owned. Isolani fixed and attacked.", "Casilla de bloqueo ocupada. Aislado fijo y atacado."), arrows: [{ uci: "d7d5", tone: "key" }, { uci: "d8d5", tone: "key" }], marks: [{ square: "d5", tone: "key" }] },
    ],
  },
  {
    id: "endgame-structures-two-bishops-catalan",
    category: "endgames",
    title: l("Two bishops and the Catalan bishop", "La pareja de alfiles y el alfil catalán"),
    intro: l("Nimzo-Indian, Queen’s Gambit and Catalan endings often revolve around the bishop pair. In the Catalan Opening and Beat the Catalan, the g2 bishop is the system’s long-term asset: it keeps pressing the queenside even after the queens disappear.", "Los finales de la Nimzoindia, el Gambito de Dama y la Catalana giran a menudo en torno a la pareja de alfiles. En la Apertura Catalana y en Contra la Catalana, el alfil de g2 es el valor a largo plazo del sistema: sigue presionando el flanco de dama incluso cuando desaparecen las damas."),
    side: "w",
    steps: [
      { kind: 'concept', fen: "r1b2rk1/pp1n1ppp/4p3/q2p4/2PPn3/PQ2P3/1B1N1PPP/R3KB1R w KQ - 3 12", text: l("Bishop pair grows as pieces vanish. Open diagonals, stable targets.", "Pareja de alfiles crece sin piezas. Diagonales abiertas, objetivos fijos."), arrows: [{ uci: "b3b4", tone: "key" }, { uci: "a3b4", tone: "key" }], marks: [{ square: "b4", tone: "key" }, { square: "c4", tone: "key" }] },
      { kind: 'puzzle', fen: "r1b2rk1/pp1n1ppp/4p3/q2p4/2PPn3/PQ2P3/1B1N1PPP/R3KB1R w KQ - 3 12", text: l("Offer the queen trade — the bishop pair matters more without queens.", "Ofrece el cambio de damas: la pareja de alfiles importa más sin damas."), moves: ["b3b4", "a5b4", "a3b4"], before: ["f6", "e4"], why: l("Qb4 invites trade. Structural defects and two bishops matter more without queens.", "Db4 invita al cambio. Defectos y pareja de alfiles pesan más sin damas."), arrows: [{ uci: "b3b4", tone: "key" }, { uci: "a3b4", tone: "key" }], marks: [{ square: "b4", tone: "key" }, { square: "c4", tone: "key" }] },
      { kind: 'concept', fen: "r1b2rk1/pp1n1ppp/4p3/8/1PpP4/4P3/1B1K1PPP/R4B1R w - - 0 15", text: l("Queens traded. Bishops gain scope and targets.", "Damas cambiadas. Alfiles ganan alcance y objetivos."), arrows: [{ uci: "b3b4", tone: "key" }, { uci: "a3b4", tone: "key" }], marks: [{ square: "b4", tone: "key" }, { square: "c4", tone: "key" }] },
    ],
  },
]
