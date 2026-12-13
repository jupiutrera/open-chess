import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Learn the French Defense", Rozman "How to Win at Chess"
// (building-block openings and the Advance structure), Silman "Reassess Your Chess"
// (pawn chains and bad bishops), and "Openings for Beginners". All teaching text is original.

const START = after('e4 e6 d4 d5')
const START_LAST = lastMoveOf('e4 e6 d4 d5')
const ADVANCE = after('e4 e6 d4 d5 e5')
const ADVANCE_LAST = lastMoveOf('e4 e6 d4 d5 e5')
const KNIGHT_ROUTE = after('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 O-O Be7 Na3')
const KNIGHT_ROUTE_LAST = lastMoveOf('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 O-O Be7 Na3')
const F6_BREAK = after('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 O-O Be7 Re1 O-O Kh1')
const F6_BREAK_LAST = lastMoveOf('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 O-O Be7 Re1 O-O Kh1')
const ADVANCE_TRAP = after('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O')
const ADVANCE_TRAP_LAST = lastMoveOf('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O')
const TARRASCH_TRAP = after('e4 e6 d4 d5 Nd2 c5 Ngf3 cxd4 Nxd4 dxe4 Nxe4 Nf6 Bg5')
const TARRASCH_TRAP_LAST = lastMoveOf('e4 e6 d4 d5 Nd2 c5 Ngf3 cxd4 Nxd4 dxe4 Nxe4 Nf6 Bg5')
const WINAWER_MATE = after('e4 e6 d4 d5 Nc3 Bb4 Ne2 dxe4 a3 Bxc3+ Nxc3 Nc6 Qg4')
const WINAWER_MATE_LAST = lastMoveOf('e4 e6 d4 d5 Nc3 Bb4 Ne2 dxe4 a3 Bxc3+ Nxc3 Nc6 Qg4')
const RUBINSTEIN_MATE = after('e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nfg5 Be7 Nxf7 Kxf7 Ng5+ Kg8 Nxe6 Qe8 Nxc7')
const RUBINSTEIN_MATE_LAST = lastMoveOf('e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nfg5 Be7 Nxf7 Kxf7 Ng5+ Kg8 Nxe6 Qe8 Nxc7')
const GREEK = after('e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 O-O Bd3')
const GREEK_LAST = lastMoveOf('e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 O-O Bd3')
const INITIAL = after('')
const INITIAL_LAST = lastMoveOf('')
const FRENCH_QB6_CHOICE = after('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3')
const FRENCH_QB6_CHOICE_LAST = lastMoveOf('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3')
const FRENCH_NF5_CHOICE = after('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 O-O')
const FRENCH_NF5_CHOICE_LAST = lastMoveOf('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 O-O')

