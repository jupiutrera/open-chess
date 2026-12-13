import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Sources studied: Levy Rozman (GothamChess), "How to Win at Chess" vol. 1 (ch. 14 CCA, removing the
// defender, zwischenzug; ch. 10–11 London, Vienna, Alapin, Scandinavian, Caro-Kann, QGD plans) and
// vol. 2 (ch. 1/9 planning — "what if I had several moves in a row?"; ch. 4 spotting the opponent's
// tactics; ch. 5 attacking — same-side and opposite-side castling, the uncastled king, the rule of
// plus two, hooks, rook lifts; ch. 6 defending the king, down material, worse positions; ch. 7
// converting — through attack, through simplification, dominance, the fleeting moment), and
// "Bobby Fischer Teaches Chess" (back-rank awareness). Puzzle positions come from real games in the
// app's CC0 Lichess puzzle corpus (ids in comments); concept boards are reached by real opening
// moves. All teaching text is original.

// Format v2 (docs/LESSON-FORMAT.md): Principle (one line) -> Try (one puzzle) -> Land (settled position).
// Removed: every quiz, every surplus concept/puzzle/practice step; substance folded into the lines below.

export const MIDDLEGAME_PRACTICAL: Lesson[] = [
  {
    id: "middlegame-practical-routine",
    category: "strategy",
    title: l("A routine for every move", "Una rutina para cada jugada"),
    intro: l("Most games below master level are decided by a missed threat or a one-move blunder. A fixed routine, run every single move, catches both: their move, your forcing moves, then a blunder check.", "La mayoría de las partidas por debajo del nivel de maestro se deciden por una amenaza no vista o un error de una jugada. Una rutina fija, aplicada en cada jugada, atrapa ambas cosas: su jugada, tus jugadas forzadas y después la revisión de errores."),
    steps: [
      {
        kind: 'concept',
        fen: "8/6kp/p2p2p1/1p4N1/2pq4/2nn2QP/P2N2PK/5r2 w - - 0 32",
        text: l("Their move, your checks, blunder check.", "Su jugada, tus jaques, revisión de errores."),
        arrows: [{ uci: "g5e6", tone: "key" }, { uci: "e6d4", tone: "threat" }, { uci: "e6g7", tone: "threat" }],
        marks: [{ square: "d4", tone: "weak" }, { square: "g7", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "8/6kp/p2p2p1/1p4N1/2pq4/2nn2QP/P2N2PK/5r2 w - - 0 32",
        before: ["f8", "f1"],
        text: l("Checks first: fork king and queen.", "Jaque primero: horquilla a rey y dama."),
        moves: ["g5e6", "g7f7", "e6d4"],
        why: l("Ne6+ forks king and queen; Kf7 forced, Nxd4 wins queen. Checks before recaptures.", "Ce6+ ataca rey y dama; Rf7 forzado, Cxd4 gana la dama. Jaques antes que recapturas."),
        arrows: [{ uci: "g5e6", tone: "key" }, { uci: "e6d4", tone: "threat" }, { uci: "e6g7", tone: "threat" }],
        marks: [{ square: "d4", tone: "weak" }, { square: "g7", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "8/5k1p/p2p1rp1/1p6/2pN4/3nQ2P/P2N2PK/3n4 w - - 3 35",
        text: l("Queen won by check — recapture later.", "Dama ganada con jaque: recaptura después."),
        marks: [{ square: "d4", tone: "weak" }, { square: "g7", tone: "weak" }],
      },
    ],
  },
  {
    id: "middlegame-practical-plan",
    category: "strategy",
    title: l("Plan: several moves in a row", "Plan: varias jugadas seguidas"),
    intro: l("Stuck for a plan? Ask: “If I could play three moves in a row, how would I mate?” The answer names the target. Then ask what stops it — and attack that piece first.", "¿Sin plan? Pregúntate: “Si pudiera jugar tres jugadas seguidas, ¿cómo daría mate?”. La respuesta señala el objetivo. Después pregunta qué lo impide, y ataca primero a esa pieza."),
    steps: [
      {
        kind: 'concept',
        fen: "r2q1rk1/pbpn1p1n/1p1bp2Q/8/8/1B1P1NN1/PPP2PPP/R3K2R w KQ - 1 13",
        text: l("Dream mate first; remove its defender.", "Sueña mate primero; quita a su defensor."),
        arrows: [{ uci: "g3h5", tone: "key" }, { uci: "h6g7", tone: "threat" }, { uci: "h5g7", tone: "threat" }],
        marks: [{ square: "g7", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "r2q1rk1/pbpn1p1n/1p1bp2Q/8/8/1B1P1NN1/PPP2PPP/R3K2R w KQ - 1 13",
        before: ["f6", "h7"],
        text: l("Dream Qg7 mate: add second attacker.", "Sueña mate en Dg7: añade segundo atacante."),
        moves: ["g3h5", "d8f6", "h5f6"],
        why: l("Nh5 adds second attacker on g7; only parry Qf6 walks into Nxf6+. Nf5 fails exf5.", "Ch5 añade segundo atacante en g7; la única defensa Df6 entra en Cxf6+. Cf5 falla por exf5."),
        arrows: [{ uci: "g3h5", tone: "key" }, { uci: "h6g7", tone: "threat" }, { uci: "h5g7", tone: "threat" }],
        marks: [{ square: "g7", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "r4rk1/1bp2p1n/1p1bpn1Q/p7/8/1B1P1N2/PPP2PPP/R3K1R1 w Q - 0 16",
        text: l("Defender overloaded — knight landed on f6.", "Defensor sobrecargado: caballo aterrizó en f6."),
        marks: [{ square: "g7", tone: "weak" }],
      },
    ],
  },
  {
    id: "middlegame-practical-castled-king",
    category: "strategy",
    title: l("Attack the castled king", "Ataca al rey enrocado"),
    intro: l("A castled king is safe, not untouchable. Prepare the lever, count the attackers, and only then sacrifice. The same attack often wins material even when mate is defended.", "Un rey enrocado está seguro, no es intocable. Prepara la palanca, cuenta los atacantes y solo después sacrifica. El mismo ataque suele ganar material incluso cuando defienden el mate."),
    steps: [
      {
        kind: 'concept',
        fen: "r1bq1rk1/pp1n1ppp/2n1p3/2bpP3/5B2/2NB1N2/PPP2PPP/R2QK2R w KQ - 2 9",
        text: l("Count attackers at h7 before sacrificing.", "Cuenta atacantes en h7 antes de sacrificar."),
        arrows: [{ uci: "d3h7", tone: "key" }, { uci: "f3g5", tone: "route" }, { uci: "d1d3", tone: "route" }],
        marks: [{ square: "h7", tone: "weak" }, { square: "g6", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "r1bq1rk1/pp1n1ppp/2n1p3/2bpP3/5B2/2NB1N2/PPP2PPP/R2QK2R w KQ - 2 9",
        before: ["e8", "g8"],
        text: l("Count the attackers at the king's corner before sacrificing — then strike.", "Cuenta los atacantes en la esquina del rey antes de sacrificarte, y luego golpea."),
        moves: ["d3h7", "g8h7", "f3g5", "h7g6", "d1d3", "f7f5", "d3g3"],
        why: l("Bxh7+ drags king out; Ng5+ and Qd3+ add attackers with check, Qg3 keeps him exposed.", "Axh7+ arrastra al rey fuera; Cg5+ y Dd3+ añaden atacantes con jaque, Dg3 lo mantiene expuesto."),
        arrows: [{ uci: "d3h7", tone: "key" }, { uci: "f3g5", tone: "route" }, { uci: "d1d3", tone: "route" }],
        marks: [{ square: "h7", tone: "weak" }, { square: "g6", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "r1bq1r2/pp4p1/2n1N1k1/2bp1p2/5Bn1/2N3Q1/PPP2PPP/R3K2R w KQ - 1 14",
        text: l("King dragged out — attack continues.", "Rey arrastrado fuera: el ataque continúa."),
        marks: [{ square: "h7", tone: "weak" }, { square: "g6", tone: "weak" }],
      },
    ],
  },
  {
    id: "middlegame-practical-opposite-castling",
    category: "strategy",
    title: l("Opposite-side castling races", "Carreras con enroques opuestos"),
    intro: l("When kings castle on opposite wings, pawn storms become cheap and time becomes the currency. The winner is usually not the pawn farthest advanced, but the side that first opens a line to the king.", "Cuando los reyes se enrocan en flancos opuestos, las avalanchas cuestan poco y el tiempo es la moneda. Suele ganar quien primero abre una línea hacia el rey, no quien avanza más un peón."),
    steps: [
      {
        kind: 'concept',
        fen: "2k5/p1pr1pp1/Ppp3r1/4p2p/4P3/3P1qNP/1PPQ1P2/3R1RK1 b - - 1 21",
        text: l("Pawn storms open files, not promotion races.", "Avalanchas abren columnas, no carreras de coronación."),
        arrows: [{ uci: "h5h4", tone: "key" }, { uci: "h4g3", tone: "plan" }, { uci: "f3g3", tone: "plan" }],
        marks: [{ square: "g3", tone: "weak" }, { square: "g1", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "2k5/p1pr1pp1/Ppp3r1/4p2p/4P3/3P1qNP/1PPQ1P2/3R1RK1 b - - 1 21",
        before: ["b4", "d2"],
        text: l("Lever first: open g3 before queen enters.", "Palanca primero: abre g3 antes de entrar la dama."),
        moves: ["h5h4", "g1h2", "h4g3", "f2g3", "f3g3"],
        why: l("h4 first forces fxg3 recapture; only then Qxg3+ is safe. Immediate hxg3 loses queen to fxg3.", "h4 primero fuerza recaptura fxg3; solo entonces Dxg3+ es segura. hxg3 inmediato pierde la dama por fxg3."),
        arrows: [{ uci: "h5h4", tone: "key" }, { uci: "h4g3", tone: "plan" }, { uci: "f3g3", tone: "plan" }],
        marks: [{ square: "g3", tone: "weak" }, { square: "g1", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "2k5/p1pr1pp1/Ppp3r1/4p3/4P3/3P3q/1PP4Q/3R1R1K b - - 1 25",
        text: l("File opened — queen enters safely.", "Columna abierta: la dama entra segura."),
        marks: [{ square: "g3", tone: "weak" }, { square: "g1", tone: "weak" }],
      },
    ],
  },
  {
    id: "middlegame-practical-uncastled-king",
    category: "tactics",
    title: l("The king stuck in the centre", "El rey atrapado en el centro"),
    intro: l("An uncastled king is a temporary target. Open the centre, use checks to gain time, and strike before one quiet move lets the king escape.", "Un rey sin enrocar es un objetivo temporal. Abre el centro, usa jaques para ganar tiempo y golpea antes de que una jugada tranquila permita escapar al rey."),
    steps: [
      {
        kind: 'concept',
        fen: "r3r1k1/ppN2pp1/7p/2p5/3pP1b1/PB1P1q2/1PPQ1P2/R3K1R1 b Q - 2 19",
        text: l("Central king: strike before castling closes window.", "Rey central: golpea antes de que enroque."),
        arrows: [{ uci: "e8e4", tone: "key" }, { uci: "f3e4", tone: "plan" }, { uci: "d4e3", tone: "plan" }],
        marks: [{ square: "e1", tone: "weak" }, { square: "e4", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "r3r1k1/ppN2pp1/7p/2p5/3pP1b1/PB1P1q2/1PPQ1P2/R3K1R1 b Q - 2 19",
        before: ["d5", "c7"],
        text: l("Rook sacrifice: smash shelter, check first.", "Sacrificio de torre: rompe el refugio, jaque primero."),
        moves: ["e8e4", "d3e4", "f3e4", "d2e3", "d4e3"],
        why: l("Rxe4+ smashes shelter; dxe4 Qxe4+ Qe3 dxe3 wins queen. Saving rooks loses both slowly.", "Txe4+ rompe el refugio; dxe4 Dxe4+ De3 dxe3 gana la dama. Salvar torres las pierde ambas despacio."),
        arrows: [{ uci: "e8e4", tone: "key" }, { uci: "f3e4", tone: "plan" }, { uci: "d4e3", tone: "plan" }],
        marks: [{ square: "e1", tone: "weak" }, { square: "e4", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "N5k1/pp3pp1/7p/2p5/6q1/PB2p3/1PP2P2/R3K3 b Q - 0 23",
        text: l("Shelter smashed — queen won by checks.", "Refugio roto: dama ganada con jaques."),
        marks: [{ square: "e1", tone: "weak" }, { square: "e4", tone: "weak" }],
      },
    ],
  },
  {
    id: "middlegame-practical-defence",
    category: "strategy",
    title: l("Defend actively when under attack", "Defiende activamente bajo ataque"),
    intro: l("Passive defence rarely works for long. Challenge the attacking pieces, trade the right attackers, and keep enough activity to create counterplay.", "La defensa pasiva rara vez funciona mucho tiempo. Desafía a las piezas atacantes, cambia a las correctas y conserva actividad suficiente para crear contrajuego."),
    steps: [
      {
        kind: 'concept',
        fen: "r4rk1/ppp2pp1/2np2qp/4p3/2B1P3/1PP1RN1b/P1P2PP1/R2Q2K1 w - - 0 13",
        text: l("Defend by attacking their attacking queen.", "Defiende atacando a su dama atacante."),
        arrows: [{ uci: "f3h4", tone: "key" }, { uci: "e3h3", tone: "plan" }],
        marks: [{ square: "g2", tone: "weak" }, { square: "h3", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "r4rk1/ppp2pp1/2np2qp/4p3/2B1P3/1PP1RN1b/P1P2PP1/R2Q2K1 w - - 0 13",
        before: ["g4", "h3"],
        text: l("Attack queen first, then capture bishop.", "Ataca la dama primero, luego captura el alfil."),
        moves: ["f3h4", "g6g5", "e3h3"],
        why: l("Nh4 attacks queen, forcing her off g6-g2 line; only then Rxh3 safely removes bishop.", "Ch4 ataca la dama y la obliga a salir de la línea g6-g2; solo entonces Txh3 elimina el alfil con seguridad."),
        arrows: [{ uci: "f3h4", tone: "key" }, { uci: "e3h3", tone: "plan" }],
        marks: [{ square: "g2", tone: "weak" }, { square: "h3", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "r4rk1/pp2npp1/2pp3p/4p1q1/2B1P2N/1PP2Q1R/P1P2PP1/R5K1 w - - 0 16",
        text: l("Queen driven off — bishop captured safely.", "Dama expulsada: alfil capturado con seguridad."),
        marks: [{ square: "g2", tone: "weak" }, { square: "h3", tone: "weak" }],
      },
    ],
  },
  {
    id: "middlegame-practical-conversion",
    category: "strategy",
    title: l("Convert an advantage into a win", "Convierte la ventaja en victoria"),
    intro: l("An advantage is not a point on the scoreboard. Convert it into something permanent: material, a winning endgame, a passed pawn, or a direct mate.", "Una ventaja no es un punto en el marcador. Conviértela en algo permanente: material, un final ganador, un peón pasado o un mate directo."),
    steps: [
      {
        kind: 'concept',
        fen: "r3r1k1/p1p2pp1/1p1b3p/8/Pq6/1Q3N2/2P2PPP/1R1R2K1 w - - 5 23",
        text: l("Trade counterplay away, keep your asset.", "Cambia el contrajuego, conserva tu ventaja."),
        arrows: [{ uci: "b3b4", tone: "key" }, { uci: "d6b4", tone: "plan" }, { uci: "b1b4", tone: "plan" }],
        marks: [{ square: "b4", tone: "key" }, { square: "d6", tone: "key" }],
      },
      {
        kind: 'puzzle',
        fen: "r3r1k1/p1p2pp1/1p1b3p/8/Pq6/1Q3N2/2P2PPP/1R1R2K1 w - - 5 23",
        before: ["e4", "b4"],
        text: l("Forced trade wins bishop: convert now.", "Cambio forzado gana alfil: convierte ya."),
        moves: ["b3b4", "d6b4", "b1b4"],
        why: l("Qxb4 forces Bxb4, Rxb4 recaptures: queens off, extra bishop kept. Retreating leaves Black pawn up.", "Dxb4 fuerza Axb4, Txb4 recaptura: damas fuera, alfil de más conservado. Retroceder deja a las negras con peón de más."),
        arrows: [{ uci: "b3b4", tone: "key" }, { uci: "d6b4", tone: "plan" }, { uci: "b1b4", tone: "plan" }],
        marks: [{ square: "b4", tone: "key" }, { square: "d6", tone: "key" }],
      },
      {
        kind: 'concept',
        fen: "3r2k1/p1p2pp1/1p5p/8/PR6/5N2/2P2PPP/6K1 w - - 0 26",
        text: l("Queens off, bishop kept — conversion done.", "Damas fuera, alfil conservado: conversión hecha."),
        marks: [{ square: "b4", tone: "key" }, { square: "d6", tone: "key" }],
      },
    ],
  },
  {
    id: "middlegame-practical-opening-plans",
    category: "strategy",
    title: l("Middlegame plans by opening family", "Planes del mediojuego según la apertura"),
    intro: l("Do not memorize only moves. Learn the pawn structure your opening creates: what it protects, which piece is hard to develop, and which pawn lever changes the position.", "No memorices solo jugadas. Aprende la estructura de peones que crea tu apertura: qué protege, qué pieza cuesta desarrollar y qué palanca de peón cambia la posición."),
    steps: [
      {
        kind: 'concept',
        fen: "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq - 0 5",
        text: l("Structure families: keep base pawn solid.", "Familias de estructura: base sólida primero."),
        arrows: [{ uci: "c2c3", tone: "key" }, { uci: "e3e4", tone: "plan" }],
        marks: [{ square: "d4", tone: "key" }, { square: "c3", tone: "key" }],
      },
      {
        kind: 'puzzle',
        fen: "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq - 0 5",
        before: ["c7", "c5"],
        text: l("Base attacked: reinforce d4 first.", "Base atacada: refuerza d4 primero."),
        moves: ["c2c3"],
        why: l("c3 reinforces d4, pyramid intact, e4 still possible later. dxc5 releases centre to easy development.", "c3 refuerza d4, pirámide intacta, e4 aún posible después. dxc5 libera el centro y facilita el desarrollo negro."),
        arrows: [{ uci: "c2c3", tone: "key" }, { uci: "e3e4", tone: "plan" }],
        marks: [{ square: "d4", tone: "key" }, { square: "c3", tone: "key" }],
      },
      {
        kind: 'concept',
        fen: "r1bqk2r/pp3ppp/2nbpn2/1Bpp4/3P1B2/2P1PN2/PP3PPP/RN1QK2R w KQkq - 3 7",
        text: l("Base reinforced — structure stays solid.", "Base reforzada: la estructura sigue sólida."),
        marks: [{ square: "d4", tone: "key" }, { square: "c3", tone: "key" }],
      },
    ],
  },
  {
    id: "middlegame-practical-amateur-errors",
    category: "tactics",
    title: l("Punish typical amateur errors", "Castiga los errores típicos de aficionado"),
    intro: l("Club games repeat the same mistakes: grabbing pawns with the queen, early queen raids, a back rank without air, and grabbing material while the king is exposed. Learn the standard punishment for each.", "Las partidas de club repiten los mismos errores: comer peones con la dama, salidas tempranas de dama, una última fila sin aire y capturar material con el rey expuesto. Aprende el castigo estándar de cada uno."),
    steps: [
      {
        kind: 'concept',
        fen: "r1bqkbnr/pppp1ppp/8/4N3/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 0 4",
        text: l("Greed allows forcing replies: punish them.", "La avaricia permite respuestas forzadas: castígalas."),
        arrows: [{ uci: "d8g5", tone: "key" }, { uci: "g5e5", tone: "threat" }, { uci: "g5g2", tone: "threat" }],
        marks: [{ square: "e5", tone: "weak" }, { square: "g2", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "r1bqkbnr/pppp1ppp/8/4N3/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 0 4",
        before: ["f3", "e5"],
        text: l("Punish greed: double attack now.", "Castiga la avaricia: doble ataque ya."),
        moves: ["d8g5"],
        why: l("Qg5 attacks knight e5 and pawn g2 together; White cannot save both. Greed funded your attack.", "Dg5 ataca el caballo e5 y el peón g2 a la vez; las blancas no pueden salvar ambos. La avaricia financió tu ataque."),
        arrows: [{ uci: "d8g5", tone: "key" }, { uci: "g5e5", tone: "threat" }, { uci: "g5g2", tone: "threat" }],
        marks: [{ square: "e5", tone: "weak" }, { square: "g2", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "r1b1kbnr/pppp1ppp/8/4q3/2BnP3/2P5/PP1P1PPP/RNBQ1RK1 b kq - 0 6",
        text: l("Double attack landed — greed punished.", "Doble ataque logrado: avaricia castigada."),
        marks: [{ square: "e5", tone: "weak" }, { square: "g2", tone: "weak" }],
      },
    ],
  },
  {
    id: "middlegame-practical-decisions",
    category: "strategy",
    title: l("Practical decisions at the board", "Decisiones prácticas ante el tablero"),
    intro: l("Strong practical players do not calculate everything. They spot the critical moment, compare the threats of both sides, and choose the move that keeps the most pressure with the least risk.", "Los jugadores prácticos fuertes no lo calculan todo. Detectan el momento crítico, comparan las amenazas de ambos bandos y eligen la jugada que mantiene más presión con menos riesgo."),
    steps: [
      {
        kind: 'concept',
        fen: "r5k1/pp3pp1/1q5p/3pr3/2p5/2P1NQ2/PP4PP/R3R1K1 b - - 0 22",
        text: l("Critical position: add attackers, think there.", "Posición crítica: añade atacantes, piensa ahí."),
        arrows: [{ uci: "a8e8", tone: "key" }, { uci: "b6e3", tone: "threat" }, { uci: "e5e3", tone: "threat" }],
        marks: [{ square: "e3", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "r5k1/pp3pp1/1q5p/3pr3/2p5/2P1NQ2/PP4PP/R3R1K1 b - - 0 22",
        before: ["f2", "f3"],
        text: l("Pin them: add third attacker quietly.", "Clávalos: añade tercer atacante en silencio."),
        moves: ["a8e8", "f3f2", "e5e3"],
        why: l("Rae8 adds third attacker on pinned knight e3; White cannot add defenders, Rxe3 wins it.", "Te8 añade tercer atacante sobre el caballo clavado de e3; las blancas no añaden defensores, Txe3 lo gana."),
        arrows: [{ uci: "a8e8", tone: "key" }, { uci: "b6e3", tone: "threat" }, { uci: "e5e3", tone: "threat" }],
        marks: [{ square: "e3", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "6k1/pp3pp1/1q5p/3p4/2p5/2P1r3/PP3QPP/5RK1 b - - 1 25",
        text: l("Third attacker added — pinned piece falls.", "Tercer atacante añadido: la pieza clavada cae."),
        marks: [{ square: "e3", tone: "weak" }],
      },
    ],
  },
]
