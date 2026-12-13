import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Caro-Kann Defense" (transcripts caro-kann__ebfzL_GwiIE,
// caro-kann__rmbU97iftC8), Remote Chess Academy "How to Beat the Caro-Kann" (traps__9E9eDY1jNOs),
// Rozman "How to Win at Chess" 1–2 (building-block openings), "Chess Openings for Beginners",
// and Ochess trap notes (Nd6#, Bf5 attack). All teaching text is original.

const START = after('')

// The universal Two Knights set-up. Black may take, push or pin; the answer is the same:
// develop both knights, put a pawn on d4 only when it is supported, and fight for e5.
const MAIN = 'e4 c6 Nf3 d5 Nc3 Bg4 Be2 e6 d4 Nf6 e5 Nfd7 Ng5 Bxe2 Nxe2 Be7'
const MAIN_NOTES = {
  0: l('Take the centre and open both bishops before the c6–d5 wall is complete.', 'Ocupa el centro y abre ambos alfiles antes de que el muro c6–d5 esté completo.'),
  2: l('Knight first: it supports e5 and keeps d4 flexible.', 'Primero el caballo: apoya e5 y mantiene d4 flexible.'),
  4: l('The second knight attacks d5 and is ready to recapture on e4.', 'El segundo caballo ataca d5 y está listo para recapturar en e4.'),
  6: l('Meet the pin without weakening: Be2 keeps h3 in reserve and lets the knight recapture.', 'Responde a la clavada sin debilitarte: Ae2 guarda h3 y permite recapturar con el caballo.'),
  8: l('Now the pawn joins: d4 supports e5 and challenges Black’s centre.', 'Ahora entra el peón: d4 apoya e5 y desafía el centro negro.'),
  10: l('Kick the f6 knight: the e5 pawn takes f6 and d6 away from Black.', 'Expulsa al caballo de f6: el peón de e5 le quita f6 y d6.'),
  12: l('The knight heads for e6/f7; Black must answer the bishop trade first.', 'El caballo apunta a e6/f7; las negras deben responder primero al cambio de alfiles.'),
  14: l('Recapture with the knight: the e-file stays closed and the knight can go to f4 or g3.', 'Recaptura con el caballo: la columna e sigue cerrada y el caballo puede ir a f4 o g3.'),
}
const MAIN_THEIR = {
  1: l('Black prepares …d5 with the c-pawn, so a pawn can recapture in the centre.', 'Las negras preparan …d5 con el peón c, para recapturar en el centro con un peón.'),
  3: l('Black claims the centre and invites you to trade or push — the Caro’s whole point.', 'Las negras ocupan el centro y te invitan a cambiar o empujar: el sentido de la Caro.'),
  5: l('Black pins the c3 knight and eyes …Bxf3, hoping to damage your pawns.', 'Las negras clavan el caballo de c3 y miran …Axf3, esperando dañar tus peones.'),
  7: l('Black builds the solid wall and keeps the c8 bishop behind it for now.', 'Las negras construyen el muro sólido y dejan por ahora el alfil de c8 detrás.'),
  9: l('Black develops and hits e4, trying to force you to defend or trade.', 'Las negras desarrollan y golpean e4, intentando obligarte a defender o cambiar.'),
  11: l('Black retreats the knight and prepares …c5 against your d4 pawn.', 'Las negras retiran el caballo y preparan …c5 contra tu peón de d4.'),
  13: l('Black trades the bishop to leave you with a knight on e2 and no bishop pair.', 'Las negras cambian el alfil para dejarte un caballo en e2 y sin pareja de alfiles.'),
  15: l('Black finishes development and prepares to castle; the e5 pawn is still a thorn.', 'Las negras terminan el desarrollo y preparan el enroque; el peón de e5 sigue siendo una espina.'),
}