const FRENCH_WINAWER_LINE = 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 O-O'
const FRENCH_WINAWER_NOTES = {
  1: l('Prepare …d5 first; the e-pawn is your central bodyguard.', 'Prepara primero …d5; el peón e es tu guardaespaldas central.'),
  3: l('Claim the centre while e6 keeps it protected.', 'Ocupa el centro mientras e6 lo mantiene protegido.'),
  5: l('Pin the knight and increase the pressure on e4.', 'Clava al caballo y aumenta la presión sobre e4.'),
  7: l('Hit the base of the chain before White consolidates the space grab.', 'Golpea la base de la cadena antes de que las blancas consoliden su espacio.'),
  9: l('Double the c-pawns and remove a central defender; the bishop has done its job.', 'Dobla los peones c y elimina un defensor central; el alfil ya cumplió su misión.'),
  11: l('Develop the knight without blocking the pressure on the queenside.', 'Desarrolla el caballo sin bloquear la presión del ala de dama.'),
  13: l('Castle into the Winawer bargain: g7 is the price for counterplay.', 'Enroca dentro del trueque Winawer: g7 es el precio del contrajuego.'),
}
const FRENCH_ADVANCE_LINE = 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Be2 cxd4 cxd4 Nh6 Bxh6 Qxb2'
const FRENCH_ADVANCE_NOTES = {
  1: l('Prepare …d5 first; the e-pawn is your central bodyguard.', 'Prepara primero …d5; el peón e es tu guardaespaldas central.'),
  3: l('Claim the centre while e6 keeps it protected.', 'Ocupa el centro mientras e6 lo mantiene protegido.'),
  5: l('Attack d4 immediately — the base of White’s chain.', 'Ataca d4 de inmediato: la base de la cadena blanca.'),
  7: l('Add a second attacker to d4 while developing.', 'Añade un segundo atacante contra d4 mientras desarrollas.'),
  9: l('The queen joins the pressure on d4 and also eyes b2.', 'La dama se suma a la presión sobre d4 y también mira b2.'),
  11: l('Exchange the base when it makes White’s centre loosen.', 'Cambia la base cuando eso afloja el centro blanco.'),
  13: l('The edge is only a staircase: the knight is heading for f5.', 'El borde es solo una escalera: el caballo viaja a f5.'),
  15: l('Qxb2 pockets the pawn — the queenside raid keeps White honest.', 'Dxb2 se embolsa el peón: la incursión de dama mantiene honestas a las blancas.'),
}
const FRENCH_TARRASCH_LINE = 'e4 e6 d4 d5 Nd2 c5 Ngf3 Nc6 exd5 exd5 Bb5 Bd6 dxc5 Bxc5 O-O Nge7 Nb3 Bd6'
const FRENCH_TARRASCH_NOTES = {
  1: l('Prepare …d5 first; the e-pawn is your central bodyguard.', 'Prepara primero …d5; el peón e es tu guardaespaldas central.'),
  3: l('Claim the centre while e6 keeps it protected.', 'Ocupa el centro mientras e6 lo mantiene protegido.'),
  5: l('Challenge the centre at once; the Tarrasch knight does not defend e4.', 'Desafía el centro de inmediato; el caballo Tarrasch no defiende e4.'),
  7: l('Develop with pressure on d4 instead of passive defence.', 'Desarrolla con presión sobre d4 en vez de defensa pasiva.'),
  9: l('Recapture with the pawn and keep a healthy central presence.', 'Recaptura con el peón y conserva una presencia central sana.'),
  11: l('Develop the bishop actively and keep c5 flexible.', 'Desarrolla el alfil activamente y mantén flexible c5.'),
  13: l('Recapture toward the centre; your pieces become active, not greedy.', 'Recaptura hacia el centro; tus piezas se activan, no se vuelven avariciosas.'),
  15: l('Use the flexible knight route; f5 and g6 are both useful squares.', 'Usa la ruta flexible del caballo; f5 y g6 son casillas útiles.'),
  17: l('Drop back when attacked and keep the bishop pointing at the centre.', 'Retrocede cuando te ataquen y mantén el alfil apuntando al centro.'),
}
const FRENCH_EXCHANGE_LINE = 'e4 e6 d4 d5 exd5 exd5 Nf3 Nc6 Bd3 Bd6 O-O Nge7 c3 O-O'
const FRENCH_EXCHANGE_NOTES = {
  1: l('Prepare …d5 first; the e-pawn is your central bodyguard.', 'Prepara primero …d5; el peón e es tu guardaespaldas central.'),
  3: l('Claim the centre while e6 keeps it protected.', 'Ocupa el centro mientras e6 lo mantiene protegido.'),
  5: l('Recapture with the pawn and keep symmetry without passivity.', 'Recaptura con el peón y conserva simetría sin pasividad.'),
  7: l('Develop toward the centre; do not mirror forever.', 'Desarrolla hacia el centro; no copies para siempre.'),
  9: l('Choose the active bishop post, not automatic e7 development.', 'Elige el puesto activo del alfil, no el automático e7.'),
  11: l('Use the flexible knight route and keep f5 ideas alive.', 'Usa la ruta flexible del caballo y mantén vivas las ideas de f5.'),
  13: l('Castle, then break the symmetry with piece pressure.', 'Enroca y luego rompe la simetría con presión de piezas.'),
}
const FRENCH_NE2_LINE = 'e4 e6 d4 d5 Nc3 Bb4 Ne2 dxe4 a3 Bxc3+ Nxc3 Nc6'
const FRENCH_NE2_NOTES = {
  1: l('Prepare …d5 first; the e-pawn is your central bodyguard.', 'Prepara primero …d5; el peón e es tu guardaespaldas central.'),
  3: l('Claim the centre while e6 keeps it protected.', 'Ocupa el centro mientras e6 lo mantiene protegido.'),
  5: l('Pin the knight and increase the pressure on e4.', 'Clava al caballo y aumenta la presión sobre e4.'),
  7: l('The pinned knight cannot protect e4 properly; exchange it before White untangles.', 'El caballo clavado no protege bien e4; cámbialo antes de que las blancas se desenreden.'),
  9: l('When challenged, double the c-pawns and remove a central defender.', 'Cuando te desafíen, dobla los peones c y elimina un defensor central.'),
  11: l('Develop toward the centre; the structural gains matter more than the missing bishop.', 'Desarrolla hacia el centro; las ganancias estructurales importan más que el alfil entregado.'),
}


