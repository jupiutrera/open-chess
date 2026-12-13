import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Sources: GothamChess trap compilations (10-traps video, Wayward Queen, Caro Nd6 mate, English
// miniature), Smirnov top-10 traps, Eric Rosen gambit theory (Prisoner, ICBM/Tennyson, Orthoschnapp),
// Fischer "Bobby Fischer Teaches Chess" (back rank), Polgar tactics. All teaching text original.

export const TRAPS_CLASSICS: Lesson[] = [
  {
    id: "traps-classics-classic-a",
    category: 'traps',
    title: l("Scholar’s Mate", "Mate del colegial"),
    intro: l("Five cheap mates. Spot the warning sign, then spring the blow.", "Cinco mates baratos. Detecta la señal de alarma y asesta el golpe."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", before: ["g8", "f6"], text: l("Queen and bishop both aim at f7 — only the king guards it.", "Dama y alfil apuntan a f7: solo lo guarda el rey."), arrows: [{uci: "c4f7", tone: "threat"}, {uci: "h5f7", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", text: l("Black chased your queen and forgot the point. Finish it.", "Las negras cazaron tu dama y olvidaron lo importante. Acaba."), moves: ["h5f7"], why: l("Qxf7 is mate: the bishop guards the queen, and the king has no square and no capture. One slack move …Nf6?? ended the game on move four.", "Dxf7 es mate: el alfil protege a la dama y el rey no tiene casilla ni captura. Un …Cf6?? descuidado acabó la partida en la jugada cuatro."), arrows: [{uci: "h5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4", text: l("Qxf7 is mate — the bishop guards the queen.", "Qxf7 es mate: el alfil protege a la dama."), arrows: [{uci: "h5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-a-2",
    category: 'traps',
    title: l("Fool’s Mate", "Mate del necio"),
    intro: l("Five cheap mates. Spot the warning sign, then spring the blow.", "Cinco mates baratos. Detecta la señal de alarma y asesta el golpe."),
    steps: [
      { kind: 'concept', fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2", before: ["g2", "g4"], text: l("f3 and g4 bare the e1–h4 diagonal — …Qh4 mates.", "f3 y g4 desnudan la diagonal e1–h4: …Qh4 es mate."), arrows: [{uci: "h4e1", tone: "threat"}, {uci: "d8h4", tone: "key"}], marks: [{square: "e1", tone: "weak"}, {square: "h4", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2", text: l("Punish the worst opening in chess.", "Castiga la peor apertura del ajedrez."), moves: ["d8h4"], why: l("…Qh4 is checkmate on move two: nothing covers h4, nothing can block on g3 or capture the queen. Never touch f3 and g4 together.", "…Dh4 es jaque mate en la jugada dos: nada cubre h4, nada puede bloquear en g3 ni capturar la dama. Nunca juntes f3 y g4."), arrows: [{uci: "d8h4", tone: "key"}], marks: [{square: "h4", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3", text: l("…Qh4# — mate on move two. Nothing covers h4.", "…Qh4#: mate en la segunda jugada. Nada cubre h4."), arrows: [{uci: "d8h4", tone: "key"}], marks: [{square: "h4", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-a-3",
    category: 'traps',
    title: l("The Wayward Queen", "La dama aventurera"),
    intro: l("Five cheap mates. Spot the warning sign, then spring the blow.", "Cinco mates baratos. Detecta la señal de alarma y asesta el golpe."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/1Q6/PPPP1PPP/RNB1K1NR b KQkq - 3 5", before: ["f3", "b3"], text: l("Every extra queen move loses time — land the knight where it hits the queen and a weak pawn at once.", "Cada movimiento extra de dama pierde tiempo: planta el caballo donde golpee a la dama y a un peón débil a la vez."), arrows: [{uci: "d4c2", tone: "threat"}, {uci: "c6d4", tone: "key"}], marks: [{square: "c2", tone: "weak"}, {square: "b3", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/1Q6/PPPP1PPP/RNB1K1NR b KQkq - 3 5", text: l("Punish the queen’s final grab for activity.", "Castiga la última búsqueda de actividad de la dama."), moves: ["c6d4"], why: l("Nd4 attacks the queen and c2 at once. White loses more time — often the pawn as well — while Black’s lead in development becomes decisive.", "Cd4 ataca a la dama y a c2 a la vez. Las blancas pierden más tiempo, a menudo también el peón, y la ventaja de desarrollo negra se vuelve decisiva."), arrows: [{uci: "c6d4", tone: "key"}], marks: [{square: "c2", tone: "key"}, {square: "b3", tone: "key"}] },
      { kind: 'concept', fen: "r1bq1b1r/ppppkB1p/5np1/4p3/3nP3/1Q6/PPPP1PPP/RNB1K1NR w KQ - 1 7", text: l("The queen must move again — Black develops with tempo.", "La dama debe moverse otra vez: las negras se desarrollan con tempo."), arrows: [{uci: "c6d4", tone: "key"}], marks: [{square: "c2", tone: "key"}, {square: "b3", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-a-4",
    category: 'traps',
    title: l("The Parham", "El Parham"),
    intro: l("Five cheap mates. Spot the warning sign, then spring the blow.", "Cinco mates baratos. Detecta la señal de alarma y asesta el golpe."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", before: ["g8", "f6"], text: l("Queen and bishop meet at f7 — …Nf6 guards nothing.", "Dama y alfil se encuentran en f7: …Cf6 no guarda nada."), arrows: [{uci: "c4f7", tone: "threat"}, {uci: "h5f7", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", text: l("The Parham queen waited for exactly this. Deliver the mate.", "La dama del Parham esperaba justo esto. Da el mate."), moves: ["h5f7"], why: l("Qxf7#: the bishop on c4 guards the queen and covers g8, and the white queen also covers e8 and g7 — the black king has nowhere to go.", "Dxf7#: el alfil de c4 protege a la dama y cubre g8, y la dama blanca también cubre e8 y g7: el rey negro no tiene adónde ir."), arrows: [{uci: "h5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4", text: l("Qxf7# — the bishop guards her; the king is boxed in.", "Qxf7#: el alfil la protege; el rey está encerrado."), arrows: [{uci: "h5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-a-5",
    category: 'traps',
    title: l("Damiano’s Defence", "La defensa Damiano"),
    intro: l("Five cheap mates. Spot the warning sign, then spring the blow.", "Cinco mates baratos. Detecta la señal de alarma y asesta el golpe."),
    steps: [
      { kind: 'concept', fen: "rnb1kbnr/ppppq2p/6p1/4Q3/4P3/8/PPPP1PPP/RNB1KB1R w KQkq - 1 6", before: ["d8", "e7"], text: l("Opening the diagonal first turns the corner rook into a free capture.", "Abrir primero la diagonal convierte la torre de esquina en una captura gratis."), arrows: [{uci: "h5e8", tone: "threat"}, {uci: "e5h8", tone: "key"}], marks: [{square: "h8", tone: "weak"}, {square: "f6", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1kbnr/ppppq2p/6p1/4Q3/4P3/8/PPPP1PPP/RNB1KB1R w KQkq - 1 6", text: l("Black defended everything. Collect the rook.", "Las negras lo defendieron todo. Cobra la torre."), moves: ["e5h8"], why: l("Qxh8: the h8 rook never had a defender. White is a clean exchange up and Black's king is still drafty — …f6 was simply a losing move.", "Dxh8: la torre de h8 nunca tuvo defensor. Las blancas ganan una torre limpia y el rey negro sigue con corrientes: …f6 era simplemente perdedora."), arrows: [{uci: "h5h8", tone: "key"}], marks: [{square: "h8", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kbQ1/ppp1q2p/6p1/3p4/4P3/8/PPPP1PPP/RNB1KB1R b KQq - 0 7", text: l("Qxh8 — a clean exchange up, rook taken free.", "Qxh8: una calidad limpia arriba, torre gratis."), arrows: [{uci: "e5h8", tone: "key"}], marks: [{square: "h8", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-b",
    category: 'traps',
    title: l("Dark-Square Mate", "Mate en casillas oscuras"),
    intro: l("Five hidden mates. Spot the sign, then spring it.", "Cinco mates ocultos. Detecta la señal y activa la trampa."),
    steps: [
      { kind: 'concept', fen: "rnbq1rk1/ppp1pp1p/3p1npb/8/3PP3/2N5/PPPQ1PPP/R3KBNR w KQ - 0 7", before: ["e3", "h6"], text: l("Trade the fianchetto bishop and the dark squares collapse — the bishop was their only guard.", "Cambia al alfil fianchetto y los cuadros oscuros se derrumban: el alfil era su único guardián."), arrows: [{uci: "d2h6", tone: "threat"}, {uci: "h6g7", tone: "threat"}, {uci: "e3h6", tone: "key"}], marks: [{square: "g7", tone: "weak"}, {square: "h6", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbq1rk1/ppp1pp1p/3p1npb/8/3PP3/2N5/PPPQ1PPP/R3KBNR w KQ - 0 7", text: l("Black took the bishop. Punish the dark squares.", "Las negras tomaron el alfil. Castiga las casillas negras."), moves: ["d2h6"], why: l("Qxh6! wins the bishop and keeps the attack. The dark squares are already fatally weak — the fianchetto bishop was the only guard.", "¡Dxh6! amenaza Dg7#. Las negras deben pararlo con …Cg4 o …e5, pero las casillas negras ya son fatalmente débiles: el alfil del fianchetto era el único guardián."), arrows: [{uci: "h6g7", tone: "key"}], marks: [{square: "g7", tone: "key"}, {square: "h6", tone: "key"}] },
      { kind: 'concept', fen: "rnbq1rk1/ppp2p1p/3p1npQ/4p3/3PP3/2N2N2/PPP2PPP/R3KB1R b KQ - 1 8", text: l("Qxh6 wins the bishop — the dark squares stay fatally weak.", "Qxh6 gana el alfil: las casillas oscuras quedan fatales."), arrows: [{uci: "d2h6", tone: "key"}], marks: [{square: "g7", tone: "key"}, {square: "h6", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-b-2",
    category: 'traps',
    title: l("Back-Rank Mate", "Mate en la última fila"),
    intro: l("Five hidden mates. Spot the sign, then spring it.", "Cinco mates ocultos. Detecta la señal y activa la trampa."),
    steps: [
      { kind: 'concept', fen: "5rk1/5ppp/8/3Q4/8/8/5PPP/3R2K1 w - - 0 1", before: ["f8", "d8"], text: l("No luft, and one rook alone guards the back rank — deflect that rook and mate follows.", "Sin luft, una sola torre guarda la última fila: desvía esa torre y el mate sigue."), arrows: [{uci: "d1d8", tone: "key"}], marks: [{square: "g8", tone: "weak"}, {square: "f7", tone: "key"}, {square: "g7", tone: "key"}, {square: "h7", tone: "key"}] },
      { kind: 'puzzle', fen: "5rk1/5ppp/8/3Q4/8/8/5PPP/3R2K1 w - - 0 1", text: l("Deliver the back-rank mate.", "Da el mate de última fila."), moves: ["d5d8", "f8d8", "d1d8"], why: l("Qd8+! forces the rook to leave f8. After Rxd8, Rxd8# is mate: the king has no flight square and the rook controls the whole back rank.", "¡Dd8+! obliga a la torre a dejar f8. Tras Txd8, Txd8# es mate: el rey no tiene fuga y la torre controla toda la última fila."), arrows: [{uci: "d5d8", tone: "key"}, {uci: "d1d8", tone: "key"}], marks: [{square: "g8", tone: "key"}] },
      { kind: 'concept', fen: "3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 2", text: l("Rxd8# — mate on the back rank. The king is walled in.", "Rxd8#: mate en la última fila. El rey está amurallado."), arrows: [{uci: "d1d8", tone: "key"}], marks: [{square: "g8", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-b-3",
    category: 'traps',
    title: l("Legal’s Mate", "Mate de Legal"),
    intro: l("Five hidden mates. Spot the sign, then spring it.", "Cinco mates ocultos. Detecta la señal y activa la trampa."),
    steps: [
      { kind: 'concept', fen: "rn1qkbnr/ppp2pp1/3p3p/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5", before: ["h7", "h6"], text: l("Ignore the pin — offer the queen and mate through the weak square if it is taken.", "Ignora la clavada: ofrece la dama y, si la toman, da mate por la casilla débil."), arrows: [{uci: "f3e5", tone: "key"}, {uci: "c4f7", tone: "threat"}, {uci: "c3d5", tone: "threat"}], marks: [{square: "f7", tone: "weak"}, {square: "d5", tone: "key"}] },
      { kind: 'puzzle', fen: "rn1qkbnr/ppp2pp1/3p3p/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5", text: l("Break the pin — mate if Black grabs.", "Rompe la clavada: mate si las negras aceptan."), moves: ["f3e5", "g4d1", "c4f7", "e8e7", "c3d5"], why: l("Nxe5! offers the queen. If Black accepts, Bxf7+ Ke7 Nd5# is mate; declining still leaves White with the better position.", "¡Cxe5! ofrece la dama. Si las negras aceptan, Axf7+ Re7 Cd5# es mate; rechazarla también deja a las blancas mejor."), arrows: [{uci: "f3e5", tone: "key"}, {uci: "c4f7", tone: "key"}, {uci: "c3d5", tone: "key"}], marks: [{square: "e8", tone: "key"}, {square: "d5", tone: "key"}] },
      { kind: 'concept', fen: "rn1q1bnr/ppp1kBp1/3p3p/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7", text: l("Nd5# — mate. The queen sacrifice dragged the king out.", "Cd5#: mate. El sacrificio de dama arrastró al rey."), arrows: [{uci: "c3d5", tone: "key"}], marks: [{square: "e8", tone: "key"}, {square: "d5", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-b-4",
    category: 'traps',
    title: l("The Poisoned b2", "El b2 envenenado"),
    intro: l("Five hidden mates. Spot the sign, then spring it.", "Cinco mates ocultos. Detecta la señal y activa la trampa."),
    steps: [
      { kind: 'concept', fen: "r1b1kbnr/pppp1ppp/2n5/4P3/8/5N2/PqPBPPPP/RN1QKB1R w KQkq - 0 6", before: ["b4", "b2"], text: l("Cage the queen where she grabbed — cover her exits and hunt her with the rook next.", "Encierra a la dama donde robó: cubre sus salidas y cazala con la torre después."), arrows: [{uci: "b1c3", tone: "key"}, {uci: "a1b1", tone: "threat"}], marks: [{square: "b2", tone: "weak"}, {square: "c3", tone: "key"}] },
      { kind: 'puzzle', fen: "r1b1kbnr/pppp1ppp/2n5/4P3/8/5N2/PqPBPPPP/RN1QKB1R w KQkq - 0 6", text: l("Spring the cage. Which move traps the black queen?", "Cierra la jaula. ¿Qué jugada atrapa a la dama negra?"), moves: ["b1c3"], why: l("Nc3! is the cage: it covers d5 and b5, prepares Rb1, and the queen has no safe square. The b2 pawn was never free.", "¡Cc3! es la jaula: cubre d5 y b5, prepara Tb1 y la dama no tiene casilla segura. El peón de b2 nunca fue gratis."), arrows: [{uci: "b2b1", tone: "key"}, {uci: "c3b5", tone: "key"}], marks: [{square: "b2", tone: "key"}, {square: "d5", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k1nr/pppp1ppp/2n5/4P3/1b6/2N2N2/PqPBPPPP/1R1QKB1R b Kkq - 3 7", text: l("The b2 queen is caged — every exit loses material.", "La dama de b2 está encerrada: toda salida pierde material."), arrows: [{uci: "b1c3", tone: "key"}], marks: [{square: "b2", tone: "key"}, {square: "d5", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-classic-b-5",
    category: 'traps',
    title: l("Smothered Mate", "Mate ahogado"),
    intro: l("Five hidden mates. Spot the sign, then spring it.", "Cinco mates ocultos. Detecta la señal y activa la trampa."),
    steps: [
      { kind: 'concept', fen: "rn1q1bnr/ppp1kBp1/3p3p/4N3/4P3/2N5/PPPP1PPP/R1BbK2R w KQ - 1 7", before: ["e8", "e7"], text: l("After Bxf7+ Ke7, Nd5 mates — Black’s own pieces block the king.", "Tras Bxf7+ Re7, Cd5 es mate: las piezas negras bloquean a su rey."), arrows: [{uci: "c3d5", tone: "key"}, {uci: "f7e8", tone: "threat"}, {uci: "e5d7", tone: "threat"}], marks: [{square: "e7", tone: "weak"}, {square: "d5", tone: "key"}] },
      { kind: 'puzzle', fen: "rn1q1bnr/ppp1kBp1/3p3p/4N3/4P3/2N5/PPPP1PPP/R1BbK2R w KQ - 1 7", text: l("Deliver the smothered mate.", "Da el mate ahogado."), moves: ["c3d5"], why: l("Nd5#: the knight attacks the king, and every flight square is blocked by Black's own pieces. The queen sacrifice was the key that unlocked the cage.", "Cd5#: el caballo ataca al rey y toda fuga está bloqueada por las piezas negras. El sacrificio de dama fue la llave de la jaula."), arrows: [{uci: "c3d5", tone: "key"}], marks: [{square: "e8", tone: "key"}, {square: "d5", tone: "key"}] },
      { kind: 'concept', fen: "rn1q1bnr/ppp1kBp1/3p3p/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7", text: l("Nd5# — smothered. Every flight square is blocked by Black.", "Cd5#: mate ahogado. Las casillas negras bloquean al rey."), arrows: [{uci: "c3d5", tone: "key"}], marks: [{square: "e8", tone: "key"}, {square: "d5", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-flank",
    category: 'traps',
    title: l("From’s Gambit", "El Gambito From"),
    intro: l("Flank openings hide cheap tactical bites behind quiet moves.", "Las aperturas de flanco esconden mordidas tácticas tras jugadas tranquilas."),
    steps: [
      { kind: 'concept', fen: "rnbqk1nr/ppp2ppp/3b4/8/8/2N5/PPPPP1PP/R1BQKBNR b KQkq - 1 4", before: ["b1", "c3"], text: l("The early pawn thrust bares the king's diagonal — checks along it end in mate.", "El avance temprano de peón abre la diagonal del rey: los jaques por ella terminan en mate."), arrows: [{uci: "h4e1", tone: "threat"}, {uci: "d8h4", tone: "key"}, {uci: "d6g3", tone: "key"}, {uci: "h4g3", tone: "key"}], marks: [{square: "h4", tone: "weak"}, {square: "g3", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqk1nr/ppp2ppp/3b4/8/8/2N5/PPPPP1PP/R1BQKBNR b KQkq - 1 4", text: l("White developed the wrong knight. Punish the open diagonal.", "Las blancas desarrollaron el caballo equivocado. Castiga la diagonal abierta."), moves: ["d8h4", "g2g3", "d6g3", "h2g3", "h4g3"], why: l("Qh4+ forces g3, Bxg3+ rips the shield open, and Qxg3 is mate. From’s Gambit is a direct attack on the move f4 itself.", "Qh4+ fuerza g3, Bxg3+ rompe el escudo y Qxg3 es mate. El Gambito From es un ataque directo a la propia jugada f4."), arrows: [{uci: "d8h4", tone: "key"}, {uci: "d6g3", tone: "key"}, {uci: "h4g3", tone: "key"}], marks: [{square: "h4", tone: "key"}, {square: "g3", tone: "key"}] },
      { kind: 'concept', fen: "rnb1k1nr/ppp2ppp/8/8/8/2N3q1/PPPPP3/R1BQKBNR w KQkq - 0 7", text: l("Qxg3# — mate. The f-pawn opened the king’s diagonal.", "Qxg3#: mate. El peón f abrió la diagonal del rey."), arrows: [{uci: "h4g3", tone: "key"}], marks: [{square: "h4", tone: "key"}, {square: "g3", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-flank-2",
    category: 'traps',
    title: l("The Grob", "El Grob"),
    intro: l("Flank openings hide cheap tactical bites behind quiet moves.", "Las aperturas de flanco esconden mordidas tácticas tras jugadas tranquilas."),
    steps: [
      { kind: 'concept', fen: "rn1qkbnr/ppp1pppp/8/8/2p3b1/8/PP1PPPBP/RNBQK1NR w KQkq - 0 4", before: ["d5", "c4"], text: l("Trades that empty the long diagonal leave the corner rook forfeit — take it while the guard sleeps.", "Los cambios que vacían la diagonal larga dejan la torre de esquina abandonada: tómala mientras el guardián duerme."), arrows: [{uci: "b7a8", tone: "threat"}, {uci: "g2b7", tone: "key"}], marks: [{square: "b7", tone: "weak"}, {square: "a8", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qkbnr/ppp1pppp/8/8/2p3b1/8/PP1PPPBP/RNBQK1NR w KQkq - 0 4", text: l("Black emptied the long diagonal. Rob the queenside.", "Las negras vaciaron la gran diagonal. Saquea el flanco de dama."), moves: ["g2b7"], why: l("Bxb7 attacks the a8 rook through a board Black forgot to protect. The free g-pawn has cost Black the whole queenside.", "Bxb7 ataca la torre de a8 a través de un tablero que las negras olvidaron proteger. El peón g gratuito les ha costado a las negras todo el flanco de dama."), arrows: [{uci: "g2b7", tone: "key"}], marks: [{square: "b7", tone: "key"}, {square: "a8", tone: "key"}] },
      { kind: 'concept', fen: "B2qkbnr/p1pnpppp/8/8/2p3b1/8/PP1PPP1P/RNBQK1NR b KQk - 0 5", text: l("Bxb7 — the a8 rook is attacked through the empty diagonal.", "Axb7: la torre de a8 es atacada por la diagonal vacía."), arrows: [{uci: "g2b7", tone: "key"}], marks: [{square: "b7", tone: "key"}, {square: "a8", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-flank-3",
    category: 'traps',
    title: l("The e5 Pin", "La clavada en e5"),
    intro: l("Flank openings hide cheap tactical bites behind quiet moves.", "Las aperturas de flanco esconden mordidas tácticas tras jugadas tranquilas."),
    steps: [
      { kind: 'concept', fen: "r1bqk2r/pppp1ppp/8/3PN3/1b1n4/6P1/PP1PPP1P/R1BQKB1R b KQkq - 0 7", before: ["f3", "e5"], text: l("Pin the greedy knight against its king along the file — it cannot move legally.", "Clava al caballo codicioso contra su rey en la columna: no puede moverse legalmente."), arrows: [{uci: "e7e1", tone: "threat"}, {uci: "d8e7", tone: "key"}], marks: [{square: "e5", tone: "weak"}, {square: "d4", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqk2r/pppp1ppp/8/3PN3/1b1n4/6P1/PP1PPP1P/R1BQKB1R b KQkq - 0 7", text: l("White grabbed e5. Pin the greedy knight.", "Las blancas capturaron en e5. Clava el caballo codicioso."), moves: ["d8e7"], why: l("Qe7 pins the knight to the king along the e-file. The knight cannot move legally, and Black wins it back with a crushing position.", "Qe7 clava el caballo contra el rey a lo largo de la columna e. El caballo no puede moverse legalmente, y las negras lo recuperan con una posición aplastante."), arrows: [{uci: "d8e7", tone: "key"}], marks: [{square: "e5", tone: "key"}, {square: "d4", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k2r/ppp1qppp/3p4/3PN3/1b1n1P2/6P1/PP1PP2P/R1BQKB1R w KQkq - 0 9", text: l("The knight cannot move — pinned to the king, it falls.", "El caballo no puede moverse: clavado al rey, cae."), arrows: [{uci: "d8e7", tone: "key"}], marks: [{square: "e5", tone: "key"}, {square: "d4", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-flank-4",
    category: 'traps',
    title: l("Long-Diagonal Pin", "Clavada en la diagonal larga"),
    intro: l("Flank openings hide cheap tactical bites behind quiet moves.", "Las aperturas de flanco esconden mordidas tácticas tras jugadas tranquilas."),
    steps: [
      { kind: 'concept', fen: "rn1qk2r/pbp1bppp/1p2p3/8/4n3/5NP1/PPPN1PBP/R1BQ1RK1 w kq - 0 9", before: ["f6", "e4"], text: l("Vacate the diagonal with tempo — the knight on the long diagonal cannot move without dropping the piece behind it.", "Despeja la diagonal con tempo: el caballo de la diagonal larga no puede moverse sin perder la pieza de detrás."), arrows: [{uci: "g2b7", tone: "threat"}, {uci: "f3e5", tone: "key"}], marks: [{square: "e4", tone: "weak"}, {square: "b7", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qk2r/pbp1bppp/1p2p3/8/4n3/5NP1/PPPN1PBP/R1BQ1RK1 w kq - 0 9", text: l("Black swallowed the e4 pawn. Exploit the long-diagonal pin.", "Las negras aceptaron el peón e4. Explota la clavada de la gran diagonal."), moves: ["f3e5"], why: l("Ne5 vacates the diagonal with tempo. The knight on e4 cannot move without dropping the bishop on b7, so Black loses material.", "Ne5 despeja la diagonal con tempo. El caballo de e4 no puede moverse sin entregar el alfil de b7, así que las negras pierden material."), arrows: [{uci: "f3e5", tone: "key"}], marks: [{square: "e4", tone: "key"}, {square: "b7", tone: "key"}] },
      { kind: 'concept', fen: "rn1qk2r/pbp1bppp/1p2p3/4N3/8/6P1/PPPN1RBP/R1BQ2K1 b kq - 0 10", text: l("The e4 knight is pinned — Black loses material on b7.", "El caballo de e4 está clavado: las negras pierden material en b7."), arrows: [{uci: "f3e5", tone: "key"}], marks: [{square: "e4", tone: "key"}, {square: "b7", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-flank-5",
    category: 'traps',
    title: l("Larsen’s Mate", "Mate de Larsen"),
    intro: l("Flank openings hide cheap tactical bites behind quiet moves.", "Las aperturas de flanco esconden mordidas tácticas tras jugadas tranquilas."),
    steps: [
      { kind: 'concept', fen: "r1bq1rk1/ppp2ppp/2n5/2bn1N2/4p3/1P2P3/PB1P1PPP/RN1QKB1R w KQ - 0 9", before: ["f6", "d5"], text: l("The queen plus the outpost knight aim at the weak corner — a forced pawn move opens the mating square.", "La dama más el caballo avanzado apuntan a la esquina débil: un peón forzado abre la casilla de mate."), arrows: [{uci: "f5g7", tone: "threat"}, {uci: "d1g4", tone: "key"}, {uci: "f5h6", tone: "key"}], marks: [{square: "g7", tone: "weak"}, {square: "h6", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bq1rk1/ppp2ppp/2n5/2bn1N2/4p3/1P2P3/PB1P1PPP/RN1QKB1R w KQ - 0 9", text: l("Black recaptured on d5. Launch the Larsen mate.", "Las negras recapturaron en d5. Lanza el mate de Larsen."), moves: ["d1g4", "g7g6", "f5h6"], why: l("Qg4 hits g7, and after the forced g6 the knight lands on h6 with mate. The innocent recapture removed the last useful defender.", "Qg4 golpea g7 y, tras el forzado g6, el caballo aterriza en h6 dando mate. La inocente recaptura retiró al último defensor útil."), arrows: [{uci: "d1g4", tone: "key"}, {uci: "f5h6", tone: "key"}], marks: [{square: "g7", tone: "key"}, {square: "h6", tone: "key"}] },
      { kind: 'concept', fen: "r1bq1rk1/ppp2p1p/2n3pN/2bn4/4p1Q1/1P2P3/PB1P1PPP/RN2KB1R b KQ - 1 10", text: l("Nh6# — mate. The recapture on d5 removed the defender.", "Ch6#: mate. La recaptura en d5 quitó al defensor."), arrows: [{uci: "f5h6", tone: "key"}], marks: [{square: "g7", tone: "key"}, {square: "h6", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-a",
    category: 'traps',
    title: l("Orthoschnapp", "Orthoschnapp"),
    intro: l("Five video gambits punish very human moves.", "Cinco gambitos de video castigan jugadas muy humanas."),
    steps: [
      { kind: 'concept', fen: "r1bqkbnr/ppp2ppp/2n5/8/2B1p3/1Q6/PP1P1PPP/RNB1K1NR w KQkq - 2 6", before: ["b8", "c6"], text: l("The queen backs the bishop's diagonal — the weak square cannot be taken by the king.", "La dama apoya la diagonal del alfil: el rey no puede tomar en la casilla débil."), arrows: [{uci: "b3f7", tone: "threat"}, {uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqkbnr/ppp2ppp/2n5/8/2B1p3/1Q6/PP1P1PPP/RNB1K1NR w KQkq - 2 6", text: l("Black developed carelessly — strike the king's weak square, backed by your queen.", "Negras se desarrolló con descuido: golpea la casilla débil del rey, apoyado por tu dama."), moves: ["c4f7"], why: l("Bxf7+ is protected by the queen on b3, so the king cannot take it. Black’s king is driven into the open while White wins back material with attack.", "Bxf7+ está protegido por la dama de b3, así que el rey no puede capturarlo. El rey negro es arrastrado al descubierto mientras las blancas recuperan material con ataque."), arrows: [{uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "r1bq1bBr/ppp1k1pp/2n5/8/4p3/1Q6/PP1P1PPP/RNB1K1NR b KQ - 0 7", text: l("Bxf7+ — the king cannot take; he is dragged into the open.", "Axf7+: el rey no puede tomar; es arrastrado a campo abierto."), arrows: [{uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-a-2",
    category: 'traps',
    title: l("The Prisoner", "El prisionero"),
    intro: l("Five video gambits punish very human moves.", "Cinco gambitos de video castigan jugadas muy humanas."),
    steps: [
      { kind: 'concept', fen: "rnb1kbnr/pp2pppp/8/2p1N3/4p3/1P6/PqPP1PPP/RN1QKB1R w KQkq - 0 6", before: ["d4", "b2"], text: l("Seal the queen's exits where she grabbed — the rook hunt comes next.", "Cierra las salidas de la dama donde robó: la caza con torre viene después."), arrows: [{uci: "a1b1", tone: "threat"}, {uci: "b1c3", tone: "key"}], marks: [{square: "b2", tone: "weak"}, {square: "c3", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1kbnr/pp2pppp/8/2p1N3/4p3/1P6/PqPP1PPP/RN1QKB1R w KQkq - 0 6", text: l("Black ate the b2 pawn. Lock the prison door.", "Las negras se comieron el peón de b2. Cierra la puerta de la prisión."), moves: ["b1c3"], why: l("Nc3 attacks nothing yet controls everything: b5, d5 and the queen’s exits. Rb1 comes next, and the black queen is starved of squares.", "Nc3 no ataca nada, pero lo controla todo: b5, d5 y las salidas de la dama. Rb1 viene después, y la dama negra se queda sin casillas."), arrows: [{uci: "b1c3", tone: "key"}], marks: [{square: "b2", tone: "key"}, {square: "c3", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kb1r/pp2pppp/5n2/1Bp1N3/4p3/1PN5/PqPP1PPP/R2QK2R b KQkq - 3 7", text: l("The queen is starved of squares — Rb1 wins her.", "La dama se queda sin casillas: Tb1 la gana."), arrows: [{uci: "b1c3", tone: "key"}], marks: [{square: "b2", tone: "key"}, {square: "c3", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-a-3",
    category: 'traps',
    title: l("The ICBM", "El ICBM"),
    intro: l("Five video gambits punish very human moves.", "Cinco gambitos de video castigan jugadas muy humanas."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/ppp1ppp1/5n1p/6N1/8/3B4/PPP2PPP/RNBQK2R w KQkq - 0 6", before: ["h7", "h6"], text: l("Both minor pieces are bait to drag the king out — the queen behind him falls next.", "Ambas piezas menores son cebo para arrastrar al rey fuera: la dama detrás de él cae después."), arrows: [{uci: "h6g5", tone: "threat"}, {uci: "g5f7", tone: "key"}, {uci: "d3g6", tone: "key"}, {uci: "d1d8", tone: "key"}], marks: [{square: "f7", tone: "weak"}, {square: "g6", tone: "weak"}, {square: "d8", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/ppp1ppp1/5n1p/6N1/8/3B4/PPP2PPP/RNBQK2R w KQkq - 0 6", text: l("Black kicked the knight. Fire the missile.", "Las negras expulsaron al caballo. Dispara el misil."), moves: ["g5f7", "e8f7", "d3g6", "f7g6", "d1d8"], why: l("The knight and bishop are bait for the king. After both captures, Qxd8 wins Black’s queen and leaves White completely winning.", "El caballo y el alfil son carnada para el rey. Después de ambas capturas, Qxd8 gana la dama negra y deja a las blancas con una posición completamente ganadora."), arrows: [{uci: "g5f7", tone: "key"}, {uci: "d3g6", tone: "key"}, {uci: "d1d8", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "g6", tone: "key"}, {square: "d8", tone: "key"}] },
      { kind: 'concept', fen: "r1b2b1r/ppp1p1p1/2n2nkp/8/8/8/PPP2PPP/RNBQK2R b KQ - 2 9", text: l("Qxd8 — Black’s queen falls down the open d-file.", "Qxd8: la dama negra cae por la columna d abierta."), arrows: [{uci: "d1d8", tone: "key"}], marks: [{square: "f7", tone: "key"}, {square: "g6", tone: "key"}, {square: "d8", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-a-4",
    category: 'traps',
    title: l("The Vampire", "El vampiro"),
    intro: l("Five video gambits punish very human moves.", "Cinco gambitos de video castigan jugadas muy humanas."),
    steps: [
      { kind: 'concept', fen: "rnb1kbnr/pppp1ppp/8/8/2P2p1q/5N2/PP1PP1PP/RNBQKB1R w KQkq - 2 4", before: ["d8", "h4"], text: l("A check is not magic when the checking piece can simply be captured.", "Un jaque no es magia cuando la pieza que lo da puede capturarse sin más."), arrows: [{uci: "h4e1", tone: "threat"}, {uci: "f3h4", tone: "key"}], marks: [{square: "h4", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1kbnr/pppp1ppp/8/8/2P2p1q/5N2/PP1PP1PP/RNBQKB1R w KQkq - 2 4", text: l("Black checked into a guarded square. Collect the queen.", "Las negras dieron jaque en una casilla defendida. Captura la dama."), moves: ["f3h4"], why: l("Nxh4 simply removes the queen. A check is not magic when the checking piece can be captured.", "Nxh4 simplemente elimina la dama. Un jaque no es magia cuando la pieza que da jaque puede ser capturada."), arrows: [{uci: "f3h4", tone: "key"}], marks: [{square: "h4", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kb1r/pppp1ppp/5n2/8/2P2p2/5N2/PP1PP1PP/RNBQKB1R b KQkq - 2 5", text: l("Nxh4 — the queen is simply captured. Checks need attackers.", "Cxh4: la dama es simplemente capturada. Los jaques necesitan atacantes."), arrows: [{uci: "f3h4", tone: "key"}], marks: [{square: "h4", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-a-5",
    category: 'traps',
    title: l("Monkey’s Bum", "El Monkey’s Bum"),
    intro: l("Five video gambits punish very human moves.", "Cinco gambitos de video castigan jugadas muy humanas."),
    steps: [
      { kind: 'concept', fen: "r1bqk1nr/ppppppbp/2n3p1/8/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4", before: ["b8", "c6"], text: l("Queen and bishop converge on f7 while Black fianchettos.", "Dama y alfil convergen en f7 mientras las negras fianchettan."), arrows: [{uci: "c4f7", tone: "threat"}, {uci: "f3f7", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqk1nr/ppppppbp/2n3p1/8/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4", text: l("Black ignored the primitive threat. Finish the miniature.", "Las negras ignoraron la amenaza primitiva. Termina la miniatura."), moves: ["f3f7"], why: l("Qxf7 is mate because the bishop on c4 guards the queen and Black’s pieces block the king’s escape squares.", "Qxf7 es mate porque el alfil en c4 defiende a la dama y las piezas negras bloquean las casillas de escape del rey."), arrows: [{uci: "f3f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "r1bqk1nr/pppppQbp/2n3p1/8/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4", text: l("Qxf7# — mate. Black’s own pieces block the king.", "Qxf7#: mate. Las piezas negras bloquean a su rey."), arrows: [{uci: "f3f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-b",
    category: 'traps',
    title: l("Rousseau Gambit", "Gambito Rousseau"),
    intro: l("Five sharp openings where one automatic move decides the game.", "Cinco aperturas agudas donde una jugada automática decide la partida."),
    steps: [
      { kind: 'concept', fen: "r1b1kb1r/ppppq1pp/5n2/5P2/2B1p3/3P4/PPQ2PPP/RNB1K1NR b KQkq - 0 9", before: ["d1", "c2"], text: l("Detonate the centre pawn to open the file — the queen behind it collects.", "Detona el peón central para abrir la columna: la dama detrás de ella cobra."), arrows: [{uci: "e7e1", tone: "threat"}, {uci: "e4d3", tone: "key"}, {uci: "d3e2", tone: "key"}], marks: [{square: "c2", tone: "weak"}, {square: "d3", tone: "weak"}, {square: "e1", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b1kb1r/ppppq1pp/5n2/5P2/2B1p3/3P4/PPQ2PPP/RNB1K1NR b KQkq - 0 9", text: l("White grabbed the knight. Detonate the Rousseau discovery.", "Las blancas capturaron el caballo. Detona la descubierta de la Rousseau."), moves: ["e4d3", "c2e2", "d3e2"], why: l("exd3+ uses Black’s queen on the e-file. If White blocks with the queen, the pawn simply captures her.", "exd3+ utiliza a la dama negra en la columna e. Si las blancas bloquean con la dama, el peón simplemente la captura."), arrows: [{uci: "e4d3", tone: "key"}, {uci: "d3e2", tone: "key"}], marks: [{square: "c2", tone: "key"}, {square: "d3", tone: "key"}, {square: "e1", tone: "key"}] },
      { kind: 'concept', fen: "r1b1kb1r/ppp1q1pp/5n2/3p1P2/8/8/PP2BPPP/RNB1K1NR w KQkq - 0 12", text: l("…dxe2 — the pawn eats the blocking queen.", "…dxe2: el peón se come a la dama que bloquea."), arrows: [{uci: "d3e2", tone: "key"}], marks: [{square: "c2", tone: "key"}, {square: "d3", tone: "key"}, {square: "e1", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-b-2",
    category: 'traps',
    title: l("Hippopotamus", "El hipopótamo"),
    intro: l("Five sharp openings where one automatic move decides the game.", "Cinco aperturas agudas donde una jugada automática decide la partida."),
    steps: [
      { kind: 'concept', fen: "r1bqk1nr/p1pnppbp/1p1p2p1/8/2BPP3/2N2N2/PPP2PPP/R1BQK2R w KQkq - 0 6", before: ["b7", "b6"], text: l("No pawn shield on the king's weak square — drag the king out with checks.", "Sin escudo de peón en la casilla débil del rey: arrástralo fuera con jaques."), arrows: [{uci: "g5e6", tone: "threat"}, {uci: "c4f7", tone: "key"}, {uci: "f3g5", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqk1nr/p1pnppbp/1p1p2p1/8/2BPP3/2N2N2/PPP2PPP/R1BQK2R w KQkq - 0 6", text: l("Break the shell — the Hippo lacks …e6.", "Rompe el caparazón: al hipopótamo le falta …e6."), moves: ["c4f7", "e8f7", "f3g5"], why: l("Bxf7+ drags the king out, and Ng5+ keeps it under fire. A passive setup collapses when f7 is left undefended.", "Bxf7+ saca al rey y Ng5+ lo mantiene bajo fuego. Una formación pasiva colapsa cuando f7 queda indefenso."), arrows: [{uci: "c4f7", tone: "key"}, {uci: "f3g5", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "r1bqk1nr/p1pnp1bp/1p1pN1p1/8/3PP3/2N5/PPP2PPP/R1BQK2R b KQ - 3 8", text: l("Ng5+ — the king is under fire in the open centre.", "Cg5+: el rey está bajo fuego en el centro abierto."), arrows: [{uci: "f3g5", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-b-3",
    category: 'traps',
    title: l("Englund Mate", "Mate Englund"),
    intro: l("Five sharp openings where one automatic move decides the game.", "Cinco aperturas agudas donde una jugada automática decide la partida."),
    steps: [
      { kind: 'concept', fen: "r1b1k1nr/pppp1ppp/2n5/4P3/8/2Q2N2/PqP1PPPP/RN2KB1R b KQkq - 0 8", before: ["d2", "c3"], text: l("…Qc1 mates along the first rank — nothing can block d1.", "…Qc1 es mate en la primera fila: nada bloquea en d1."), arrows: [{uci: "c1e1", tone: "threat"}, {uci: "b2c1", tone: "key"}], marks: [{square: "c1", tone: "weak"}, {square: "c3", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b1k1nr/pppp1ppp/2n5/4P3/8/2Q2N2/PqP1PPPP/RN2KB1R b KQkq - 0 8", text: l("White recaptured the bishop. Deliver the Englund mate.", "Las blancas recapturaron el alfil. Ejecuta el mate del Englund."), moves: ["b2c1"], why: l("Qc1 is mate: the white queen is pinned by the need to cover c1, and no piece can block or capture. The b2 pawn was poisoned.", "Qc1 es mate: la dama blanca está clavada por la necesidad de cubrir c1, y ninguna pieza puede bloquear ni capturar. El peón de b2 estaba envenenado."), arrows: [{uci: "b2c1", tone: "key"}], marks: [{square: "c1", tone: "key"}, {square: "c3", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k1nr/pppp1ppp/2n5/4P3/8/2Q2N2/P1P1PPPP/RNq1KB1R w KQkq - 1 9", text: l("Qc1# — mate. White’s queen cannot return in time.", "Qc1#: mate. La dama blanca no puede volver a tiempo."), arrows: [{uci: "b2c1", tone: "key"}], marks: [{square: "c1", tone: "key"}, {square: "c3", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-b-4",
    category: 'traps',
    title: l("Wilkes-Barre", "Wilkes-Barre"),
    intro: l("Five sharp openings where one automatic move decides the game.", "Cinco aperturas agudas donde una jugada automática decide la partida."),
    steps: [
      { kind: 'concept', fen: "r1bqk2r/pppp1Npp/2n5/4p3/2B1n3/8/PPPP2PP/RNBQK2R b kq - 1 7", before: ["f2", "e1"], text: l("The queen check forces a pawn move, then a knight sacrifice on the weakened square opens the corner for her.", "El jaque de dama fuerza un peón, y un sacrificio de caballo en la casilla debilitada abre la esquina para ella."), arrows: [{uci: "h4e1", tone: "threat"}, {uci: "d8h4", tone: "key"}, {uci: "e4g3", tone: "key"}, {uci: "h4h1", tone: "key"}], marks: [{square: "h1", tone: "weak"}, {square: "g3", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqk2r/pppp1Npp/2n5/4p3/2B1n3/8/PPPP2PP/RNBQK2R b kq - 1 7", text: l("White ran back to e1. Strip the first rank.", "Las blancas retrocedieron a e1. Despoja la primera fila."), moves: ["d8h4", "g2g3", "e4g3", "h2g3", "h4h1"], why: l("The queen check forces g3, the knight sacrifices itself on g3, and the queen lands on h1 with check. Black wins the rook and keeps attacking.", "El jaque de dama fuerza g3, el caballo se sacrifica en g3 y la dama llega a h1 con jaque. Las negras ganan la torre y siguen atacando."), arrows: [{uci: "d8h4", tone: "key"}, {uci: "e4g3", tone: "key"}, {uci: "h4h1", tone: "key"}], marks: [{square: "h1", tone: "key"}, {square: "g3", tone: "key"}] },
      { kind: 'concept', fen: "r1b2rk1/pppp1Npp/2n5/4p3/8/6P1/PPPP4/RNBQKB1q w - - 2 11", text: l("…Qxh1+ — the rook falls with check. Black keeps attacking.", "…Qxh1+: la torre cae con jaque. Las negras siguen atacando."), arrows: [{uci: "h4h1", tone: "key"}], marks: [{square: "h1", tone: "key"}, {square: "g3", tone: "key"}] },
    ],
  },
  {
    id: "traps-classics-gambits-b-5",
    category: 'traps',
    title: l("Max Lange Attack", "Ataque Max Lange"),
    intro: l("Five sharp openings where one automatic move decides the game.", "Cinco aperturas agudas donde una jugada automática decide la partida."),
    steps: [
      { kind: 'concept', fen: "r3k2r/ppp2ppp/2n1bq2/2b3N1/2pp4/8/PPP2PPP/RNBQR1K1 w kq - 0 10", before: ["d8", "f6"], text: l("Remove the defender first — a forcing check reaches the loose bishop behind him.", "Elimina primero al defensor: un jaque forzado alcanza al alfil suelto detrás de él."), arrows: [{uci: "h5e8", tone: "threat"}, {uci: "g5e6", tone: "key"}, {uci: "d1h5", tone: "key"}, {uci: "h5c5", tone: "key"}], marks: [{square: "e6", tone: "weak"}, {square: "c5", tone: "weak"}] },
      { kind: 'puzzle', fen: "r3k2r/ppp2ppp/2n1bq2/2b3N1/2pp4/8/PPP2PPP/RNBQR1K1 w kq - 0 10", text: l("Black grabbed the f6 pawn. Expose the loose bishop.", "Las negras tomaron el peón de f6. Expón el alfil indefenso."), moves: ["g5e6", "f7e6", "d1h5", "g7g6", "h5c5"], why: l("Nxe6 destroys the defender, Qh5+ forces a reply, and Qxc5 collects the bishop. Max Lange tactics are always about loose pieces.", "Nxe6 destruye al defensor, Qh5+ obliga a responder y Qxc5 recoge el alfil. Las tácticas del Max Lange siempre giran en torno a piezas indefensas."), arrows: [{uci: "g5e6", tone: "key"}, {uci: "d1h5", tone: "key"}, {uci: "h5c5", tone: "key"}], marks: [{square: "e6", tone: "key"}, {square: "c5", tone: "key"}] },
      { kind: 'concept', fen: "r3kr2/ppp4p/2n1pqp1/2Q5/2pp4/5P2/PPP3PP/RNB1R1K1 b q - 0 13", text: l("Qxc5 — the loose bishop falls. Loose pieces lose.", "Qxc5: cae el alfil suelto. Las piezas sueltas pierden."), arrows: [{uci: "h5c5", tone: "key"}], marks: [{square: "e6", tone: "key"}, {square: "c5", tone: "key"}] },
    ],
  },
]