const TAKE = 'e4 c6 Nf3 d5 Nc3 dxe4 Nxe4 Nf6 Qe2 Nxe4 Qxe4 Nd7 Bc4 Nf6 Qe2 Bf5 O-O e6'
const TAKE_NOTES = {
  0: l('Same first move: e4.', 'La misma primera jugada: e4.'),
  2: l('The knight supports e5 and the coming d4.', 'El caballo apoya e5 y el próximo d4.'),
  4: l('The knight offers the e4 pawn: if Black takes, it recaptures with tempo.', 'El caballo ofrece el peón de e4: si las negras toman, recaptura ganando tiempo.'),
  6: l('Recapture centrally: the knight on e4 hits c5, d6 and f6.', 'Recaptura en el centro: el caballo de e4 golpea c5, d6 y f6.'),
  8: l('The queen backs the knight on the e-file and sets up the Nd6 mate.', 'La dama apoya al caballo en la columna e y prepara el mate en d6.'),
  10: l('Recapture with the queen: the e-file opens and Black’s …Nd7 must watch Ne5.', 'Recaptura con la dama: se abre la columna e y el …Cd7 negro debe vigilar Ce5.'),
  12: l('The bishop takes the a2–g8 diagonal and eyes f7.', 'El alfil ocupa la diagonal a2–g8 y mira a f7.'),
  14: l('The queen steps back to e2, keeping the e-file and covering d3.', 'La dama vuelve a e2, mantiene la columna e y cubre d3.'),
  16: l('The knight lands on e5, hitting f7 and d7; Black must trade or retreat.', 'El caballo aterriza en e5 y golpea f7 y d7; las negras deben cambiar o retirarse.'),
}
const TAKE_THEIR = {
  1: l('Black prepares …d5 with the c-pawn.', 'Las negras preparan …d5 con el peón c.'),
  3: l('Black claims the centre and invites the trade.', 'Las negras ocupan el centro e invitan al cambio.'),
  5: l('Black takes the e4 pawn — the move the whole Caro is built on.', 'Las negras toman el peón de e4: la jugada sobre la que se construye toda la Caro.'),
  7: l('Black develops and attacks the e4 knight, hoping to trade it off.', 'Las negras desarrollan y atacan al caballo de e4, esperando cambiarlo.'),
  9: l('Black trades the knight to blunt your attack and open the e-file.', 'Las negras cambian el caballo para embotar tu ataque y abrir la columna e.'),
  11: l('Black develops and prepares …Nf6, but the e-file is dangerous.', 'Las negras desarrollan y preparan …Cf6, pero la columna e es peligrosa.'),
  13: l('Black challenges the e-file and eyes …Bg4.', 'Las negras desafían la columna e y miran …Ag4.'),
  15: l('Bf5 develops the bishop outside the pawn chain — the Caro pride.', 'Af5 desarrolla el alfil fuera de la cadena de peones: el orgullo de la Caro.'),
  17: l('Black blocks the e-file and challenges the e5 knight.', 'Las negras bloquean la columna e y desafían al caballo de e5.'),
}

const D4 = 'e4 c6 Nf3 d5 Nc3 d4 Ne2 c5 c3 Nc6 cxd4 cxd4 Qa4 Bd7 Nexd4 a6'
const D4_NOTES = {
  0: l('e4: the start never changes.', 'e4: el inicio nunca cambia.'),
  2: l('Develop the knight and keep the centre flexible.', 'Desarrolla el caballo y mantén el centro flexible.'),
  4: l('The knight attacks d5; Black’s …d4 is the alternative.', 'El caballo ataca d5; la alternativa negra es …d4.'),
  6: l('Step aside and prepare to blockade d4 with c3.', 'Apártate y prepara bloquear d4 con c3.'),
  8: l('c3 hits the d4 pawn at once and opens the queen’s road to a4.', 'c3 golpea de inmediato el peón de d4 y abre a la dama el camino a a4.'),
  10: l('Recapture: the d4 pawn is now isolated and blockaded by the knight.', 'Recaptura: el peón de d4 queda aislado y bloqueado por el caballo.'),
  12: l('The queen pins the c6 knight and eyes e5, the square d4 cannot cover.', 'La dama clava al caballo de c6 y mira e5, la casilla que d4 no cubre.'),
  14: l('The knight takes d4: the pawn falls and the c6 knight is still pinned.', 'El caballo toma d4: cae el peón y el caballo de c6 sigue clavado.'),
}
const D4_THEIR = {
  1: l('Black prepares …d5 with the c-pawn.', 'Las negras preparan …d5 con el peón c.'),
  3: l('Black claims the centre.', 'Las negras ocupan el centro.'),
  5: l('Black pushes past your knight, grabbing space and hitting c3.', 'Las negras empujan más allá de tu caballo, ganan espacio y golpean c3.'),
  7: l('Black supports d4 and prepares …Nc6 to pile up on the pawn.', 'Las negras apoyan d4 y preparan …Cc6 para acumular presión sobre el peón.'),
  9: l('Black defends d4 and develops, inviting you to take.', 'Las negras defienden d4 y desarrollan, invitándote a tomar.'),
  11: l('Black trades on d4, leaving the pawn isolated but active.', 'Las negras cambian en d4 y dejan el peón aislado pero activo.'),
  13: l('Bd7 develops and guards the d4 pawn indirectly.', 'Ad7 desarrolla y guarda indirectamente el peón de d4.'),
  15: l('a6 gains space and eyes b5.', 'a6 gana espacio y mira b5.'),
}