const FRENCH_WINAWER_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …e6 prepares …d5 to challenge it at once.', 'Las blancas toman el centro y liberan dama y alfil: tu …e6 prepara …d5 para desafiarlo de inmediato.'),
  2: l('White builds the ideal two-pawn centre — and the whole French exists to attack it; your …d5 strikes e4 immediately.', 'Las blancas construyen el centro ideal de dos peones, y toda la Francesa existe para atacarlo: tu …d5 golpea e4 de inmediato.'),
  4: l("White defends e4 with the knight, but it can be pinned.", "Las blancas defienden e4 con el caballo, pero se puede clavar."),
  6: l('White grabs space and cramping — but the chain’s base at d4 is exposed; your …c5 hits that base immediately.', 'Las blancas ganan espacio y ahogan, pero la base de la cadena en d4 queda expuesta: tu …c5 golpea esa base de inmediato.'),
  8: l("White spends a tempo questioning the bishop, but wins the bishop pair if you trade.", "Las blancas gastan un tiempo interrogando al alfil, pero ganan la pareja si cambias."),
  10: l('White recaptures toward the centre, accepting doubled pawns for the bishop pair — your …Ne7 develops without blocking anything.', 'Las blancas recapturan hacia el centro, aceptando peones doblados por la pareja de alfiles: tu …Ce7 desarrolla sin bloquear nada.'),
  12: l("White attacks g7 and starts the direct assault, an exposed, offside queen.", "Las blancas atacan g7 y empiezan el asalto directo, dama expuesta y desviada."),
}

const FRENCH_ADVANCE_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …e6 prepares …d5 to challenge it at once.', 'Las blancas toman el centro y liberan dama y alfil: tu …e6 prepara …d5 para desafiarlo de inmediato.'),
  2: l('White builds the ideal two-pawn centre — and the whole French exists to attack it; your …d5 strikes e4 immediately.', 'Las blancas construyen el centro ideal de dos peones, y toda la Francesa existe para atacarlo: tu …d5 golpea e4 de inmediato.'),
  4: l('White grabs space and cramping — but the chain’s base at d4 is exposed; your …c5 hits that base immediately.', 'Las blancas ganan espacio y ahogan, pero la base de la cadena en d4 queda expuesta: tu …c5 golpea esa base de inmediato.'),
  6: l('White reinforces d4 — but it is slow and steals the knight’s best square; your …Nc6 develops straight onto d4.', 'Las blancas refuerzan d4, pero es lento y roba la mejor casilla del caballo: tu …Cc6 desarrolla directamente sobre d4.'),
  8: l('White develops, defending d4 once more — solid but passive; your …Qb6 piles onto d4 and eyes b2.', 'Las blancas desarrollan, defendiendo d4 otra vez; sólidas pero pasivas: tu …Db6 se amontona sobre d4 y mira b2.'),
  10: l('White develops modestly, heading for the castle — nothing aggressive; your …cxd4 loosens the centre while White is slow.', 'Las blancas desarrollan modestamente, camino del enroque; nada agresivo: tu …cxd4 afloja el centro mientras son lentas.'),
  12: l("White recaptures, keeping a central pawn, but d4 is now isolated and loose.", "Las blancas recapturan y conservan un peón central, pero d4 ahora está aislado y flojo."),
  14: l('Bxh6 grabs space toward your king — …Qxb2 wins the pawn and keeps the pressure.', 'Axh6 gana espacio hacia tu rey: …Dxb2 gana el peón y mantiene la presión.'),
}

