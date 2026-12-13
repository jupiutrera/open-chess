import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Sources studied: Silman "How to Reassess Your Chess" (imbalances, minor pieces, pawn structure,
// space, files, development, initiative), Rozman "How to Win at Chess" 1–2 (CCA planning, structures,
// piece use, defending) and GothamChess Guide transcripts (open files, outplaying, defensive play).
// All teaching text is original.

// Format v2 (docs/LESSON-FORMAT.md): Principle (one line) -> Try (one puzzle) -> Land (settled position).
// Removed: every quiz, every surplus concept/puzzle/practice step; substance folded into the lines below.

export const STRATEGY_LESSONS: Lesson[] = [
  {
    id: "strategy-scan",
    category: "strategy",
    title: l("Read the board before moving", "Lee el tablero antes de mover"),
    intro: l("Strong players do not begin with “what do I feel like doing?” They ask what changed, what the opponent threatens, and which imbalances the position hands them.", "Los jugadores fuertes no empiezan preguntándose “¿qué me apetece hacer?”. Preguntan qué cambió, qué amenaza el rival y qué desequilibrios les ofrece la posición."),
    steps: [
      {
        kind: 'concept',
        fen: "r1bqkbnr/ppp2ppp/2np4/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4",
        text: l("Checks first: scan before any plan.", "Jaque primero: revisa antes de planear."),
        arrows: [{ uci: "h5f7", tone: "threat" }, { uci: "c4f7", tone: "key" }],
        marks: [{ square: "f7", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "r1bqkbnr/ppp2ppp/2np4/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4",
        text: l("Checks first: find the mate.", "Jaque primero: encuentra el mate."),
        moves: ["h5f7"],
        why: l("Qxf7 is mate: bishop c4 guards f7 and Black's pieces block every escape.", "Dxf7 es mate: el alfil de c4 protege f7 y las piezas negras bloquean toda salida."),
        arrows: [{ uci: "h5f7", tone: "threat" }, { uci: "c4f7", tone: "key" }],
        marks: [{ square: "f7", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "r1bqkbnr/ppp2Qpp/2np4/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4",
        text: l("Mate found first — scan done.", "Mate encontrado primero: escaneo completo."),
        marks: [{ square: "f7", tone: "weak" }],
      },
    ],
  },
  {
    id: "strategy-minor-pieces",
    category: "strategy",
    title: l("Bishop or knight? Ask the pawns", "¿Alfil o caballo? Pregunta a los peones"),
    intro: l("Three points each is only the starting price. Pawn structure decides whether a bishop becomes a laser or a spectator, and whether a knight becomes a dominating central piece.", "Tres puntos cada una es solo el precio inicial. La estructura de peones decide si un alfil se convierte en un láser o en un espectador, y si un caballo domina desde el centro."),
    steps: [
      {
        kind: 'concept',
        fen: "7k/6pp/5q2/8/8/8/1B3PPP/6K1 w - - 0 1",
        text: l("Pawns blocked? Knight. Pawns open? Bishop.", "¿Peones cerrados? Caballo. ¿Abiertos? Alfil."),
        arrows: [{ uci: "b2f6", tone: "threat" }, { uci: "g7f6", tone: "route" }],
        marks: [{ square: "f6", tone: "key" }],
      },
      {
        kind: 'puzzle',
        fen: "7k/6pp/5q2/8/8/8/1B3PPP/6K1 w - - 0 1",
        text: l("Use the open diagonal: take the queen.", "Diagonal abierta: toma la dama."),
        moves: ["b2f6", "g7f6"],
        why: l("Bxf6 wins queen for bishop; gxf6 cannot save Black. Open diagonals make bishops tactical.", "Axf6 gana dama por alfil; gxf6 no salva a las negras. Las diagonales abiertas vuelven tácticos a los alfiles."),
        arrows: [{ uci: "b2f6", tone: "threat" }, { uci: "g7f6", tone: "route" }],
        marks: [{ square: "f6", tone: "key" }],
      },
      {
        kind: 'concept',
        fen: "8/6kp/5p2/8/8/8/4KPPP/8 b - - 3 3",
        text: l("Queen gone for bishop — open diagonal paid.", "Dama por alfil: la diagonal pagó."),
        marks: [{ square: "f6", tone: "key" }],
      },
    ],
  },
  {
    id: "strategy-outposts-files",
    category: "strategy",
    title: l("Own a square, own a file", "Domina una casilla, domina una columna"),
    intro: l("Some advantages are not material at all: a square no pawn can challenge, or a file only your rook can use. Learn to turn those invisible assets into concrete pressure.", "Algunas ventajas no son materiales: una casilla que ningún peón puede discutir o una columna que solo tu torre puede usar. Aprende a convertir esos activos invisibles en presión concreta."),
    steps: [
      {
        kind: 'concept',
        fen: "2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1",
        text: l("No pawn can chase it: that is an outpost.", "Ningún peón lo echa: eso es un puesto avanzado."),
        arrows: [{ uci: "d5e7", tone: "threat" }, { uci: "e7c8", tone: "threat" }],
        marks: [{ square: "e7", tone: "key" }],
      },
      {
        kind: 'puzzle',
        fen: "2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1",
        text: l("Outpost knight strikes: fork and win.", "Caballo avanzado: horquilla y gana."),
        moves: ["d5e7", "g8f8", "e7c8"],
        why: l("Ne7+ forks king and queen; after Kf8, Nc8 wins the queen. Secure squares enable tactics.", "Ce7+ ataca rey y dama; tras Rf8, Cxc8 gana la dama. Las casillas seguras permiten tácticas."),
        arrows: [{ uci: "d5e7", tone: "threat" }, { uci: "e7c8", tone: "threat" }],
        marks: [{ square: "e7", tone: "key" }],
      },
      {
        kind: 'concept',
        fen: "8/4kppp/3N4/8/8/8/5PPP/6K1 w - - 3 4",
        text: l("Knight harvested from its secure post.", "El caballo cosechó desde su puesto seguro."),
        marks: [{ square: "e7", tone: "key" }],
      },
    ],
  },
  {
    id: "strategy-pawn-structure",
    category: "strategy",
    title: l("Pawn structure: targets and power", "Estructura de peones: objetivos y fuerza"),
    intro: l("Pawns cannot move backwards, so every push rewrites the position. Isolated, backward and doubled pawns can be targets — or powerful central spikes. The concrete position decides.", "Los peones no pueden retroceder, así que cada avance reescribe la posición. Los peones aislados, retrasados y doblados pueden ser objetivos o poderosas púas centrales. La posición concreta decide."),
    steps: [
      {
        kind: 'concept',
        fen: "n5k1/5ppp/8/3p4/8/2N5/5PPP/6K1 w - - 0 1",
        text: l("Isolated pawn, no protectors: collect it.", "Peón aislado sin defensores: cóbralo."),
        arrows: [{ uci: "c3d5", tone: "threat" }],
        marks: [{ square: "d5", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "n5k1/5ppp/8/3p4/8/2N5/5PPP/6K1 w - - 0 1",
        text: l("Collect the undefended isolated pawn.", "Cobra el peón aislado indefenso."),
        moves: ["c3d5"],
        why: l("Nxd5 wins the pawn — no neighbouring pawn recaptures. Isolated pawns need piece babysitters.", "Cxd5 gana el peón: ningún peón vecino recaptura. Los aislados exigen cuidadores de piezas."),
        arrows: [{ uci: "c3d5", tone: "threat" }],
        marks: [{ square: "d5", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "n7/4Nkpp/8/5p2/8/8/5PPP/6K1 w - - 2 3",
        text: l("Pawn collected — structure taxed Black.", "Peón cobrado: la estructura pasó factura."),
        marks: [{ square: "d5", tone: "weak" }],
      },
    ],
  },
  {
    id: "strategy-passed-pawns",
    category: "strategy",
    title: l("Passed pawns become queens", "Los peones pasados se coronan"),
    intro: l("A passed pawn is a small piece of the future. Push it when it is free, support it when it advances, and blockade or attack it when you are the defender.", "Un peón pasado es una pequeña parte del futuro. Empújalo cuando esté libre, apóyalo al avanzar, y bloquéalo o atácalo cuando defiendas."),
    steps: [
      {
        kind: 'concept',
        fen: "6k1/P4ppp/8/8/8/8/8/R5K1 w - - 0 1",
        text: l("No pawn ahead: passed pawn, future queen.", "Sin peón delante: pasado, futura dama."),
        arrows: [{ uci: "a7a8", tone: "plan" }],
        marks: [{ square: "a8", tone: "key" }],
      },
      {
        kind: 'puzzle',
        fen: "6k1/P4ppp/8/8/8/8/8/R5K1 w - - 0 1",
        text: l("Push the passer: promote now.", "Avanza el pasado: corona ya."),
        moves: ["a7a8q"],
        why: l("a8=Q is mate. Advanced passers force defenders to stop them before anything else.", "a8=D es mate. Los pasados avanzados obligan a pararlos antes que cualquier otra cosa."),
        arrows: [{ uci: "a7a8", tone: "plan" }],
        marks: [{ square: "a8", tone: "key" }],
      },
      {
        kind: 'concept',
        fen: "Q5k1/5ppp/8/8/8/8/8/R5K1 b - - 0 1",
        text: l("New queen, mate — passer decided.", "Dama nueva y mate: el pasado decidió."),
        marks: [{ square: "a8", tone: "key" }],
      },
    ],
  },
  {
    id: "strategy-space-development",
    category: "strategy",
    title: l("Space and development are fuel", "Espacio y desarrollo son combustible"),
    intro: l("Space gives your pieces room; development gives them speed. Both are dynamic advantages: powerful now, but capable of evaporating if you do not use them.", "El espacio da espacio de maniobra a tus piezas; el desarrollo les da velocidad. Ambos son ventajas dinámicas: poderosas ahora, pero capaces de evaporarse si no las usas."),
    steps: [
      {
        kind: 'concept',
        fen: "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6",
        text: l("Development lead expires: strike before castling.", "Ventaja de desarrollo caduca: golpea antes del enroque."),
        arrows: [{ uci: "g5f7", tone: "threat" }, { uci: "d1f3", tone: "threat" }, { uci: "c4f7", tone: "key" }],
        marks: [{ square: "f7", tone: "weak" }],
      },
      {
        kind: 'puzzle',
        fen: "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6",
        text: l("Spend the development lead now — strike before the king castles.", "Gasta la ventaja de desarrollo ahora: golpea antes de que el rey enroque."),
        moves: ["g5f7", "e8f7", "d1f3"],
        why: l("Nxf7 drags king out; Qf3+ keeps checking before Black coordinates or castles.", "Cxf7 arrastra al rey; Df3+ sigue dando jaque antes de que las negras se coordinen o enroquen."),
        arrows: [{ uci: "g5f7", tone: "threat" }, { uci: "d1f3", tone: "threat" }, { uci: "c4f7", tone: "key" }],
        marks: [{ square: "f7", tone: "weak" }],
      },
      {
        kind: 'concept',
        fen: "r1bq1b1r/ppp3pp/4k3/3np3/1nB5/2N2Q2/PPPP1PPP/R1B1K2R w KQ - 4 9",
        text: l("King dragged out — lead became pressure.", "Rey arrastrado fuera: la ventaja fue presión."),
        marks: [{ square: "f7", tone: "weak" }],
      },
    ],
  },
  {
    id: "strategy-initiative-defense",
    category: "strategy",
    title: l("The initiative and tough defence", "La iniciativa y la defensa tenaz"),
    intro: l("The initiative means your moves keep asking questions. Defence means answering only what is real, covering critical squares and making the attacker prove every claim.", "La iniciativa significa que tus jugadas siguen haciendo preguntas. Defender significa responder solo a lo real, cubrir las casillas críticas y obligar al atacante a demostrar cada afirmación."),
    steps: [
      {
        kind: 'concept',
        fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
        text: l("Answer their threat, creating your own.", "Responde a su amenaza, creando la tuya."),
        arrows: [{ uci: "g7g6", tone: "key" }, { uci: "g6h5", tone: "threat" }],
        marks: [{ square: "f7", tone: "key" }],
      },
      {
        kind: 'puzzle',
        fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
        text: l("Defend f7, attack queen: one move.", "Defiende f7 y ataca la dama: una jugada."),
        moves: ["g7g6"],
        why: l("g6 blocks Qxf7 and hits queen h5. Active defence solves emergency and asks questions back.", "g6 bloquea Dxf7 y ataca la dama de h5. Defender activamente resuelve la emergencia y devuelve preguntas."),
        arrows: [{ uci: "g7g6", tone: "key" }, { uci: "g6h5", tone: "threat" }],
        marks: [{ square: "f7", tone: "key" }],
      },
      {
        kind: 'concept',
        fen: "r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/5Q2/PPPPNPPP/RNB1K2R b KQkq - 3 5",
        text: l("Threat answered — queen must move.", "Amenaza respondida: la dama debe moverse."),
        marks: [{ square: "f7", tone: "key" }],
      },
    ],
  },
]