const BF5 = 'e4 c6 Nf3 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Ne5 Bh7 Qh5 g6'
const BF5_NOTES = {
  0: l('e4.', 'e4.'),
  2: l('Knight first, as always.', 'Primero el caballo, como siempre.'),
  4: l('The knight offers the e4 pawn.', 'El caballo ofrece el peón de e4.'),
  6: l('Recapture; the bishop on f5 is the target.', 'Recaptura; el alfil de f5 es el objetivo.'),
  8: l('The knight attacks the f5 bishop and clears e4.', 'El caballo ataca al alfil de f5 y despeja e4.'),
  10: l('Gain space and threaten h5, trapping the bishop.', 'Gana espacio y amenaza h5, atrapando al alfil.'),
  12: l('The knight takes e5 and hits f7; the bishop on h7 is nearly trapped.', 'El caballo ocupa e5 y golpea f7; el alfil de h7 está casi atrapado.'),
  14: l('The queen joins the attack on f7 and h7.', 'La dama se suma al ataque contra f7 y h7.'),
}
const BF5_THEIR = {
  1: l('Black prepares …d5 with the c-pawn.', 'Las negras preparan …d5 con el peón c.'),
  3: l('Black claims the centre.', 'Las negras ocupan el centro.'),
  5: l('Black takes the e4 pawn.', 'Las negras toman el peón de e4.'),
  7: l('Black develops the bishop outside the chain — the Caro’s pride.', 'Las negras sacan el alfil fuera de la cadena: el orgullo de la Caro.'),
  9: l('Black retreats and keeps the bishop on the h7–g6 diagonal.', 'Las negras retroceden y mantienen el alfil en la diagonal h7–g6.'),
  11: l('Black stops h5 and gives the bishop an escape square.', 'Las negras frenan h5 y dan al alfil una casilla de escape.'),
  13: l('Black tucks the bishop away, but it is now a target.', 'Las negras esconden el alfil, pero ahora es un objetivo.'),
  15: l('Black attacks the queen and weakens f7 and h6.', 'Las negras atacan a la dama y debilitan f7 y h6.'),
}

const D4_FEN = after(D4)
const BF5_FEN = after(BF5)
const D4_TRAP = after('e4 c6 Nf3 d5 Nc3 d4 Ne2 c5 c3 Nc6 cxd4 cxd4 Qa4 e5')
const CARO_MATE = after('e4 c6 Nf3 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6')
const CARO_NXF7 = after('e4 c6 Nf3 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Ne5 Bh7 Qh5 g6 Bc4 e6 Qe2 Bg7')
const PIN = after('e4 c6 Nf3 d5 Nc3 Bg4')