const FRENCH_TARRASCH_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …e6 prepares …d5 to challenge it at once.', 'Las blancas toman el centro y liberan dama y alfil: tu …e6 prepara …d5 para desafiarlo de inmediato.'),
  2: l('White builds the ideal two-pawn centre — and the whole French exists to attack it; your …d5 strikes e4 immediately.', 'Las blancas construyen el centro ideal de dos peones, y toda la Francesa existe para atacarlo: tu …d5 golpea e4 de inmediato.'),
  4: l("White defends e4 without blocking the c-pawn, but the knight is passive on d2.", "Las blancas defienden e4 sin bloquear el peón c, pero el caballo queda pasivo en d2."),
  6: l('White develops and reinforces e5 ideas — still no pressure on you; your …Nc6 develops with pressure on d4.', 'Las blancas desarrollan y refuerzan las ideas de e5; aún sin presión sobre ti: tu …Cc6 desarrolla con presión sobre d4.'),
  8: l('White exchanges, banking on piece activity — but it frees your game too; your …exd5 recaptures with a healthy centre.', 'Las blancas cambian, apostando por la actividad de piezas, pero también libera tu juego: tu …exd5 recaptura con un centro sano.'),
  10: l("White pins the knight and presses the centre, a tempo spent on a pin you can ignore.", "Las blancas clavan al caballo y presionan el centro; un tiempo gastado en una clavada ignorable: tu …Ad6 desarrolla activo."),
  12: l('White releases the central pawns, opening lines — it surrenders the d-pawn’s influence; your …Bxc5 develops with tempo.', 'Las blancas sueltan los peones centrales, abriendo líneas; renuncian a la influencia del peón d: tu …Axc5 desarrolla con tempo.'),
  14: l('White castles, trusting piece activity — no concrete threat; your …Nge7 uses the flexible route toward f5 and g6.', 'Las blancas enrocan, confiando en la actividad; sin amenaza concreta: tu …Cge7 usa la ruta flexible hacia f5 y g6.'),
  16: l("White chases the bishop and eyes weak squares, time spent for little, your …Bd6 drops back.", "Las blancas persiguen al alfil y miran casillas débiles; tiempo gastado por poco: tu …Ad6 retrocede, aún apuntando al centro."),
}

const FRENCH_EXCHANGE_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …e6 prepares …d5 to challenge it at once.', 'Las blancas toman el centro y liberan dama y alfil: tu …e6 prepara …d5 para desafiarlo de inmediato.'),
  2: l('White builds the ideal two-pawn centre — and the whole French exists to attack it; your …d5 strikes e4 immediately.', 'Las blancas construyen el centro ideal de dos peones, y toda la Francesa existe para atacarlo: tu …d5 golpea e4 de inmediato.'),
  4: l("White exchanges everything central for a quiet game, it frees your light bishop forever, your …exd5 keeps symmetry without passivity.", "Las blancas cambian todo el centro por una partida tranquila, libera tu alfil claro para siempre."),
  6: l('White develops quietly — no pressure at all; your …Nc6 develops toward the centre, refusing to mirror forever.', 'Las blancas desarrollan en calma; sin presión alguna: tu …Cc6 desarrolla hacia el centro, negándose a copiar para siempre.'),
  8: l('White posts the bishop toward h7 — slow-burning ambition; your …Bd6 answers actively, challenging the same diagonal.', 'Las blancas colocan el alfil hacia h7; ambición lenta: tu …Ad6 responde activo, desafiando la misma diagonal.'),
  10: l('White castles, nothing forced in the symmetry — your …Nge7 keeps the flexible route and f5 ideas alive.', 'Las blancas enrocan, nada forzado en la simetría: tu …Cge7 mantiene la ruta flexible y las ideas de f5 vivas.'),
  12: l('White solidifies d4 for a quiet middlegame — unambitious; your …O-O castles, then breaks the symmetry with piece pressure.', 'Las blancas solidifican d4 para un medio juego tranquilo; sin ambición: tu …O-O enroca y luego rompe la simetría con presión de piezas.'),
}

