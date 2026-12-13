import type { Lesson } from '../lessonData'
import { l } from '../systems/build'

// Sources studied: opening-trap references and databases, GothamChess trap transcripts, and original
// engine verification. Explanations are original; only public moves and tactical ideas are used.

export const TRAPS_DEFENCES: Lesson[] = [
  {
    id: "traps-defences-sicilian-a",
    category: 'traps',
    title: l("Siberian Trap", "La trampa siberiana"),
    intro: l("Five Sicilian traps: Siberian mate, Smith-Morra nets, Wing Gambit fork, Najdorf poison.", "Cinco trampas sicilianas: mate siberiano, redes Smith-Morra, horquilla del Gambito Ala, veneno Najdorf."),
    steps: [
      { kind: 'concept', fen: "r1b1kb1r/ppqp1ppp/2n1p3/8/2B1P1n1/2N2N1P/PP2QPP1/R1B2RK1 b kq - 0 9", before: ["h2", "h3"], text: l("Use the queen as bait and weapon at once — the knight capture allows mate on the covered square.", "Usa la dama como cebo y arma a la vez: la captura de caballo permite mate en la casilla cubierta."), arrows: [{uci: "c7h2", tone: "threat"}, {uci: "g4h2", tone: "threat"}, {uci: "c6d4", tone: "key"}], marks: [{square: "h2", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b1kb1r/ppqp1ppp/2n1p3/8/2B1P1n1/2N2N1P/PP2QPP1/R1B2RK1 b kq - 0 9", text: l("White has played the automatic h3. Spring the Siberian Trap.", "Las blancas han jugado el h3 automático. Salta la trampa siberiana."), moves: ["c6d4", "f3d4", "c7h2"], why: l("Nd4! uses the queen as bait and a weapon at once. After Nxd4, Qh2 is mate: the knight on g4 covers the mating square.", "Nd4! utiliza la dama como cebo y arma a la vez. Después de Nxd4, Qh2 es mate: el caballo en g4 cubre la casilla de apareamiento."), arrows: [{uci: "c6d4", tone: "key"}, {uci: "c7h2", tone: "key"}], marks: [{square: "h2", tone: "key"}] },
      { kind: 'concept', fen: "r1b1kb1r/pp1p1ppp/4p3/8/2BNP1n1/2N4P/PP2QPPq/R1B2RK1 w kq - 1 11", text: l("Qh2# — mate. The g4 knight guards the mating square.", "Qh2#: mate. El caballo de g4 guarda la casilla de mate."), arrows: [{uci: "c7h2", tone: "key"}], marks: [{square: "h2", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-a-2",
    category: 'traps',
    title: l("Magnus Smith Trap", "La trampa Magnus Smith"),
    intro: l("Five Sicilian traps: Siberian mate, Smith-Morra nets, Wing Gambit fork, Najdorf poison.", "Cinco trampas sicilianas: mate siberiano, redes Smith-Morra, horquilla del Gambito Ala, veneno Najdorf."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/p3pp1p/2p2np1/4p3/2B5/2N5/PPP2PPP/R1BQK2R w KQkq - 0 9", before: ["d6", "e5"], text: l("Deflect the king off the queen's guard — the queen falls for a bishop.", "Desvía al rey de la guarda de la dama: la dama cae a cambio de un alfil."), arrows: [{uci: "c4f7", tone: "threat"}, {uci: "d1d8", tone: "threat"}, {uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/p3pp1p/2p2np1/4p3/2B5/2N5/PPP2PPP/R1BQK2R w KQkq - 0 9", text: l("Black grabbed the e5 pawn. Detonate the Magnus Smith Trap.", "Las negras tomaron e5 peón. Detona la trampa Magnus Smith."), moves: ["c4f7", "e8f7", "d1d8"], why: l("Bxf7+! is a deflection, not a queen sacrifice. Kxf7 loses the guard of d8, so Qxd8 wins the queen for the bishop.", "Bxf7+! es una desviación, no un sacrificio dama. Kxf7 pierde la guardia de d8, por lo que Qxd8 gana la dama para el alfil."), arrows: [{uci: "c4f7", tone: "key"}, {uci: "d1d8", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "r1b4r/p3pkbp/2p2np1/Q3p3/8/2N5/PPP2PPP/R1B1K2R b KQ - 2 11", text: l("Qxd8 — the queen falls for a bishop. A clean win.", "Qxd8: la dama cae por un alfil. Una victoria limpia."), arrows: [{uci: "d1d8", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-a-3",
    category: 'traps',
    title: l("Smith-Morra Trap", "La trampa Smith-Morra"),
    intro: l("Five Sicilian traps: Siberian mate, Smith-Morra nets, Wing Gambit fork, Najdorf poison.", "Cinco trampas sicilianas: mate siberiano, redes Smith-Morra, horquilla del Gambito Ala, veneno Najdorf."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/pp2pppp/5n2/4p3/2B5/2N5/PP3PPP/R1BQK1NR w KQkq - 0 7", before: ["d6", "e5"], text: l("The capture opens the file — deflect the king so the queen falls.", "La captura abre la columna: desvía al rey para que la dama caiga."), arrows: [{uci: "c4f7", tone: "threat"}, {uci: "d1d8", tone: "threat"}, {uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/pp2pppp/5n2/4p3/2B5/2N5/PP3PPP/R1BQK1NR w KQkq - 0 7", text: l("Black captured the poisoned pawn — strike through the king's weak square.", "Negras capturó el peón envenenado: golpea por la casilla débil del rey."), moves: ["c4f7", "e8f7", "d1d8"], why: l("The bishop is given to move the king off the queen’s defence. Once Kxf7 is forced, Qxd8 is a clean win.", "El alfil se da para alejar al rey de la defensa dla dama. Una vez que se fuerza Kxf7, Qxd8 es una victoria limpia."), arrows: [{uci: "c4f7", tone: "key"}, {uci: "d1d8", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "r1b2b1r/pp2pkpp/2n2n2/4p3/8/2N5/PP3PPP/R1BQK1NR b KQ - 2 9", text: l("Qxd8 — Kxf7 dragged the king off the queen’s defence.", "Qxd8: Axf7 arrastró al rey lejos de la defensa de la dama."), arrows: [{uci: "d1d8", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-a-4",
    category: 'traps',
    title: l("Wing Gambit Fork", "La horquilla del Gambito Ala"),
    intro: l("Five Sicilian traps: Siberian mate, Smith-Morra nets, Wing Gambit fork, Najdorf poison.", "Cinco trampas sicilianas: mate siberiano, redes Smith-Morra, horquilla del Gambito Ala, veneno Najdorf."),
    steps: [
      { kind: 'concept', fen: "rnb1kbnr/pp2pppp/8/3q4/1P6/8/2PP1PPP/RNBQKBNR b KQkq - 0 5", before: ["a3", "b4"], text: l("Check first and line up the corner rook in the same move.", "Primero jaque, y en la misma jugada apunta a la torre de esquina."), arrows: [{uci: "d5e5", tone: "threat"}, {uci: "e5a1", tone: "threat"}, {uci: "d5e5", tone: "key"}], marks: [{square: "a1", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1kbnr/pp2pppp/8/3q4/1P6/8/2PP1PPP/RNBQKBNR b KQkq - 0 5", text: l("White recaptured on b4. Spring the Wing Gambit fork.", "Las blancas recapturaron en b4. Suelte el tenedor Wing Gambit."), moves: ["d5e5", "f1e2", "e5a1"], why: l("Qe5+! is a double attack: the king must be saved first, so the rook on a1 is collected next.", "Qe5+! es un ataque doble: el rey debe salvarse primero, por lo que la torre en a1 se recoge a continuación."), arrows: [{uci: "d5e5", tone: "key"}, {uci: "e5a1", tone: "key"}], marks: [{square: "a1", tone: "key"}] },
      { kind: 'concept', fen: "rn2kbnr/pp1bpppp/8/8/1P6/2N5/2PPBPPP/q1BQK1NR w Kkq - 2 8", text: l("…Qxa1 — answer the check first; the rook falls next.", "…Qxa1: primero responde al jaque; luego cae la torre."), arrows: [{uci: "e5a1", tone: "key"}], marks: [{square: "a1", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-a-5",
    category: 'traps',
    title: l("Najdorf Poison", "El veneno Najdorf"),
    intro: l("Five Sicilian traps: Siberian mate, Smith-Morra nets, Wing Gambit fork, Najdorf poison.", "Cinco trampas sicilianas: mate siberiano, redes Smith-Morra, horquilla del Gambito Ala, veneno Najdorf."),
    steps: [
      { kind: 'concept', fen: "rnb1kb1r/1p3ppp/p2ppn2/6B1/3NPP2/2N5/PqPQB1PP/R3K2R b KQkq - 1 9", before: ["f1", "e2"], text: l("Take the rook with check — it had to be attacked at once or the queen escapes free.", "Toma la torre con jaque: había que atacarla enseguida o la dama escapa gratis."), arrows: [{uci: "b2a1", tone: "threat"}, {uci: "b2a1", tone: "key"}], marks: [{square: "a1", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1kb1r/1p3ppp/p2ppn2/6B1/3NPP2/2N5/PqPQB1PP/R3K2R b KQkq - 1 9", text: l("White chose the careless Be2. Punish the poisoned-pawn grab.", "Las blancas eligieron el descuidado Be2. Castigar al agarrador envenenado-peón."), moves: ["b2a1"], why: l("Qxa1+ wins the rook with check. White had to attack the queen immediately with Rb1, not develop behind it.", "Qxa1+ gana la torre con jaque. Las blancas tuvieron que atacar dama inmediatamente con Rb1, no desarrollarse detrás de él."), arrows: [{uci: "b2a1", tone: "key"}], marks: [{square: "a1", tone: "key"}] },
      { kind: 'concept', fen: "r1b1kb1r/1p3ppp/p1nppn2/6B1/3NPP2/2N5/P1PQ2PP/q2BK2R w Kkq - 2 11", text: l("…Qxa1+ — the rook falls with check. b2 was poisoned.", "…Qxa1+: la torre cae con jaque. b2 estaba envenenado."), arrows: [{uci: "b2a1", tone: "key"}], marks: [{square: "a1", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-b",
    category: 'traps',
    title: l("Dragon Bishop Trap", "La trampa del alfil Dragón"),
    intro: l("Dragon tricks, loose bishops, a Kan pin-break — five Sicilian traps.", "Trucos del Dragón, alfiles sueltos y una clavada Kan: cinco trampas sicilianas."),
    steps: [
      { kind: 'concept', fen: "rnbqkb1r/pp2pp1p/3p2p1/8/3NP1n1/2N1B3/PPP2PPP/R2QKB1R w KQkq - 2 7", before: ["f6", "g4"], text: l("Force the block with check — the exposed knight falls next.", "Fuerza el bloqueo con jaque: el caballo expuesto cae después."), arrows: [{uci: "f1b5", tone: "threat"}, {uci: "d1g4", tone: "threat"}, {uci: "f1b5", tone: "key"}], marks: [{square: "g4", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnbqkb1r/pp2pp1p/3p2p1/8/3NP1n1/2N1B3/PPP2PPP/R2QKB1R w KQkq - 2 7", text: l("Spring the Dragon bishop trap.", "Activa la trampa del alfil Dragón."), moves: ["f1b5", "c8d7", "d1g4"], why: l("Bb5+! changes the subject with check. When the bishop blocks on d7, Qxg4 wins the knight that thought it was attacking.", "Bb5+! cambia de tema con jaque. Cuando alfil bloquea en d7, Qxg4 gana al caballo que pensaba que estaba atacando."), arrows: [{uci: "f1b5", tone: "key"}, {uci: "d1g4", tone: "key"}], marks: [{square: "g4", tone: "key"}] },
      { kind: 'concept', fen: "rn1qk2r/pp1bppbp/3p2p1/1B6/3NP1Q1/2N1B3/PPP2PPP/R4RK1 b kq - 2 9", text: l("Qxg4 — change the subject with check; the knight falls.", "Qxg4: cambia el tema con jaque; el caballo cae."), arrows: [{uci: "d1g4", tone: "key"}], marks: [{square: "g4", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-b-2",
    category: 'traps',
    title: l("Alapin Bishop Trap", "La trampa del alfil Alapin"),
    intro: l("Dragon tricks, loose bishops, a Kan pin-break — five Sicilian traps.", "Trucos del Dragón, alfiles sueltos y una clavada Kan: cinco trampas sicilianas."),
    steps: [
      { kind: 'concept', fen: "rnb1kb1r/pp3ppp/4pn2/3q4/Q1pP4/2PB1N2/PP3PPP/RNB1K2R b KQkq - 1 7", before: ["d1", "a4"], text: l("Block the check with a pawn that also shields the pawn behind it — the loose bishop falls.", "Bloquea el jaque con un peón que también protege al de detrás: el alfil suelto cae."), arrows: [{uci: "c4d3", tone: "threat"}, {uci: "b7b5", tone: "threat"}, {uci: "b7b5", tone: "key"}], marks: [{square: "d3", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1kb1r/pp3ppp/4pn2/3q4/Q1pP4/2PB1N2/PP3PPP/RNB1K2R b KQkq - 1 7", text: l("Spring the Alapin bishop trap.", "Activa la trampa del alfil Alapin."), moves: ["b7b5", "a4d1", "c4d3"], why: l("...b5! is both a block and a shield for the pawn. Once the queen retreats, ...cxd3 wins the bishop outright.", "...b5! es a la vez un bloque y un escudo para el peón. Una vez que la dama se retira, ...cxd3 gana el alfil directamente."), arrows: [{uci: "b7b5", tone: "key"}, {uci: "c4d3", tone: "key"}], marks: [{square: "d3", tone: "key"}] },
      { kind: 'concept', fen: "rnb1kb1r/5ppp/4pn2/pp1q4/3P4/2Pp1N2/PP3PPP/RNBQ1RK1 w kq - 0 10", text: l("…cxd3 — the trapped bishop falls outright.", "…cxd3: el alfil atrapado cae directamente."), arrows: [{uci: "c4d3", tone: "key"}], marks: [{square: "d3", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-b-3",
    category: 'traps',
    title: l("Grand Prix Bishop Trap", "La trampa del alfil Grand Prix"),
    intro: l("Dragon tricks, loose bishops, a Kan pin-break — five Sicilian traps.", "Trucos del Dragón, alfiles sueltos y una clavada Kan: cinco trampas sicilianas."),
    steps: [
      { kind: 'concept', fen: "r1bqk1nr/pp1p1pbp/4p1p1/1B6/3pPP2/3P4/PPP1N1PP/R1BQK2R b KQkq - 0 8", before: ["d2", "d3"], text: l("A check that is also a double attack — answer the check and the loose bishop falls.", "Un jaque que también es doble ataque: responde al jaque y el alfil suelto cae."), arrows: [{uci: "d8a5", tone: "threat"}, {uci: "a5b5", tone: "threat"}, {uci: "d8a5", tone: "key"}], marks: [{square: "b5", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqk1nr/pp1p1pbp/4p1p1/1B6/3pPP2/3P4/PPP1N1PP/R1BQK2R b KQkq - 0 8", text: l("Spring the Grand Prix bishop trap.", "Activa la trampa del alfil Grand Prix."), moves: ["d8a5", "c1d2", "a5b5"], why: l("Qa5+! is a double attack. White must answer the check, and Qxb5 then removes the loose bishop.", "Qa5+! es un doble ataque. Las blancas deben responder al jaque y Qxb5 luego retira el alfil suelto."), arrows: [{uci: "d8a5", tone: "key"}, {uci: "a5b5", tone: "key"}], marks: [{square: "b5", tone: "key"}] },
      { kind: 'concept', fen: "r1b1k1nr/pp1p1pbp/1q2p1p1/8/P2pPP2/3P4/1PPBN1PP/R2QK2R w KQkq - 1 11", text: l("…Qxb5 — the loose bishop falls after the forced reply.", "…Qxb5: el alfil suelto cae tras la respuesta forzada."), arrows: [{uci: "a5b5", tone: "key"}], marks: [{square: "b5", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-b-4",
    category: 'traps',
    title: l("Accelerated Dragon Trap", "La trampa del Dragón Acelerado"),
    intro: l("Dragon tricks, loose bishops, a Kan pin-break — five Sicilian traps.", "Trucos del Dragón, alfiles sueltos y una clavada Kan: cinco trampas sicilianas."),
    steps: [
      { kind: 'concept', fen: "r1bq1rk1/pp1pppbp/2n2np1/8/2BNP3/2N1BP2/PPP3PP/R2QK2R b KQ - 0 8", before: ["f2", "f3"], text: l("Hit two loose points at once — the routine pawn move loses material.", "Golpea dos puntos sueltos a la vez: el predecible avance de peón pierde material."), arrows: [{uci: "d8b6", tone: "threat"}, {uci: "b6e3", tone: "threat"}, {uci: "d8b6", tone: "key"}], marks: [{square: "e3", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bq1rk1/pp1pppbp/2n2np1/8/2BNP3/2N1BP2/PPP3PP/R2QK2R b KQ - 0 8", text: l("Spring the Accelerated Dragon trap.", "Activa la trampa del Dragón Acelerado."), moves: ["d8b6", "d4c6", "b6e3", "d1e2", "e3e2", "c4e2", "d7c6"], why: l("Qb6! hits two loose points. Best defence Bb3 guards b7 and holds the balance — only grabbing with Nxc6 loses: Qxe3+ wins the bishop first and the queenside damage comes later.", "¡Qb6! consigue dos puntos sueltos. La mejor defensa, Bb3, protege b7 y mantiene el equilibrio: solo capturar con Nxc6 pierde, porque Qxe3+ gana primero el alfil y el daño en el flanco de dama viene después."), arrows: [{uci: "d8b6", tone: "key"}, {uci: "b6e3", tone: "key"}, {uci: "e3e2", tone: "key"}, {uci: "d7c6", tone: "key"}], marks: [{square: "e3", tone: "key"}] },
      { kind: 'concept', fen: "r1b2rk1/pp1nppbp/2p3p1/8/4PP2/2N5/PPP1B1PP/R3K2R w KQ - 1 13", text: l("…Qxe3+ — the bishop falls first; queenside damage follows.", "…Qxe3+: primero cae el alfil; el daño en queenside sigue."), arrows: [{uci: "d7c6", tone: "key"}], marks: [{square: "e3", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-sicilian-b-5",
    category: 'traps',
    title: l("Kan Central Trap", "La trampa central Kan"),
    intro: l("Dragon tricks, loose bishops, a Kan pin-break — five Sicilian traps.", "Trucos del Dragón, alfiles sueltos y una clavada Kan: cinco trampas sicilianas."),
    steps: [
      { kind: 'concept', fen: "rnb1k1nr/1pqp1ppp/p3p3/8/1b1NP3/2N1B3/PPPQ1PPP/R3KB1R b KQkq - 5 7", before: ["d1", "d2"], text: l("The Bb4 pin makes e4 indefensible — …d5 wins the pawn.", "La clavada en b4 deja e4 indefenso: …d5 gana el peón."), arrows: [{uci: "b4c3", tone: "threat"}, {uci: "d7d5", tone: "threat"}, {uci: "g8f6", tone: "key"}], marks: [{square: "e4", tone: "weak"}] },
      { kind: 'puzzle', fen: "rnb1k1nr/1pqp1ppp/p3p3/8/1b1NP3/2N1B3/PPPQ1PPP/R3KB1R b KQkq - 5 7", text: l("Spring the Kan central trap.", "Activa la trampa central Kan."), moves: ["g8f6", "f2f3", "d7d5", "d4b3", "d5e4", "f3e4", "f6e4"], why: l("...d5! is the key break. The c3 knight cannot move because of the pin, so Black wins the central pawn cleanly.", "...d5! es la clave de ruptura. El c3 caballo no puede moverse debido a la clavada, por lo que las negras ganan limpiamente el peón central."), arrows: [{uci: "g8f6", tone: "key"}, {uci: "d7d5", tone: "key"}, {uci: "d5e4", tone: "key"}, {uci: "f6e4", tone: "key"}], marks: [{square: "e4", tone: "key"}] },
      { kind: 'concept', fen: "rnb1k2r/1pq2ppp/p3p3/8/3Qn3/1Nb1B3/PPP3PP/R3KB1R w KQkq - 0 12", text: l("…dxe4 — the pinned knight cannot recapture. Pawn won.", "…dxe4: el caballo clavado no puede recapturar. Peón ganado."), arrows: [{uci: "f6e4", tone: "key"}], marks: [{square: "e4", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-french-caro",
    category: 'traps',
    title: l("Advance French Trap", "La trampa Francesa avanzada"),
    intro: l("French and Caro-Kann: loose queens, a Greek Gift, smothered mate, Two Knights.", "Francesa y Caro-Kann: damas sueltas, un regalo griego, mate ahogado y los Dos Caballos."),
    steps: [
      { kind: 'concept', fen: "r1b1kbnr/pp3ppp/1q2p3/3pP3/3n4/3B1N2/PP3PPP/RNBQK2R w KQkq - 0 8", before: ["c6", "d4"], text: l("Remove the knight first, then separate queen from king with check — the queen falls.", "Elimina primero al caballo y luego separa a la dama del rey con jaque: la dama cae."), arrows: [{uci: "d3b5", tone: "threat"}, {uci: "d1d4", tone: "threat"}, {uci: "f3d4", tone: "key"}], marks: [{square: "d4", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b1kbnr/pp3ppp/1q2p3/3pP3/3n4/3B1N2/PP3PPP/RNBQK2R w KQkq - 0 8", text: l("Spring the Advance French trap.", "Activa la trampa Francesa avanzada."), moves: ["f3d4", "b6d4", "d3b5", "c8d7", "b5d7", "e8d7", "d1d4"], why: l("First remove the knight, then use Bb5+ to force the king through the check. When the smoke clears, White owns Black’s queen.", "Primero elimine el caballo, luego use Bb5+ para forzar el rey a través de la verificación. Cuando el humo se disipa, las blancas poseen la dama de las negras."), arrows: [{uci: "f3d4", tone: "key"}, {uci: "d3b5", tone: "key"}, {uci: "b5d7", tone: "key"}, {uci: "d1d4", tone: "key"}], marks: [{square: "d4", tone: "key"}] },
      { kind: 'concept', fen: "r4b1r/pp1knppp/4p3/3pP3/3Q3P/8/PP3PP1/RNB1K2R b KQ - 0 12", text: l("Qxd4 — White owns Black’s queen after the check sequence.", "Qxd4: las blancas tienen la dama negra tras la secuencia de jaques."), arrows: [{uci: "d1d4", tone: "key"}], marks: [{square: "d4", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-french-caro-2",
    category: 'traps',
    title: l("Classical French Trap", "La trampa Francesa clásica"),
    intro: l("French and Caro-Kann: loose queens, a Greek Gift, smothered mate, Two Knights.", "Francesa y Caro-Kann: damas sueltas, un regalo griego, mate ahogado y los Dos Caballos."),
    steps: [
      { kind: 'concept', fen: "r1bq1rk1/p1p1bppp/1p2pn2/6B1/3P4/3B1N2/PPP1QPPP/R3K2R w KQ - 0 10", before: ["b7", "b6"], text: l("Remove the defender first — the queen then attacks two loose points together.", "Elimina primero al defensor: la dama ataca entonces dos puntos sueltos a la vez."), arrows: [{uci: "g5f6", tone: "threat"}, {uci: "e2e4", tone: "threat"}, {uci: "e4a8", tone: "threat"}, {uci: "e4h7", tone: "threat"}, {uci: "g5f6", tone: "key"}], marks: [{square: "a8", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bq1rk1/p1p1bppp/1p2pn2/6B1/3P4/3B1N2/PPP1QPPP/R3K2R w KQ - 0 10", text: l("Spring the Classical French trap.", "Activa la trampa Francesa clásica."), moves: ["g5f6", "e7f6", "e2e4"], why: l("Bxf6 removes the defender, then Qe4 threatens mate on h7 and the rook on a8. Black cannot answer both attacks cleanly.", "Bxf6 elimina al defensor, luego Qe4 amenaza mate en h7 y torre en a8. Las negras no pueden responder limpiamente a ambos ataques."), arrows: [{uci: "g5f6", tone: "key"}, {uci: "e2e4", tone: "key"}], marks: [{square: "a8", tone: "key"}] },
      { kind: 'concept', fen: "Q1bq1rk1/p1p2p1p/1p2pbp1/8/3P4/3B1N2/PPP2PPP/R3K2R b KQ - 0 12", text: l("Qe4 — mate threat on h7 plus the a8 rook. Both cannot be answered.", "Qe4: amenaza de mate en h7 más la torre de a8. No se puede responder a ambas."), arrows: [{uci: "e2e4", tone: "key"}], marks: [{square: "a8", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-french-caro-3",
    category: 'traps',
    title: l("Tarrasch Greek Gift", "El regalo griego Tarrasch"),
    intro: l("French and Caro-Kann: loose queens, a Greek Gift, smothered mate, Two Knights.", "Francesa y Caro-Kann: damas sueltas, un regalo griego, mate ahogado y los Dos Caballos."),
    steps: [
      { kind: 'concept', fen: "r1b2rk1/pp1n1ppp/1qn1p3/3pP3/1b1P4/3B1N2/PP2NPPP/R1BQ1K1R w - - 3 11", before: ["e8", "g8"], text: l("The classic bishop sacrifice drags the king out — checks begin the mating hunt.", "El clásico sacrificio de alfil arrastra al rey fuera: los jaques inician la caza de mate."), arrows: [{uci: "d3h7", tone: "threat"}, {uci: "f3g5", tone: "threat"}, {uci: "d3h7", tone: "key"}], marks: [{square: "h7", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1b2rk1/pp1n1ppp/1qn1p3/3pP3/1b1P4/3B1N2/PP2NPPP/R1BQ1K1R w - - 3 11", text: l("Black castled by habit. Spring the Tarrasch Greek Gift.", "Negro enroque por costumbre. Primavera el regalo griego Tarrasch."), moves: ["d3h7", "g8h7", "f3g5"], why: l("Bxh7+! drags the king out. After Kxh7, Ng5+ begins the mating hunt, with Qd3 next because the usual Qh5 route is blocked.", "Bxh7+! arrastra el rey. Después de Kxh7, Ng5+ comienza la búsqueda de apareamiento, seguido de Qd3 porque la ruta habitual de Qh5 está bloqueada."), arrows: [{uci: "d3h7", tone: "key"}, {uci: "f3g5", tone: "key"}], marks: [{square: "h7", tone: "key"}] },
      { kind: 'concept', fen: "r1b2rk1/pp1n1pp1/1qn1p3/3pP1N1/1b1P4/3Q4/PP2NPPP/R1B2K1R b - - 3 13", text: l("Ng5+ — the hunt continues; Qd3 comes next.", "Cg5+: continúa la caza; luego viene Qd3."), arrows: [{uci: "f3g5", tone: "key"}], marks: [{square: "h7", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-french-caro-4",
    category: 'traps',
    title: l("Caro Smothered Mate", "Mate ahogado Caro"),
    intro: l("French and Caro-Kann: loose queens, a Greek Gift, smothered mate, Two Knights.", "Francesa y Caro-Kann: damas sueltas, un regalo griego, mate ahogado y los Dos Caballos."),
    steps: [
      { kind: 'concept', fen: "r1bqkb1r/pp1npppp/2p2n2/8/3PN3/8/PPP1QPPP/R1B1KBNR w KQkq - 3 6", before: ["g8", "f6"], text: l("…Ngf6 blocks the last escape — Nd6 mates, suffocated.", "…Cgf6 bloquea la última salida: Cd6 es mate, ahogado."), arrows: [{uci: "e4d6", tone: "threat"}, {uci: "e2e7", tone: "threat"}, {uci: "e4d6", tone: "key"}], marks: [{square: "d6", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqkb1r/pp1npppp/2p2n2/8/3PN3/8/PPP1QPPP/R1B1KBNR w KQkq - 3 6", text: l("Black developed the wrong knight. Deliver the Caro-Kann smothered mate.", "Las negras desarrollaron el caballo equivocado. Entrega el Caro-Kann sofocado mate."), moves: ["e4d6"], why: l("Nd6# is pure suffocation: queen, bishop, knights and pawns all block the king, while Qe2 makes e7 a pinned defender.", "Nd6# es pura asfixia: dama, alfil, caballos y peones bloquean a rey, mientras que Qe2 convierte a e7 en un defensor inmovilizado."), arrows: [{uci: "e4d6", tone: "key"}], marks: [{square: "d6", tone: "key"}] },
      { kind: 'concept', fen: "r1bqkb1r/pp1npppp/2pN1n2/8/3P4/8/PPP1QPPP/R1B1KBNR b KQkq - 4 6", text: l("Nd6# — pure suffocation. Black’s own pieces cage the king.", "Cd6#: asfixia pura. Las piezas negras encierran a su rey."), arrows: [{uci: "e4d6", tone: "key"}], marks: [{square: "d6", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-french-caro-5",
    category: 'traps',
    title: l("Two Knights Sacrifice", "El sacrificio de los Dos Caballos"),
    intro: l("French and Caro-Kann: loose queens, a Greek Gift, smothered mate, Two Knights.", "Francesa y Caro-Kann: damas sueltas, un regalo griego, mate ahogado y los Dos Caballos."),
    steps: [
      { kind: 'concept', fen: "rn1qk1nr/pp3pbb/2p1p1pp/4N3/2B4P/6N1/PPPPQPP1/R1B1K2R w KQkq - 2 11", before: ["f8", "g7"], text: l("The knight sacrifice exposes the king — checks drive him back into mate.", "El sacrificio de caballo expone al rey: los jaques lo empujan de vuelta al mate."), arrows: [{uci: "e5f7", tone: "threat"}, {uci: "c4f7", tone: "threat"}, {uci: "e2e6", tone: "threat"}, {uci: "e5f7", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qk1nr/pp3pbb/2p1p1pp/4N3/2B4P/6N1/PPPPQPP1/R1B1K2R w KQkq - 2 11", text: l("Spring the Two Knights sacrifice.", "Activa el sacrificio de los Dos Caballos."), moves: ["e5f7", "e8f7", "e2e6", "f7f8", "e6f7"], why: l("Nxf7! removes the king’s shelter. Qxe6+ drives the king backward, and Qf7 is mate because the h7 bishop cannot help.", "Nxf7! elimina el amparo del rey. Qxe6+ hace retroceder el rey, y Qf7 es mate porque el h7 alfil no puede ayudar."), arrows: [{uci: "e5f7", tone: "key"}, {uci: "e2e6", tone: "key"}, {uci: "e6f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "rn1q1knr/pp3Qbb/2p3pp/8/2B4P/6N1/PPPP1PP1/R1B1K2R b KQ - 2 13", text: l("Qf7# — mate. The h7 bishop cannot help.", "Qf7#: mate. El alfil de h7 no puede ayudar."), arrows: [{uci: "e6f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-caro-scandi",
    category: 'traps',
    title: l("Advance Bishop Trap", "La trampa del alfil avanzado"),
    intro: l("Caro and Scandinavian traps: a chased bishop, an f7 sacrifice, queen raids.", "Trampas Caro y Escandinavas: un alfil cazado, un sacrificio en f7 e incursiones de dama."),
    steps: [
      { kind: 'concept', fen: "rn1qkbnr/pp3ppp/2p1p1b1/3pP3/3P2PP/5P2/PPP5/RNBQKBNR w KQkq - 0 7", before: ["e7", "e6"], text: l("Remove the bishop's last square with a pawn — it can only retreat onto a capture.", "Quita la última casilla del alfil con un peón: solo puede retirarse a una captura."), arrows: [{uci: "h4h5", tone: "threat"}, {uci: "f3e4", tone: "threat"}, {uci: "h4h5", tone: "key"}], marks: [{square: "g6", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qkbnr/pp3ppp/2p1p1b1/3pP3/3P2PP/5P2/PPP5/RNBQKBNR w KQkq - 0 7", text: l("Black chose the routine e6. Spring the Advance bishop trap.", "Las negras eligieron la rutina e6. Activa la trampa Advance alfil."), moves: ["h4h5", "g6e4", "f3e4"], why: l("h5! removes the last square. The bishop can only return to e4, where fxe4 collects it and leaves White a piece ahead.", "H5! elimina el último cuadrado. El alfil sólo puede regresar a e4, donde fxe4 lo recoge y deja a las blancas con pieza por delante."), arrows: [{uci: "h4h5", tone: "key"}, {uci: "f3e4", tone: "key"}], marks: [{square: "g6", tone: "key"}] },
      { kind: 'concept', fen: "rn1qkbnr/pp3ppp/2p1p3/4P2P/3Pp1P1/8/PPP3B1/RNBQK1NR b KQkq - 1 9", text: l("fxe4 — the bishop is won. The flank pawns built the net.", "fxe4: el alfil está ganado. Los peones de flanco tejieron la red."), arrows: [{uci: "f3e4", tone: "key"}], marks: [{square: "g6", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-caro-scandi-2",
    category: 'traps',
    title: l("Fantasy f7 Trap", "La trampa f7 de la Fantasía"),
    intro: l("Caro and Scandinavian traps: a chased bishop, an f7 sacrifice, queen raids.", "Trampas Caro y Escandinavas: un alfil cazado, un sacrificio en f7 e incursiones de dama."),
    steps: [
      { kind: 'concept', fen: "rn1qk2r/pp2bppp/2p1pn2/5bN1/2BP4/2N5/PPP3PP/R1BQ1RK1 w kq - 4 9", before: ["f8", "e7"], text: l("The exchange sacrifice abandons the weak point — a knight fork wins material back.", "El sacrificio de calidad abandona el punto débil: una horquilla de caballo recupera material."), arrows: [{uci: "f1f5", tone: "threat"}, {uci: "g5f7", tone: "threat"}, {uci: "c4f7", tone: "threat"}, {uci: "f1f5", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qk2r/pp2bppp/2p1pn2/5bN1/2BP4/2N5/PPP3PP/R1BQ1RK1 w kq - 4 9", text: l("Black developed too slowly. Spring the Fantasy f7 trap.", "El negro se desarrolló demasiado lentamente. Lanza la trampa Fantasy f7."), moves: ["f1f5", "e6f5", "g5f7"], why: l("Rxf5! is an exchange sacrifice with a concrete point: exf5 opens the way for Nxf7, a defended fork that wins back material with a crushing position.", "Rxf5! es un sacrificio de calidad con un punto concreto: exf5 abre el camino para Nxf7, un tenedor defendido que recupera material con una posición aplastante."), arrows: [{uci: "f1f5", tone: "key"}, {uci: "g5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "rn2k2N/pp1qb1pp/2p2n2/5p2/2BP4/2N5/PPP3PP/R1BQ2K1 b q - 0 11", text: l("Nxf7 — forked and defended. Material is won back with interest.", "Cxf7: en horquilla y defendido. El material vuelve con intereses."), arrows: [{uci: "g5f7", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-caro-scandi-3",
    category: 'traps',
    title: l("Scandinavian Smothered Mate", "Mate ahogado Escandinavo"),
    intro: l("Caro and Scandinavian traps: a chased bishop, an f7 sacrifice, queen raids.", "Trampas Caro y Escandinavas: un alfil cazado, un sacrificio en f7 e incursiones de dama."),
    steps: [
      { kind: 'concept', fen: "r3kb1r/pp1npppp/2p2n2/q4b2/2BP4/2N5/PPPBQPPP/R3K1NR w KQkq - 2 8", before: ["b8", "d7"], text: l("Create the mate threat the queen cannot return to stop — her own knight blocks the door.", "Crea la amenaza de mate que la dama no puede volver a parar: su propio caballo bloquea la puerta."), arrows: [{uci: "c3b5", tone: "threat"}, {uci: "b5d6", tone: "threat"}, {uci: "c3b5", tone: "key"}], marks: [{square: "d6", tone: "weak"}] },
      { kind: 'puzzle', fen: "r3kb1r/pp1npppp/2p2n2/q4b2/2BP4/2N5/PPPBQPPP/R3K1NR w KQkq - 2 8", text: l("Black developed into the cage. Spring the Scandinavian smothered mate.", "Black se convirtió en la jaula. La primavera escandinava sofocó mate."), moves: ["c3b5", "a5d8", "b5d6"], why: l("Nb5! creates the decisive mate threat. Even after Qd8, the knight on d7 blocks the queen, so Nd6 is mate.", "Nb5! crea la amenaza decisiva mate. Incluso después de Qd8, el caballo en d7 bloquea la dama, por lo que Nd6 es mate."), arrows: [{uci: "c3b5", tone: "key"}, {uci: "b5d6", tone: "key"}], marks: [{square: "d6", tone: "key"}] },
      { kind: 'concept', fen: "r2qkb1r/pp1npppp/2pN1n2/5b2/2BP4/8/PPPBQPPP/R3K1NR b KQkq - 5 9", text: l("Nd6# — mate. Even Qd8 cannot reach the mating square.", "Cd6#: mate. Ni Qd8 puede llegar a la casilla de mate."), arrows: [{uci: "b5d6", tone: "key"}], marks: [{square: "d6", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-caro-scandi-4",
    category: 'traps',
    title: l("Icelandic Queen Raid", "La incursión islandesa de dama"),
    intro: l("Caro and Scandinavian traps: a chased bishop, an f7 sacrifice, queen raids.", "Trampas Caro y Escandinavas: un alfil cazado, un sacrificio en f7 e incursiones de dama."),
    steps: [
      { kind: 'concept', fen: "rn1qk2r/ppp2ppp/4b3/8/1bPPn3/2N5/PP1B1PPP/R2QKBNR b KQkq - 4 7", before: ["c1", "d2"], text: l("Block the queen's defence first — the centre falls, then mate follows.", "Bloquea primero la defensa de la dama: cae el centro y sigue el mate."), arrows: [{uci: "d8d4", tone: "threat"}, {uci: "d4f2", tone: "threat"}, {uci: "e4f2", tone: "threat"}, {uci: "d8d4", tone: "key"}], marks: [{square: "f2", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qk2r/ppp2ppp/4b3/8/1bPPn3/2N5/PP1B1PPP/R2QKBNR b KQkq - 4 7", text: l("Spring the Icelandic queen raid.", "Activa la incursión islandesa de dama."), moves: ["d8d4", "g1f3", "d4f2"], why: l("Qxd4! exploits the blocked defender. Nf3 attacks the queen, but Qxf2 is mate because the king has no route through its own pieces.", "Qxd4! explota al defensor bloqueado. Nf3 ataca a la dama, pero Qxf2 es mate porque el rey no tiene ruta a través de su propio piezas."), arrows: [{uci: "d8d4", tone: "key"}, {uci: "d4f2", tone: "key"}], marks: [{square: "f2", tone: "key"}] },
      { kind: 'concept', fen: "rn2k2r/ppp2ppp/4b3/8/1bP1n3/2N2N2/PP1B1qPP/R2QKB1R w KQkq - 0 9", text: l("…Qxf2# — mate. The king is caged by its own pieces.", "…Qxf2#: mate. El rey está encerrado por sus propias piezas."), arrows: [{uci: "d4f2", tone: "key"}], marks: [{square: "f2", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-caro-scandi-5",
    category: 'traps',
    title: l("Scandinavian Queen Trap", "La trampa de dama Escandinava"),
    intro: l("Caro and Scandinavian traps: a chased bishop, an f7 sacrifice, queen raids.", "Trampas Caro y Escandinavas: un alfil cazado, un sacrificio en f7 e incursiones de dama."),
    steps: [
      { kind: 'concept', fen: "rn2kb1r/ppp1pppp/5n2/7q/3P2b1/2N2N1P/PPP2PP1/R1BQKB1R w KQkq - 1 7", before: ["a5", "h5"], text: l("Attack the queen with the pawn — grabbing the corner rook only speeds the cage.", "Ataca a la dama con el peón: tomar la torre de esquina solo acelera la jaula."), arrows: [{uci: "h3g4", tone: "threat"}, {uci: "h1h5", tone: "threat"}, {uci: "h3g4", tone: "key"}], marks: [{square: "h1", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn2kb1r/ppp1pppp/5n2/7q/3P2b1/2N2N1P/PPP2PP1/R1BQKB1R w KQkq - 1 7", text: l("Black tried Qh5. Spring the Scandinavian queen trap.", "Las negras intentaron Qh5. Salta la trampa escandinava dla dama."), moves: ["h3g4", "h5h1", "c3e2"], why: l("hxg4! sacrifices the rook only in appearance. Qxh1 is Black’s practical try, but Ne2 begins the cage and Black is effectively playing without a queen.", "hxg4! sacrifica la torre sólo en apariencia. Qxh1 es el intento práctico de las negras, pero Ne2 comienza la jaula y las negras efectivamente están jugando sin dama."), arrows: [{uci: "h3g4", tone: "key"}, {uci: "c3e2", tone: "key"}], marks: [{square: "h1", tone: "key"}] },
      { kind: 'concept', fen: "rn2kb1r/ppp1pppp/8/7n/3P2P1/3Q1N2/PPP1NPP1/R1B1KB1q b Qkq - 3 9", text: l("Ne2 — the cage closes. Black plays without a queen.", "Ce2: la jaula se cierra. Las negras juegan sin dama."), arrows: [{uci: "c3e2", tone: "key"}], marks: [{square: "h1", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-misc-e4",
    category: 'traps',
    title: l("Four Pawns Counterattack", "El contraataque de los Cuatro Peones"),
    intro: l("Offbeat defences: Alekhine centre, Pirc pin, Owen’s net, Nimzowitsch check, Modern raid.", "Defensas raras: centro Alekhine, clavada Pirc, red de Owen, jaque Nimzowitsch, incursión Modern."),
    steps: [
      { kind: 'concept', fen: "rn1qkb1r/pp3ppp/3Pp3/2p1Pb2/1nP5/N7/PP4PP/R1BQKBNR b KQkq - 0 9", before: ["d5", "d6"], text: l("Checking squares chase the king and win the corner rook.", "Las casillas de jaque persiguen al rey y ganan la torre de esquina."), arrows: [{uci: "d8h4", tone: "threat"}, {uci: "h4e4", tone: "threat"}, {uci: "e4h1", tone: "threat"}, {uci: "d8h4", tone: "key"}], marks: [{square: "h1", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qkb1r/pp3ppp/3Pp3/2p1Pb2/1nP5/N7/PP4PP/R1BQKBNR b KQkq - 0 9", text: l("Spring the Four Pawns counterattack.", "Activa el contraataque de los Cuatro Peones."), moves: ["d8h4", "g2g3", "h4e4", "d1e2", "e4h1"], why: l("Qh4+! starts the sequence. After g3, Qe4+ is the double attack that wins the rook and exposes the whole overextended position.", "Qh4+! inicia la secuencia. Después de g3, Qe4+ es el doble ataque que gana la torre y expone toda la posición demasiado extendida."), arrows: [{uci: "d8h4", tone: "key"}, {uci: "h4e4", tone: "key"}, {uci: "e4h1", tone: "key"}], marks: [{square: "h1", tone: "key"}] },
      { kind: 'concept', fen: "r3kb1r/pp1n1ppp/3Pp3/2p1Pb2/1nP5/N3B1P1/PP2Q2P/R3KBNq w Qkq - 2 13", text: l("…Qxh1 — the rook falls after the double check. Centre collapses.", "…Qxh1: la torre cae tras el doble jaque. El centro colapsa."), arrows: [{uci: "e4h1", tone: "key"}], marks: [{square: "h1", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-misc-e4-2",
    category: 'traps',
    title: l("Austrian Trap", "La trampa austriaca"),
    intro: l("Offbeat defences: Alekhine centre, Pirc pin, Owen’s net, Nimzowitsch check, Modern raid.", "Defensas raras: centro Alekhine, clavada Pirc, red de Owen, jaque Nimzowitsch, incursión Modern."),
    steps: [
      { kind: 'concept', fen: "rn1q1rk1/ppp1ppbp/4b1p1/3nP3/2BP4/2N2N2/PPP3PP/R1BQ1RK1 b - - 4 9", before: ["e1", "g1"], text: l("Remove the defender first — the queen must solve the attack, and the loose piece behind falls.", "Elimina primero al defensor: la dama debe resolver el ataque y la pieza suelta de detrás cae."), arrows: [{uci: "d5c3", tone: "threat"}, {uci: "e6c4", tone: "threat"}, {uci: "d5c3", tone: "key"}], marks: [{square: "e4", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1q1rk1/ppp1ppbp/4b1p1/3nP3/2BP4/2N2N2/PPP3PP/R1BQ1RK1 b - - 4 9", text: l("White castled into the pin. Spring the Austrian central trap.", "Blanco enroque en el pin. Salta la trampa central austriaca."), moves: ["d5c3", "d1d3", "e6c4"], why: l("Nxc3! removes the defender. White’s queen must solve the attack, and Bxc4 collects the exposed piece with a clean extra pawn and position.", "Nxc3! elimina al defensor. La dama de las blancas debe resolver el ataque, y Bxc4 recoge la pieza expuesto con un peón y una posición extra limpios."), arrows: [{uci: "d5c3", tone: "key"}, {uci: "e6c4", tone: "key"}], marks: [{square: "e4", tone: "key"}] },
      { kind: 'concept', fen: "rn1q1rk1/ppp1ppbp/6p1/3nP3/2QP4/5N2/PPP3PP/R1B2RK1 w - - 1 12", text: l("…Bxc4 — the exposed bishop falls. A pawn cleanly won.", "…Axc4: el alfil expuesto cae. Un peón limpio ganado."), arrows: [{uci: "e6c4", tone: "key"}], marks: [{square: "e4", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-misc-e4-3",
    category: 'traps',
    title: l("Owen’s Finish", "El final de Owen"),
    intro: l("Offbeat defences: Alekhine centre, Pirc pin, Owen’s net, Nimzowitsch check, Modern raid.", "Defensas raras: centro Alekhine, clavada Pirc, red de Owen, jaque Nimzowitsch, incursión Modern."),
    steps: [
      { kind: 'concept', fen: "rn1qkb1r/p1ppp2p/1p3nP1/7Q/3P4/3B4/PPP2PbP/RNB1K1NR w KQkq - 1 7", before: ["g8", "f6"], text: l("The pawn check keeps the initiative — block the flights and mate in the centre.", "El jaque de peón mantiene la iniciativa: bloquea las huidas y da mate en el centro."), arrows: [{uci: "g6h7", tone: "threat"}, {uci: "d3g6", tone: "threat"}, {uci: "g6h7", tone: "key"}], marks: [{square: "g6", tone: "weak"}] },
      { kind: 'puzzle', fen: "rn1qkb1r/p1ppp2p/1p3nP1/7Q/3P4/3B4/PPP2PbP/RNB1K1NR w KQkq - 1 7", text: l("Black attacked the queen too late. Spring Owen’s smothered finish.", "Las negras atacaron la dama demasiado tarde. El final sofocado de Spring Owen."), moves: ["g6h7", "f6h5", "d3g6"], why: l("gxh7+! keeps the initiative. Nxh5 blocks the king’s escape, and Bg6 is mate in the middle of the board.", "gxh7+! mantiene la iniciativa. Nxh5 bloquea el escape de rey y Bg6 está mate en el medio del tablero."), arrows: [{uci: "g6h7", tone: "key"}, {uci: "d3g6", tone: "key"}], marks: [{square: "g6", tone: "key"}] },
      { kind: 'concept', fen: "rn1qkb1r/p1ppp2P/1p4B1/7n/3P4/8/PPP2PbP/RNB1K1NR b KQkq - 1 8", text: l("Bg6# — mate in the middle of the board.", "Ag6#: mate en el medio del tablero."), arrows: [{uci: "d3g6", tone: "key"}], marks: [{square: "g6", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-misc-e4-4",
    category: 'traps',
    title: l("Nimzowitsch Zwischenzug", "El zwischenzug de Nimzowitsch"),
    intro: l("Offbeat defences: Alekhine centre, Pirc pin, Owen’s net, Nimzowitsch check, Modern raid.", "Defensas raras: centro Alekhine, clavada Pirc, red de Owen, jaque Nimzowitsch, incursión Modern."),
    steps: [
      { kind: 'concept', fen: "r2qkbnr/ppp1pppp/3p4/3PN3/4P3/8/PPP2PPP/RNBbKB1R w KQkq - 0 6", before: ["g4", "d1"], text: l("An in-between check changes the move order — the pawn recapture tears the queenside open.", "Un jaque intermedio cambia el orden: la recaptura de peón abre el flanco de dama."), arrows: [{uci: "f1b5", tone: "threat"}, {uci: "d5c6", tone: "threat"}, {uci: "f1b5", tone: "key"}], marks: [{square: "b5", tone: "weak"}] },
      { kind: 'puzzle', fen: "r2qkbnr/ppp1pppp/3p4/3PN3/4P3/8/PPP2PPP/RNBbKB1R w KQkq - 0 6", text: l("Black grabbed the queen. Spring the Nimzowitsch in-between check.", "Las negras tomaron la dama. Libere el control intermedio de Nimzowitsch."), moves: ["f1b5", "c7c6", "d5c6"], why: l("Bb5+! changes the move order. After c6, dxc6 is crushing; Black never gets time to enjoy the captured queen.", "Bb5+! cambia el orden de los movimientos. Después de c6, dxc6 es aplastante; Las negras nunca tienen tiempo para disfrutar dla dama capturado."), arrows: [{uci: "f1b5", tone: "key"}, {uci: "d5c6", tone: "key"}], marks: [{square: "b5", tone: "key"}] },
      { kind: 'concept', fen: "r2qkbnr/1pP1pppp/p2p4/1B2N3/4P3/8/PPP2PPP/RNBbK2R b KQkq - 0 8", text: l("dxc6 — the pawn was never really lost. Black’s queenside opens.", "dxc6: el peón nunca estuvo realmente perdido. Se abre el flanco dama negro."), arrows: [{uci: "d5c6", tone: "key"}], marks: [{square: "b5", tone: "key"}] },
    ],
  },
  {
    id: "traps-defences-misc-e4-5",
    category: 'traps',
    title: l("Modern f7 Raid", "La incursión Modern en f7"),
    intro: l("Offbeat defences: Alekhine centre, Pirc pin, Owen’s net, Nimzowitsch check, Modern raid.", "Defensas raras: centro Alekhine, clavada Pirc, red de Owen, jaque Nimzowitsch, incursión Modern."),
    steps: [
      { kind: 'concept', fen: "r1bqk1nr/pppnppbp/3p2p1/8/2BPP3/5N2/PPP2PPP/RNBQK2R w KQkq - 2 5", before: ["b8", "d7"], text: l("Drag the king out with checks — his own knight blocks the queen's defence.", "Arrastra al rey fuera con jaques: su propio caballo bloquea la defensa de la dama."), arrows: [{uci: "c4f7", tone: "threat"}, {uci: "f3g5", tone: "threat"}, {uci: "g5e6", tone: "threat"}, {uci: "c4f7", tone: "key"}], marks: [{square: "f7", tone: "weak"}] },
      { kind: 'puzzle', fen: "r1bqk1nr/pppnppbp/3p2p1/8/2BPP3/5N2/PPP2PPP/RNBQK2R w KQkq - 2 5", text: l("Black played passively in front of his king — spring the trap on the weak square.", "Negras jugó pasivo frente a su rey: tiende la trampa en la casilla débil."), moves: ["c4f7", "e8f7", "f3g5", "f7e8", "g5e6"], why: l("Bxf7+! drags the king out. Ng5+ drives it back, then Ne6 wins the queen because the d7 knight has blocked its defence.", "Bxf7+! arrastra el rey. Ng5+ lo hace retroceder, luego Ne6 gana la dama porque el d7 caballo ha bloqueado su defensa."), arrows: [{uci: "c4f7", tone: "key"}, {uci: "f3g5", tone: "key"}, {uci: "g5e6", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
      { kind: 'concept', fen: "r1bNk1nr/ppp1p1bp/3p2p1/2n5/3PP3/8/PPP2PPP/RNBQK2R b KQ - 0 8", text: l("Ne6 wins the queen — the king was driven back to e8.", "Ce6 gana la dama: el rey fue llevado de vuelta a e8."), arrows: [{uci: "g5e6", tone: "key"}], marks: [{square: "f7", tone: "key"}] },
    ],
  },
]