const BEAT_CARO_KANN_SETUP: Lesson = {
  id: 'beat-caro-kann-setup',
  category: 'systems',
  system: 'beat-caro-kann',
  level: 1,
  side: 'w',
  title: l('Beat the Caro: Two Knights from move one', 'Contra la Caro: Dos Caballos desde la primera jugada'),
  intro: l(
    'The Caro-Kann wants one thing: a pawn on d5, a pawn on c6, and a quiet game. You refuse with two knights, a pawn on d4 and a fight for e5. Play every line by hand, then from memory.',
    'La Caro-Kann quiere una cosa: un peón en d5, un peón en c6 y una partida tranquila. Tú te niegas con dos caballos, un peón en d4 y una lucha por e5. Juega cada línea con tus manos y luego de memoria.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: BF5_FEN,
      text: l("Your target set-up, knights on f3 and c3, a pawn on e5.", "Tu estructura objetivo, caballos en f3 y c3."),
      marks: marks('key', 'e5 d4'),
      arrows: arrows('route', 'c3e4 f3e5 h2h5'),
    },
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: MAIN, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l("Black pins at once.", "Las negras clavan de inmediato.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: MAIN, notes: MAIN_NOTES, theirNotes: MAIN_THEIR, text: l('The same …Bg4 line from memory.', 'La misma línea con …Ag4, de memoria.') },
    
    { kind: 'walk', fen: START, side: 'w', mode: 'guided', line: TAKE, notes: TAKE_NOTES, theirNotes: TAKE_THEIR, text: l("Black takes on e4.", "Las negras toman en e4.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: TAKE, notes: TAKE_NOTES, theirNotes: TAKE_THEIR, text: l('The …dxe4 line from memory.', 'La línea con …dxe4, de memoria.') },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: D4, notes: D4_NOTES, theirNotes: D4_THEIR, text: l("Black pushes …d4 — step aside, hit with c3.", "Las negras empujan …d4: apártate y golpea con c3.") },
    { kind: 'walk', fen: START, side: 'w', mode: 'recall', line: BF5, notes: BF5_NOTES, theirNotes: BF5_THEIR, text: l("Black plays …Bf5 — chase the bishop.", "Las negras juegan …Af5: persigue al alfil.") },
    
    {
      kind: 'puzzle',
      fen: CARO_MATE,
      text: l("Black has just blocked the e-file with …Ngf6. Punish it.", "Las negras acaban de bloquear la columna e con …Cgf6."),
      moves: uci(CARO_MATE, 'Nd6#'),
      why: l("Nd6 is mate: the knight checks the king on e8, and every escape square is filled by Black’s own pieces.", "Cd6 es mate: el caballo da jaque al rey de e8 y todas las casillas de escape están ocupadas por piezas negras."),
      arrows: arrows('key', 'e4d6'),
      marks: marks('key', 'd6'),
    },
    {
      kind: 'concept',
      fen: after("Nd6#", CARO_MATE),
      text: l("You have played it four ways.", "Lo has jugado de cuatro maneras."),
      marks: marks('key', 'e5 d4'),
    },
  ],
}

const BEAT_CARO_KANN_1: Lesson = {
  id: 'beat-caro-kann-1',
  category: 'systems',
  system: 'beat-caro-kann',
  level: 2,
  side: 'w',
  title: l('Beat the Caro: squeeze the d4 pawn', 'Contra la Caro: exprime el peón de d4'),
  intro: l(
    'The Caro’s wall has two load-bearing points: the c6 pawn and the d4 square. Learn why …d4 turns a strong pawn into a target, and how the c6 knight becomes a liability.',
    'El muro de la Caro tiene dos puntos de apoyo: el peón de c6 y la casilla d4. Aprende por qué …d4 convierte un peón fuerte en un objetivo y cómo el caballo de c6 se vuelve una carga.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: D4_FEN,
      text: l("…d4 leaves c6 behind: hit it with c3 and Ne2.", "…d4 deja atrás Cc6: golpéalo con c3 y Ce2."),
      marks: marks('weak', 'd4 c6'),
      arrows: arrows('threat', 'c3d4 e2d4'),
    },
    
    
    {
      kind: 'puzzle',
      fen: D4_TRAP,
      text: l("Take the free pawn.", "Toma el peón gratis."),
      moves: uci(D4_TRAP, 'Nxe5'),
      why: l("The c6 knight cannot recapture: moving it exposes the king to Qa4+.", "El caballo de c6 no puede recapturar: moverse expone al rey a Da4+."),
      arrows: arrows('key', 'f3e5 a4c6'),
      marks: marks('key', 'e5'),
    },
    
    
    
    {
      kind: 'concept',
      fen: after("Nxe5 Ne7 d3 Rb8", D4_TRAP),
      text: l("Two targets, two tools, c3 plus Ne2 against the d4 pawn.", "Dos objetivos, dos herramientas, c3 y Ce2 contra el peón de d4."),
      marks: marks('weak', 'd4 c6 h7'),
    },
  ],
}

const BEAT_CARO_KANN_2: Lesson = {
  id: 'beat-caro-kann-2',
  category: 'systems',
  system: 'beat-caro-kann',
  level: 3,
  side: 'w',
  title: l('Beat the Caro: mates and pins', 'Contra la Caro: mates y clavadas'),
  intro: l(
    'The Caro breeds two kinds of traps: Black’s pin-and-trade squeeze, and the mating nets White gets when the e-file opens. Learn to spot both, then turn them on Black.',
    'La Caro cría dos tipos de trampas: la presión negra con clavada y cambio, y las redes de mate que consiguen las blancas cuando se abre la columna e. Aprende a ver ambas y luego gíralas contra las negras.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: PIN,
      text: l("The pin is the trap: …Bg4 forces h3 weakness or Be2 trade.", "La clavada es la trampa: …Ag4 fuerza h3 débil o cambio con Ae2."),
      marks: marks('weak', 'f3 e4'),
      arrows: arrows('threat', 'g4f3 d5e4'),
    },
    
    
    {
      kind: 'puzzle',
      fen: CARO_MATE,
      text: l('Deliver the smothered mate.', 'Da el mate ahogado.'),
      moves: uci(CARO_MATE, 'Nd6#'),
      why: l("Nd6#: the king is smothered by its own army. This is the Caro player’s worst nightmare and the reason 5.Qe2 is a real weapon, not a quiet move.", "Cd6#: el rey está ahogado por su propio ejército."),
      arrows: arrows('key', 'e4d6'),
      marks: marks('key', 'd6'),
    },
    
    {
      kind: 'puzzle',
      fen: CARO_NXF7,
      text: l("Break through.", "Irrumpe."),
      moves: uci(CARO_NXF7, 'Nxf7 Kxf7 Qxe6+ Kf8 Qf7#'),
      why: l("Nxf7! removes the king’s cover. After Kxf7, Qxe6+ is a double attack on the king and the h7 bishop, and Qf7# closes the net.", "¡Cxf7! elimina la cobertura del rey. Tras Rxf7, Dxe6+ es un ataque doble al rey y al alfil de h7, y Df7# cierra la red."),
      arrows: arrows('key', 'e5f7 c4f7'),
      marks: marks('key', 'f7 e6'),
    },
    
    {
      kind: 'concept',
      fen: after("Nxf7 Kxf7 Qxe6+ Kf8 Qf7#", CARO_NXF7),
      text: l("Remember the triggers, a pinned c6 knight, a king on e8 behind its own pieces.", "Recuerda los detonantes, un caballo de c6 clavado."),
      marks: marks('key', 'd6 f7 h7'),
      arrows: arrows('threat', 'e4d6 e5f7'),
    },
  ],
}

export const BEAT_CARO_KANN_INFO: SystemInfo = {
  id: 'beat-caro-kann',
  side: 'w',
  family: 'beat',
  counters: 'caro-kann',
  name: { en: 'Beat the Caro-Kann', es: 'Contra la Caro-Kann' },
  tagline: {
    en: 'Two knights, a space grab, and the e5 outpost — the Caro cannot breathe',
    es: 'Dos caballos, espacio y el puesto de e5: la Caro no respira',
  },
}

export const BEAT_CARO_KANN: Lesson[] = [BEAT_CARO_KANN_SETUP, BEAT_CARO_KANN_1, BEAT_CARO_KANN_2]