const FRENCH_NE2_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …e6 prepares …d5 to challenge it at once.', 'Las blancas toman el centro y liberan dama y alfil: tu …e6 prepara …d5 para desafiarlo de inmediato.'),
  2: l('White builds the ideal two-pawn centre — and the whole French exists to attack it; your …d5 strikes e4 immediately.', 'Las blancas construyen el centro ideal de dos peones, y toda la Francesa existe para atacarlo: tu …d5 golpea e4 de inmediato.'),
  4: l("White defends e4 with the knight, but it can be pinned.", "Las blancas defienden e4 con el caballo, pero se puede clavar."),
  6: l("White sidesteps the pin, keeping pawns intact, but e4 is no longer properly defended.", "Las blancas esquivan la clavada y conservan los peones intactos, pero e4 ya no está bien defendido."),
  8: l('White spends a tempo questioning the bishop — but the c-pawns will double; your …Bxc3+ removes a central defender.', 'Las blancas gastan un tiempo interrogando al alfil, pero los peones c se doblarán: tu …Axc3+ elimina un defensor central.'),
  10: l('White recaptures actively, knight back in play — but the structure is scarred forever; your …Nc6 develops, structure over bishops.', 'Las blancas recapturan activas, caballo de vuelta en juego, pero la estructura queda marcada para siempre: tu …Cc6 desarrolla; estructura sobre alfiles.'),
}




export const FRENCH_INFO: SystemInfo = {
  id: 'french',
  side: 'b',
  family: 'vs-e4',
  name: { en: 'French Defense', es: 'Defensa Francesa' },
  tagline: {
    en: 'A solid chain, a bad bishop — and two freeing breaks',
    es: 'Una cadena sólida, un alfil malo y dos rupturas liberadoras',
  },
}

export const FRENCH: Lesson[] = [
  {
    id: 'french-setup',
    category: 'systems',
    system: 'french',
    level: 1,
    side: 'b',
    title: l('Build the French from move one', 'Construye la Francesa desde la primera jugada'),
    intro: l(
      'You will build the French with your own hands: guided first, then from memory, then against the five White tries you actually meet.',
      'Construirás la Francesa con tus propias manos: primero guiado, luego de memoria y después contra las cinco opciones blancas que realmente verás.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after(FRENCH_WINAWER_LINE),
          before: lastMoveOf(FRENCH_WINAWER_LINE),
        text: l("…e6 and …d5 make the wall; …c5 attacks its base.", "…e6 y …d5 forman el muro; …c5 ataca su base."),
        arrows: [...arrows('key', 'c7c5'), ...arrows('threat', 'b4c3')],
        marks: marks('weak', 'c3 d4'),
      },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'guided', line: FRENCH_WINAWER_LINE, notes: FRENCH_WINAWER_NOTES, theirNotes: FRENCH_WINAWER_THEIR_NOTES, text: l("Play the main Nc3 line — the Winawer bargain.", "Juega la línea principal con Cc3: el trueque Winawer.") },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: FRENCH_WINAWER_LINE, notes: FRENCH_WINAWER_NOTES, theirNotes: FRENCH_WINAWER_THEIR_NOTES, text: l('Now rebuild the Winawer setup from memory.', 'Ahora reconstruye la estructura Winawer de memoria.') },
      
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'guided', line: FRENCH_TARRASCH_LINE, notes: FRENCH_TARRASCH_NOTES, theirNotes: FRENCH_TARRASCH_THEIR_NOTES, text: l("White chooses the Tarrasch.", "Las blancas eligen la Tarrasch.") },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: FRENCH_TARRASCH_LINE, notes: FRENCH_TARRASCH_NOTES, theirNotes: FRENCH_TARRASCH_THEIR_NOTES, text: l('The Tarrasch setup from memory.', 'La estructura contra la Tarrasch, de memoria.') },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: FRENCH_ADVANCE_LINE, notes: FRENCH_ADVANCE_NOTES, theirNotes: FRENCH_ADVANCE_THEIR_NOTES, text: l("White grabs space with the Advance.", "Las blancas ganan espacio con el Avance.") },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: FRENCH_EXCHANGE_LINE, notes: FRENCH_EXCHANGE_NOTES, theirNotes: FRENCH_EXCHANGE_THEIR_NOTES, text: l('White exchanges. From memory: symmetry does not mean passivity.', 'Las blancas cambian. De memoria: la simetría no significa pasividad.') },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: FRENCH_NE2_LINE, notes: FRENCH_NE2_NOTES, theirNotes: FRENCH_NE2_THEIR_NOTES, text: l("White tries the Ne2 Winawer.", "Las blancas prueban la Winawer con Ce2.") },
      {
        kind: 'concept',
        fen: after(FRENCH_WINAWER_LINE),
          before: lastMoveOf(FRENCH_WINAWER_LINE),
        text: l("…e6, …d5: the wall. …c5 swings the crowbar.", "…e6, …d5: el muro. …c5 hace de palanca."),
        marks: marks('key', 'd5 c5 e6'),
      },
    ],
  },
  {
    id: 'french-1',
    category: 'systems',
    system: 'french',
    level: 2,
    side: 'b',
    title: l('French: solid but cramped', 'Francesa: sólida pero estrecha'),
    intro: l(
      'The French builds a hard central wall, then attacks the base of White’s chain. Learn the wall, the breaks, and the price Black pays: the famous bad bishop.',
      'La Francesa construye un muro central duro y luego ataca la base de la cadena blanca. Aprende el muro, las rupturas y el precio que pagan las negras: el famoso alfil malo.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: START,
          before: START_LAST,
        text: l("…e6 looks quiet, but it is a building block.", "…e6 parece tranquilo, pero es un bloque de construcción."),
        arrows: arrows('key', 'e6d5'),
        marks: marks('key', 'd5'),
      },
      
      {
        kind: 'concept',
        fen: ADVANCE,
          before: ADVANCE_LAST,
        text: l("Every chain has a base — hit the pawn that feeds it at once.", "Toda cadena tiene una base: golpea enseguida al peón que la alimenta."),
        marks: [...marks('weak', 'd4'), ...marks('key', 'e5')],
        arrows: arrows('threat', 'c7c5'),
      },
      {
        kind: 'puzzle',
        fen: ADVANCE,
          before: ADVANCE_LAST,
        text: l("Hit the base of the chain immediately.", "Golpea la base de la cadena de inmediato."),
        moves: uci(ADVANCE, 'c5'),
        why: l(
          '…c5! attacks d4, the pawn feeding e5. If the base disappears or becomes weak, White’s space advantage turns into a target.',
          '¡…c5! ataca d4, el peón que alimenta e5. Si la base desaparece o se debilita, la ventaja de espacio blanca se convierte en un objetivo.',
        ),
        arrows: arrows('key', 'c7c5'),
        marks: marks('weak', 'd4'),
      },
      
      
      
      
      
      {
        kind: 'puzzle',
        fen: FRENCH_QB6_CHOICE,
          before: FRENCH_QB6_CHOICE_LAST,
        text: l("Add the queen to the pressure before continuing development.", "Añade la dama a la presión antes de seguir desarrollando."),
        moves: uci(FRENCH_QB6_CHOICE, 'Qb6'),
        why: l(
          '…Qb6! attacks d4 and b2 at once. The queen is not wandering: it is joining a concrete siege of the pawn chain’s base.',
          '¡…Db6! ataca d4 y b2 a la vez. La dama no está paseando: se une a un asedio concreto de la base de la cadena.',
        ),
        arrows: arrows('threat', 'b6d4 b6b2'),
        marks: marks('weak', 'd4 b2'),
      },
      {
        kind: 'concept',
        fen: after("Qb6 a3 a5 Bd3", FRENCH_QB6_CHOICE),
        text: l(
          "…Qb6! attacks d4 and b2 at once.",
          "¡…Db6! ataca d4 y b2 a la vez.",
        ),
        arrows: arrows('threat', 'b6d4 b6b2'),
        marks: marks('weak', 'd4 b2'),
      },
    ],
  },
  {
    id: 'french-2',
    category: 'systems',
    system: 'french',
    level: 3,
    side: 'b',
    title: l('French: pressure and repair', 'Francesa: presión y reparación'),
    intro: l(
      'The French is not passive defence. Learn the knight route that strangles d4, the second break …f6, and how the Winawer and Exchange structures change the fight.',
      'La Francesa no es defensa pasiva. Aprende la ruta del caballo que estrangula d4, la segunda ruptura …f6 y cómo las estructuras Winawer y de cambio transforman la lucha.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: KNIGHT_ROUTE,
          before: KNIGHT_ROUTE_LAST,
        text: l("The knight on h6 is not lost on the rim.", "El caballo de h6 no está perdido en el borde."),
        arrows: arrows('route', 'h6f5'),
        marks: marks('key', 'f5 d4'),
      },
      {
        kind: 'puzzle',
        fen: KNIGHT_ROUTE,
          before: KNIGHT_ROUTE_LAST,
        text: l("Send the edge knight to its real workplace.", "Envía el caballo del borde a su verdadero lugar de."),
        moves: uci(KNIGHT_ROUTE, 'Nf5'),
        why: l(
          '…Nf5! adds a third attacker to d4 and points at e3 and h4. The knight was not decorating h6 — it was using a staircase.',
          '¡…Cf5! añade un tercer atacante contra d4 y apunta a e3 y h4. El caballo no decoraba h6: estaba usando una escalera.',
        ),
        arrows: arrows('key', 'h6f5 f5d4'),
      },
      
      {
        kind: 'puzzle',
        fen: F6_BREAK,
          before: F6_BREAK_LAST,
        text: l("Now pry off the spearhead of the chain.", "Ahora desprende la punta de lanza de la cadena."),
        moves: uci(F6_BREAK, 'f6'),
        why: l(
          '…f6! attacks e5 directly. Even if White captures, Black’s cramped pieces gain air, the f-file opens, and the proud space advantage starts evaporating.',
          '¡…f6! ataca e5 directamente. Aunque las blancas capturen, tus piezas estrechas respiran, la columna f se abre y la orgullosa ventaja espacial empieza a evaporarse.',
        ),
        arrows: arrows('key', 'f7f6'),
        marks: marks('weak', 'e5'),
      },
      
      
      
      
      
      {
        kind: 'puzzle',
        fen: FRENCH_NF5_CHOICE,
          before: FRENCH_NF5_CHOICE_LAST,
        text: l("Send the edge knight to strangle d4.", "Envía el caballo del borde a estrangular d4."),
        moves: uci(FRENCH_NF5_CHOICE, 'Nf5'),
        why: l(
          '…Nf5! is the destination of the whole route. From f5 the knight attacks d4, coordinates with …Qb6, and turns space into pressure.',
          '¡…Cf5! es el destino de toda la ruta. Desde f5 el caballo ataca d4, se coordina con …Db6 y convierte el espacio en presión.',
        ),
        arrows: arrows('key', 'h6f5 f5d4'),
        marks: marks('key', 'f5 d4'),
      },
      {
        kind: 'concept',
        fen: after("Nf5 Bd3 Nfxd4 Nbd2", FRENCH_NF5_CHOICE),
        text: l(
          "…Nf5! is the destination of the whole route.",
          "¡…Cf5! es el destino de toda la ruta.",
        ),
        arrows: arrows('key', 'h6f5 f5d4'),
        marks: marks('key', 'f5 d4'),
      },
    ],
  },
  {
    id: 'french-3',
    category: 'systems',
    system: 'french',
    level: 4,
    side: 'b',
    title: l('French traps and tactics', 'Trampas y táctica francesas'),
    intro: l(
      'French tactics punish players who grab pawns, attack the king too early, or leave pieces loose inside the chain tension. Calculate first; then the solid wall bites back.',
      'La táctica francesa castiga a quienes toman peones, atacan al rey demasiado pronto o dejan piezas flojas dentro de la tensión de la cadena. Calcula primero; luego el muro sólido muerde.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: ADVANCE_TRAP,
          before: ADVANCE_TRAP_LAST,
        text: l("French traps usually come from the same tension you create.", "Las trampas francesas suelen nacer de la misma tensión que creas."),
        marks: marks('weak', 'd4 e5'),
        arrows: arrows('threat', 'c6d4 b6d4'),
      },
      {
        kind: 'puzzle',
        fen: ADVANCE_TRAP,
          before: ADVANCE_TRAP_LAST,
        text: l("Win the centre pawn.", "Gana el peón central."),
        moves: uci(ADVANCE_TRAP, 'Nxd4 Nxd4 Qxd4'),
        why: l(
          'Nxd4! works because …Bd7 prevents the Bb5+ trick. If White recaptures, Qxd4 leaves Black a clean pawn up — the reward for pressuring the base first.',
          '¡Cxd4! funciona porque …Ad7 evita el truco de Ab5+. Si las blancas recapturan, Dxd4 deja a las negras con un peón limpio de más: premio por presionar primero la base.',
        ),
        arrows: arrows('key', 'c6d4 b6d4'),
        marks: marks('weak', 'd4'),
      },
      {
        kind: 'puzzle',
        fen: TARRASCH_TRAP,
          before: TARRASCH_TRAP_LAST,
        text: l("Use your queen with tempo, then hit both.", "Usa tu dama con tiempo y luego golpea ambos."),
        moves: uci(TARRASCH_TRAP, 'Qa5+ Qd2 Qe5 f3'),
        why: l(
          'Qa5+ forces the bishop back — Qd2 blocks the queen’s road, Qe5 hits both knights, and f3 cannot hold the centre: Black’s pressure is real, about level.',
          'Da5+ obliga al alfil a retroceder: Dd2 bloquea el camino de la dama, De5 golpea ambos caballos y f3 no puede sostener el centro: la presión negra es real, casi igual.',
        ),
        arrows: arrows('key', 'd8a5 a5e5'),
        marks: marks('weak', 'd4 e4'),
      },
      {
        kind: 'puzzle',
        fen: WINAWER_MATE,
          before: WINAWER_MATE_LAST,
        text: l("Punish the greed.", "Castiga la codicia."),
        moves: uci(WINAWER_MATE, 'Nxd4 Qxg7 Nxc2+ Ke2 Qd3'),
        why: l(
          'Nxd4! wins the pawn and lands the knight on c2 with check. While White’s queen eats g7, Qd3 is mate because the king never escaped the centre.',
          '¡Cxd4! gana el peón y coloca el caballo en c2 con jaque. Mientras la dama blanca se come g7, Dd3 es mate porque el rey nunca escapó del centro.',
        ),
        arrows: arrows('key', 'c6d4 d4c2 d8d3'),
        marks: marks('weak', 'e1 c2'),
      },
      {
        kind: 'puzzle',
        fen: RUBINSTEIN_MATE,
          before: RUBINSTEIN_MATE_LAST,
        text: l("Deliver the mate the pin created.", "Da el mate que creó la clavada."),
        moves: uci(RUBINSTEIN_MATE, 'Bb4'),
        why: l(
          'Bb4 is mate. White grabbed pawns and pieces with the knights while the king stayed undeveloped; the bishop check cannot be blocked or met.',
          'Ab4 es mate. Las blancas tomaron peones y piezas con los caballos mientras el rey seguía sin desarrollar; el jaque del alfil no puede taparse ni responderse.',
        ),
        arrows: arrows('key', 'e7b4'),
      },
      {
        kind: 'concept',
        fen: GREEK,
          before: GREEK_LAST,
        text: l("This is the Greek gift danger.", "Este es el peligro del regalo griego."),
        arrows: [...arrows('threat', 'd3h7 g4h5'), ...arrows('threat', 'g1f3')],
        marks: marks('weak', 'h7'),
      },
      {
        kind: 'puzzle',
        fen: GREEK,
          before: GREEK_LAST,
        text: l('Build the firewall before White’s kingside attack starts.', 'Construye el cortafuegos antes de que empiece el ataque blanco.'),
        moves: uci(GREEK, 'f5'),
        why: l("…f5! blocks the bishop’s road to h7 and attacks e5. Even after en passant, Black opens lines for the cramped pieces and keeps enough cover around the king.", "¡…f5! bloquea el camino del alfil a h7 y ataca e5."),
        arrows: arrows('key', 'f7f5'),
        marks: marks('key', 'f5 h7'),
      },
      
      
      {
        kind: 'puzzle',
        fen: GREEK,
          before: GREEK_LAST,
        text: l("Build the firewall, then recapture actively.", "Levanta el cortafuegos y recaptura con actividad."),
        moves: uci(GREEK, 'f5 exf6 Rxf6'),
        why: l(
          '…f5! blocks h7 and challenges e5. After exf6, …Rxf6 activates the rook and keeps the king covered — the practical defence, not just the first move.',
          '¡…f5! bloquea h7 y desafía e5. Tras exf6, …Txf6 activa la torre y mantiene cubierto al rey: la defensa práctica completa, no solo la primera jugada.',
        ),
        arrows: [...arrows('key', 'f7f5'), ...arrows('route', 'f8f6')],
        marks: marks('key', 'f5 f6 h7'),
      },
      {
        kind: 'concept',
        fen: after("f5 exf6 Rxf6 Bg5 Rf7 Qh5", GREEK),
        text: l(
          "…f5! blocks h7 and challenges e5.",
          "¡…f5! bloquea h7 y desafía e5.",
        ),
        arrows: [...arrows('key', 'f7f5'), ...arrows('route', 'f8f6')],
        marks: marks('key', 'f5 f6 h7'),
      },
    ],
  },
]
