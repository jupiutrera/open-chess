import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Learn the Sicilian Defense", Rozman "How to Win at Chess"
// (Najdorf, Alapin and attacking structures), Silman "Reassess Your Chess" (backward pawns
// and support points), and "Openings for Beginners". All teaching text is original.

const START = after('e4 c5')
const START_LAST = lastMoveOf('e4 c5')
const OPEN_OFFER = after('e4 c5 Nf3 d6 d4')
const OPEN_OFFER_LAST = lastMoveOf('e4 c5 Nf3 d6 d4')
const OPEN_TRADE = after('e4 c5 Nf3 d6 d4 cxd4 Nxd4')
const OPEN_TRADE_LAST = lastMoveOf('e4 c5 Nf3 d6 d4 cxd4 Nxd4')
const NAJDORF = after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O')
const NAJDORF_LAST = lastMoveOf('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O')
const D5_BREAK = after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Kh1 Be6 f4 exf4 Bxf4 Nc6 Qd2')
const D5_BREAK_LAST = lastMoveOf('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Kh1 Be6 f4 exf4 Bxf4 Nc6 Qd2')
const QB6 = after('e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 d6 Bc4')
const QB6_LAST = lastMoveOf('e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 d6 Bc4')
const ALAPIN_TRAP = after('e4 c5 c3 d5 exd5 Qxd5 d4 cxd4 cxd4 Nc6 Nf3 Bg4 Nc3')
const ALAPIN_TRAP_LAST = lastMoveOf('e4 c5 c3 d5 exd5 Qxd5 d4 cxd4 cxd4 Nc6 Nf3 Bg4 Nc3')
const ROSSOLIMO = after('e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1 e5 Bxc6 dxc6 Nxe5')
const ROSSOLIMO_LAST = lastMoveOf('e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1 e5 Bxc6 dxc6 Nxe5')
const WING = after('e4 c5 b4 cxb4 a3')
const WING_LAST = lastMoveOf('e4 c5 b4 cxb4 a3')
const DRAGON_SAC = after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 Nc6 Qd2 O-O Bc4 Bd7 O-O-O Qa5 Bb3 Rfc8 h4 Ne5 h5 Nc4 Bxc4 Rxc4 Kb1')
const DRAGON_SAC_LAST = lastMoveOf('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 Nc6 Qd2 O-O Bc4 Bd7 O-O-O Qa5 Bb3 Rfc8 h4 Ne5 h5 Nc4 Bxc4 Rxc4 Kb1')
const QUEEN_TRAP = after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 O-O Be7 Bg5 b5 Bb3 O-O a3 h6 Bh4 Bb7 Re1 Qb6 Nf3 Nbd7 e5 dxe5 Bxf6')
const QUEEN_TRAP_LAST = lastMoveOf('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 O-O Be7 Bg5 b5 Bb3 O-O a3 h6 Bh4 Bb7 Re1 Qb6 Nf3 Nbd7 e5 dxe5 Bxf6')

export const SICILIAN_INFO: SystemInfo = {
  id: 'sicilian',
  side: 'b',
  family: 'vs-e4',
  name: { en: 'Sicilian Defense', es: 'Defensa Siciliana' },
  tagline: {
    en: 'Trade a flank pawn for the centre — then strike back',
    es: 'Cambia un peón de flanco por el centro, y contraataca',
  },
}

const GAME_START = after('')
const GAME_START_LAST = lastMoveOf('')

const OPEN_LINE = 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O'
const ALAPIN_LINE = 'e4 c5 c3 d5 exd5 Qxd5 d4 cxd4 cxd4 Nc6 Nf3 Bg4 Be2 e6 O-O Nf6'
const CLOSED_LINE = 'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6'
const GRAND_PRIX_LINE = 'e4 c5 f4 Nc6 Nf3 g6 Bb5 Bg7 O-O d6'
const MORRA_LINE = 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7'
const MOSCOW_LINE = 'e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6 Re1 Nf6 c3 e6'
const E5_CHOICE = after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2')
const E5_CHOICE_LAST = lastMoveOf('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2')

const C5_NOTE = l(
  'Attack d4 sideways instead of copying e4. Counterplay begins immediately.',
  'Atacas d4 desde el flanco en vez de copiar e4. El contrajuego empieza de inmediato.',
)
const D6_NOTE = l(
  'd6 guards e5 and keeps your position compact before you commit the central pawns.',
  'd6 protege e5 y mantiene tu posición compacta antes de comprometer los peones centrales.',
)

const OPEN_NOTES = {
  1: C5_NOTE,
  3: D6_NOTE,
  5: l('Trade the flank pawn for White’s centre pawn. That bargain is the Sicilian.', 'Cambia el peón lateral por el peón central blanco. Ese trueque es la Siciliana.'),
  7: l('Develop with tempo: the knight attacks e4 and forces White to defend it.', 'Desarrolla con tempo: el caballo ataca e4 y obliga a las blancas a defenderlo.'),
  9: l('a6 keeps pieces off b5 and prepares …b5. This is the Najdorf move.', 'a6 aleja las piezas de b5 y prepara …b5. Esta es la jugada de la Najdorf.'),
  11: l('Kick the d4 knight now. You accept the d5 hole because your pieces become active.', 'Expulsa ya al caballo de d4. Aceptas el hueco de d5 porque tus piezas se activan.'),
  13: l('Develop the bishop and prepare castling; the king must leave the centre.', 'Desarrolla el alfil y prepara el enroque; el rey debe salir del centro.'),
  15: l('Castle before opening tactics. Your rook is ready for the c- or e-file.', 'Enroca antes de abrir la táctica. Tu torre queda lista para la columna c o e.'),
}
const ALAPIN_NOTES = {
  1: C5_NOTE,
  3: l('Strike the centre before c3 and d4 become White’s ideal pawn pair.', 'Golpea el centro antes de que c3 y d4 se conviertan en la pareja ideal blanca.'),
  5: l('Recapture centrally. Your queen is exposed, but White must first develop around it.', 'Recaptura en el centro. Tu dama queda expuesta, pero las blancas primero deben desarrollarse alrededor.'),
  7: l('Remove White’s central pawn before it gives White a space clamp.', 'Elimina el peón central blanco antes de que dé a las blancas una pinza de espacio.'),
  9: l('Develop toward d4 and e5; pressure, not passivity, answers the Alapin.', 'Desarrolla hacia d4 y e5; la respuesta a la Alapin es presión, no pasividad.'),
  11: l('Pin the knight that defends d4. Every piece joins the central fight.', 'Clava al caballo que defiende d4. Cada pieza se une a la lucha central.'),
  13: l('Open the bishop and solidify the centre; your compact structure is healthy.', 'Abre el alfil y solidifica el centro; tu estructura compacta está sana.'),
  15: l('Finish development and add another attacker to the central squares.', 'Termina el desarrollo y añade otro atacante a las casillas centrales.'),
}
const CLOSED_NOTES = {
  1: C5_NOTE,
  3: l('Develop naturally. Without an open c-file yet, piece pressure comes first.', 'Desarrolla con naturalidad. Sin columna c abierta todavía, primero manda la presión de piezas.'),
  5: l('Fianchetto: the bishop will pressure the centre along the long diagonal.', 'Fianchetta: el alfil presionará el centro por la gran diagonal.'),
  7: l('Complete the dark-square setup before choosing a pawn break.', 'Completa la estructura de casillas negras antes de elegir una ruptura de peones.'),
  9: l('Keep the centre compact and prepare …e6, …Nge7 or queenside expansion.', 'Mantén el centro compacto y prepara …e6, …Cge7 o expansión en el flanco de dama.'),
}
const GRAND_PRIX_NOTES = {
  1: C5_NOTE,
  3: l('Develop naturally and cover d4; do not panic because f4 looks aggressive.', 'Desarrolla con naturalidad y controla d4; no entres en pánico porque f4 parezca agresiva.'),
  5: l('Fianchetto before the attack starts. The bishop becomes your defensive backbone.', 'Fianchetta antes de que empiece el ataque. El alfil se vuelve tu columna defensiva.'),
  7: l('Finish the dark-square wall. White’s bishop pin cannot hurt your king yet.', 'Completa el muro de casillas negras. La clavada del alfil aún no daña a tu rey.'),
  9: l('Keep e5 guarded and the centre compact before choosing counterplay.', 'Mantén e5 defendida y el centro compacto antes de elegir el contrajuego.'),
}
const MORRA_NOTES = {
  1: C5_NOTE,
  3: l('Trade the flank pawn for White’s centre pawn. That bargain is the Sicilian.', 'Cambia el peón lateral por el peón central blanco. Ese trueque es la Siciliana.'),
  5: l('Take the pawn, but remember the price: your next moves must be disciplined defence.', 'Toma el peón, pero recuerda el precio: tus próximas jugadas deben ser defensa disciplinada.'),
  7: l('Develop and cover e5; never grab more pawns while White leads in development.', 'Desarrolla y cubre e5; nunca tomes más peones mientras las blancas lideran el desarrollo.'),
  9: l('Build a small centre wall: d6 and …e6 keep White’s pieces out.', 'Construye una pequeña muralla central: d6 y …e6 mantienen fuera a las piezas blancas.'),
  11: l('Complete the wall and open the bishop; development beats greed.', 'Completa la muralla y abre el alfil; el desarrollo vence a la avaricia.'),
  13: l('Attack e4 and bring the king one step closer to castling.', 'Ataca e4 y acerca al rey un paso más al enroque.'),
  15: l('Prepare to castle. Once your king is safe, the extra pawn can matter.', 'Prepara el enroque. Cuando tu rey esté seguro, el peón extra puede importar.'),
}
const MOSCOW_NOTES = {
  1: C5_NOTE,
  3: D6_NOTE,
  5: l('Block the check and invite the bishop trade; development matters more than keeping both bishops.', 'Bloquea el jaque e invita al cambio de alfiles; el desarrollo importa más que conservar ambos alfiles.'),
  7: l('Recapture with the queen: it stays active and does not block your pieces.', 'Recaptura con la dama: queda activa y no bloquea a tus piezas.'),
  9: l('Develop toward d4; the open Sicilian may still arrive on your terms.', 'Desarrolla hacia d4; la Siciliana abierta aún puede llegar en tus términos.'),
  11: l('Attack e4 and finish kingside development before opening the game.', 'Ataca e4 y completa el desarrollo de rey antes de abrir la partida.'),
  13: l('Support a later …d5 and keep the position compact.', 'Apoya un posterior …d5 y mantén la posición compacta.'),
}

const OPEN_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c5 attacks the centre sideways instead of copying it.', 'Las blancas toman el centro y liberan dama y alfil: tu …c5 ataca el centro de lado en vez de copiarlo.'),
  2: l('White develops, preparing d4 to open the centre — your …d6 guards e5 and keeps everything compact.', 'Las blancas desarrollan, preparando d4 para abrir el centro: tu …d6 guarda e5 y mantiene todo compacto.'),
  4: l('White opens the centre while ahead in development — it costs the centre pawn; your …cxd4 makes the Sicilian bargain.', 'Las blancas abren el centro con ventaja de desarrollo; cuesta el peón central: tu …cxd4 firma el trueque siciliano.'),
  6: l('White recaptures, centralising the knight — dominant but kickable; your …Nf6 develops attacking the e4 pawn.', 'Las blancas recapturan, centralizando el caballo; dominante pero expulsable: tu …Cf6 desarrolla atacando el peón e4.'),
  8: l('White defends e4 and develops — solid, unambitious; your …a6 keeps pieces off b5 and prepares …b5.', 'Las blancas defienden e4 y desarrollan; sólidas, sin ambición: tu …a6 aleja las piezas de b5 y prepara …b5.'),
  10: l('White develops modestly, preparing to castle — no aggression; your …e5 kicks the knight before it settles forever.', 'Las blancas desarrollan modestamente, preparando el enroque; sin agresión: tu …e5 expulsa al caballo antes de que se instale para siempre.'),
  12: l('White retreats the knight, conceding central influence — tempo lost; your …Be7 develops and prepares castling.', 'Las blancas retiran el caballo, cediendo influencia central; tiempo perdido: tu …Ae7 desarrolla y prepara el enroque.'),
  14: l('White castles into a balanced middlegame — nothing immediate; your …O-O castles before the tactics begin.', 'Las blancas enrocan hacia un medio juego equilibrado; nada inmediato: tu …O-O enroca antes de que empiece la táctica.'),
}

const ALAPIN_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c5 attacks the centre sideways instead of copying it.', 'Las blancas toman el centro y liberan dama y alfil: tu …c5 ataca el centro de lado en vez de copiarlo.'),
  2: l("White prepares d4 for the ideal pawn centre, it costs a tempo and blocks the knight.", "Las blancas preparan d4 para el centro ideal de peones, cuesta un tiempo y bloquea al caballo."),
  4: l('White exchanges, luring your queen out early — but nothing is developed to attack it; your …Qxd5 recaptures centrally.', 'Las blancas cambian, atrayendo a tu dama temprano, pero nada está desarrollado para atacarla: tu …Dxd5 recaptura en el centro.'),
  6: l('White finally builds the centre — but behind in development; your …cxd4 removes it before the clamp appears.', 'Las blancas por fin construyen el centro, pero van detrás en desarrollo: tu …cxd4 lo elimina antes de que aparezca la pinza.'),
  8: l('White recaptures, keeping one central pawn — but d4 becomes a target; your …Nc6 develops attacking it.', 'Las blancas recapturan, conservando un peón central, pero d4 se vuelve objetivo: tu …Cc6 desarrolla atacándolo.'),
  10: l('White develops, forced to defend d4 — passive necessity; your …Bg4 pins the defender.', 'Las blancas desarrollan, obligadas a defender d4; necesidad pasiva: tu …Ag4 clava al defensor.'),
  12: l('White develops quietly, still nursing d4 — slow; your …e6 opens the bishop and solidifies your compact centre.', 'Las blancas desarrollan en calma, aún cuidando d4; lentas: tu …e6 abre el alfil y solidifica tu centro compacto.'),
  14: l('White castles, development nearly level — no attack exists; your …Nf6 finishes development with central pressure.', 'Las blancas enrocan, desarrollo casi igualado; no existe ataque: tu …Cf6 completa el desarrollo con presión central.'),
}

const CLOSED_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c5 attacks the centre sideways instead of copying it.', 'Las blancas toman el centro y liberan dama y alfil: tu …c5 ataca el centro de lado en vez de copiarlo.'),
  2: l('White refuses the open fight, keeping the centre closed — it concedes the initiative; your …Nc6 develops naturally, unbothered.', 'Las blancas rechazan la lucha abierta y mantienen el centro cerrado; ceden la iniciativa: tu …Cc6 desarrolla natural, sin molestias.'),
  4: l('White prepares a slow fianchetto — zero central pressure; your …g6 mirrors it, pressuring the centre long-term.', 'Las blancas preparan un fianchetto lento; cero presión central: tu …g6 lo copia, presionando el centro a largo plazo.'),
  6: l('White completes the fianchetto, eyeing the long diagonal — still nothing in the centre; your …Bg7 finishes the dark-square setup.', 'Las blancas completan el fianchetto, mirando la gran diagonal; aún nada en el centro: tu …Ag7 completa la estructura de casillas negras.'),
  8: l('White solidifies behind a house of pawns — passive; your …d6 keeps the centre compact before choosing a break.', 'Las blancas se solidifican tras una casita de peones; pasivas: tu …d6 mantiene el centro compacto antes de elegir una ruptura.'),
}

const GRAND_PRIX_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c5 attacks the centre sideways instead of copying it.', 'Las blancas toman el centro y liberan dama y alfil: tu …c5 ataca el centro de lado en vez de copiarlo.'),
  2: l("White announces a kingside pawn storm, but weakens the king and ignores the centre, your …Nc6 develops calmly, covering d4.", "Las blancas anuncian una tormenta de peones en el rey, pero debilitan su rey e ignoran el centro."),
  4: l('White develops, preparing the attack — nothing immediate; your …g6 builds the fianchetto wall before the storm.', 'Las blancas desarrollan, preparando el ataque; nada inmediato: tu …g6 construye el muro del fianchetto antes de la tormenta.'),
  6: l("White pins the knight, planning to wreck your structure, the pin cannot hurt yet, your …Bg7 completes the dark-square wall.", "Las blancas clavan al caballo, planeando arruinar tu estructura, la clavada aún no puede dañar."),
  8: l('White castles before launching the pawn storm — still slow; your …d6 keeps e5 guarded and the centre compact.', 'Las blancas enrocan antes de lanzar la tormenta de peones; aún lento: tu …d6 mantiene e5 guardada y el centro compacto.'),
}

const MORRA_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c5 attacks the centre sideways instead of copying it.', 'Las blancas toman el centro y liberan dama y alfil: tu …c5 ataca el centro de lado en vez de copiarlo.'),
  2: l('White offers a pawn for rapid development — the Morra gamble; your …cxd4 accepts, knowing defence must be disciplined.', 'Las blancas ofrecen un peón por desarrollo rápido; la apuesta Morra: tu …cxd4 acepta, sabiendo que la defensa exige disciplina.'),
  4: l("White offers a second pawn for a huge development lead, pure gambling.", "Las blancas ofrecen un segundo peón por una gran ventaja de desarrollo, puro juego."),
  6: l('White recaptures, knights flying out — the compensation is real; your …Nc6 develops and covers the e5 square.', 'Las blancas recapturan, caballos volando; la compensación es real: tu …Cc6 desarrolla y cubre la casilla e5.'),
  8: l('White develops both knights, the lead growing — dangerous if you sleep; your …d6 builds the small centre wall.', 'Las blancas desarrollan ambos caballos, la ventaja crece; peligroso si duermes: tu …d6 construye la pequeña muralla central.'),
  10: l('White aims the bishop at f7, the classic gambit threat — your …e6 completes the wall and blocks the diagonal.', 'Las blancas apuntan el alfil a f7, la clásica amenaza de gambito: tu …e6 completa la muralla y bloquea la diagonal.'),
  12: l('White castles, fully mobilised — threats everywhere; your …Nf6 attacks e4 and brings the king nearer castling.', 'Las blancas enrocan, totalmente movilizadas; amenazas por todas partes: tu …Cf6 ataca e4 y acerca al rey al enroque.'),
  14: l("White masses pieces for central pressure, but the attack is running out of steam.", "Las blancas amontonan piezas para presión central, pero el ataque se queda sin fuelle."),
}

const MOSCOW_THEIR_NOTES = {
  0: l('White claims the centre, freeing queen and bishop — your …c5 attacks the centre sideways instead of copying it.', 'Las blancas toman el centro y liberan dama y alfil: tu …c5 ataca el centro de lado en vez de copiarlo.'),
  2: l('White develops, preparing d4 to open the centre — your …d6 guards e5 and keeps everything compact.', 'Las blancas desarrollan, preparando d4 para abrir el centro: tu …d6 guarda e5 y mantiene todo compacto.'),
  4: l("White checks, forcing a response, but offers a bishop trade instead of a fight.", "Las blancas dan jaque, forzando respuesta, pero ofrecen cambio de alfiles en vez de lucha."),
  6: l('White exchanges, surrendering the bishop pair for speed — your …Qxd7 recaptures actively, unblocking your pieces.', 'Las blancas cambian, entregando la pareja de alfiles por velocidad: tu …Dxd7 recaptura activa, desbloqueando tus piezas.'),
  8: l('White castles fast, ahead in development — but with no targets; your …Nc6 develops toward the centre.', 'Las blancas enrocan rápido, por delante en desarrollo, pero sin objetivos: tu …Cc6 desarrolla hacia el centro.'),
  10: l('White overprotects e4, preparing central play — slow; your …Nf6 attacks e4 and finishes kingside development.', 'Las blancas sobreprotegen e4, preparando juego central; lentas: tu …Cf6 ataca e4 y completa el desarrollo de rey.'),
  12: l('White prepares d4 with pawn support — a tempo spent quietly; your …e6 keeps it compact, backing a later …d5.', 'Las blancas preparan d4 con apoyo de peón; un tiempo gastado en calma: tu …e6 lo mantiene compacto, apoyando un …d5 posterior.'),
}



const SICILIAN_SETUP: Lesson = {
  id: 'sicilian-setup',
  category: 'systems',
  system: 'sicilian',
  level: 1,
  side: 'b',
  title: l('Build the Sicilian from move one', 'Construye la Siciliana desde la primera jugada'),
  intro: l(
    'The Sicilian is not one memorised branch. You will play one consistent …d6 and Najdorf-flavoured repertoire by hand: first guided, then from memory, then against every common anti-Sicilian.',
    'La Siciliana no es una sola variante memorizada. Jugarás a mano un repertorio coherente con …d6 y sabor Najdorf: primero guiado, luego de memoria y después contra cada antisiciliana común.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(OPEN_LINE),
          before: lastMoveOf(OPEN_LINE),
      text: l("Trade a flank pawn for the centre — counterplay, not symmetry.", "Cambia un peón de flanco por el centro: contraataque, no simetría."),
      marks: marks('key', 'd6 e5 c5'),
    },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'guided', line: OPEN_LINE, notes: OPEN_NOTES, theirNotes: OPEN_THEIR_NOTES, text: l("Play the Open Sicilian setup.", "Juega la estructura de la Siciliana abierta.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: OPEN_LINE, notes: OPEN_NOTES, theirNotes: OPEN_THEIR_NOTES, text: l('Now the same Open Sicilian from memory.', 'Ahora la misma Siciliana abierta de memoria.') },
    
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'guided', line: ALAPIN_LINE, notes: ALAPIN_NOTES, theirNotes: ALAPIN_THEIR_NOTES, text: l("White chooses the Alapin.", "Las blancas eligen la Alapin.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: ALAPIN_LINE, notes: ALAPIN_NOTES, theirNotes: ALAPIN_THEIR_NOTES, text: l('The Alapin answer from memory.', 'La respuesta a la Alapin de memoria.') },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: CLOSED_LINE, notes: CLOSED_NOTES, theirNotes: CLOSED_THEIR_NOTES, text: l("White closes the Sicilian with 2.Nc3.", "Las blancas cierran la Siciliana con 2.Cc3.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: GRAND_PRIX_LINE, notes: GRAND_PRIX_NOTES, theirNotes: GRAND_PRIX_THEIR_NOTES, text: l("White plays the Grand Prix with f4.", "Las blancas juegan el Gran Prix con f4.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: MORRA_LINE, notes: MORRA_NOTES, theirNotes: MORRA_THEIR_NOTES, text: l("White gambits a pawn with the Smith-Morra.", "Las blancas gambetan un peón con la Smith-Morra.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: MOSCOW_LINE, notes: MOSCOW_NOTES, theirNotes: MOSCOW_THEIR_NOTES, text: l("White checks with the Moscow.", "Las blancas dan jaque con la Moscú.") },
    {
      kind: 'concept',
      fen: after(OPEN_LINE),
          before: lastMoveOf(OPEN_LINE),
      text: l("Compact centre, fast development, pressure on d4 — every time.", "Centro compacto, desarrollo rápido, presión en d4: siempre."),
      marks: marks('key', 'd6 e5 c5'),
    },
  ],
}

export const SICILIAN: Lesson[] = [
  SICILIAN_SETUP,
  {
    id: 'sicilian-1',
    category: 'systems',
    system: 'sicilian',
    level: 2,
    side: 'b',
    title: l('Sicilian: fight without copying', 'Siciliana: luchar sin copiar'),
    intro: l(
      'The Sicilian starts an uneven fight on move one. Learn what the c-pawn really buys, what the Open Sicilian means, and how to answer White’s quieter anti-Sicilians.',
      'La Siciliana empieza una lucha desigual desde la primera jugada. Aprende qué compra realmente el peón c, qué significa la Siciliana abierta y cómo responder a las antisicilianas tranquilas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: START,
          before: START_LAST,
        text: l("…c5 attacks d4 sideways — asymmetry, not copying.", "…c5 ataca d4 desde el flanco: asimetría, no copia."),
        arrows: arrows('threat', 'c5d4'),
        marks: marks('key', 'd4'),
      },
      
      {
        kind: 'puzzle',
        fen: OPEN_OFFER,
          before: OPEN_OFFER_LAST,
        text: l("Take it.", "Las blancas ofrecen el cambio central que define la Siciliana."),
        moves: uci(OPEN_OFFER, 'cxd4'),
        why: l(
          'This is the bargain: your c-pawn disappears, but so does White’s d-pawn. You get a half-open c-file and keep two central pawns against White’s one.',
          'Este es el trato: tu peón c desaparece, pero también el peón d blanco. Obtienes la columna c semiabierta y conservas dos peones centrales contra uno.',
        ),
        arrows: arrows('key', 'c5d4'),
        marks: marks('key', 'c5 d4'),
      },
      
      
      
      
      
      
      
      {
        kind: 'puzzle',
        fen: OPEN_TRADE,
          before: OPEN_TRADE_LAST,
        text: l("Develop with tempo. Attack the pawn White must now defend.", "Ataca el peón que las blancas ahora deben defender."),
        moves: uci(OPEN_TRADE, 'Nf6'),
        why: l(
          '…Nf6! develops a piece and attacks e4. White’s lead in development shrinks because the next move is spent defending, not attacking.',
          '¡…Cf6! desarrolla una pieza y ataca e4. La ventaja de desarrollo blanca se reduce porque la próxima jugada se gasta defendiendo, no atacando.',
        ),
        arrows: arrows('threat', 'f6e4'),
        marks: marks('key', 'e4'),
      },
      {
        kind: 'concept',
        fen: after("Nf6 Nc3 a6 f3", OPEN_TRADE),
        text: l(
          "…Nf6! develops a piece and attacks e4.",
          "¡…Cf6! desarrolla una pieza y ataca e4.",
        ),
        arrows: arrows('threat', 'f6e4'),
        marks: marks('key', 'e4'),
      },
    ],
  },
  {
    id: 'sicilian-2',
    category: 'systems',
    system: 'sicilian',
    level: 3,
    side: 'b',
    title: l('Sicilian: the freeing break', 'Siciliana: la ruptura liberadora'),
    intro: l(
      'Sicilian middlegames are about timing. Learn what …a6 and …e5 really do, why the c-file becomes a race weapon, and when the …d5 break changes everything.',
      'Los medios juegos sicilianos dependen del momento. Aprende qué hacen realmente …a6 y …e5, por qué la columna c se vuelve un arma de carrera y cuándo la ruptura …d5 lo cambia todo.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: NAJDORF,
          before: NAJDORF_LAST,
        text: l("Little …a6, huge job: control b5, prepare …b5.", "Pequeño …a6, gran trabajo: controla b5, prepara …b5."),
        marks: marks('key', 'a6 b5'),
        arrows: arrows('plan', 'b7b5'),
      },
      
      
      
      
      {
        kind: 'puzzle',
        fen: D5_BREAK,
          before: D5_BREAK_LAST,
        text: l("Find the jailbreak.", "Encuentra la evasión."),
        moves: uci(D5_BREAK, 'd5'),
        why: l("…d5! erases the backward pawn, opens your bishops, and challenges e4 before White can clamp d5. Timing is everything: too early, the same move just loses a pawn.", "¡…d5! borra el peón atrasado, abre tus alfiles y desafía e4 antes de que las blancas controlen d5."),
        arrows: arrows('key', 'd6d5'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: QB6,
          before: QB6_LAST,
        text: l("Use the queen to attack both.", "Usa la dama para atacar ambos."),
        moves: uci(QB6, 'Qb6'),
        why: l("…Qb6! attacks d4 and b2. This is not a cheap trick by itself: it forces White to solve two problems and often costs the move Nb3 or another tempo.", "¡…Db6! ataca d4 y b2."),
        arrows: arrows('threat', 'b6d4 b6b2'),
        marks: marks('weak', 'b2 d4'),
      },
      
      
      {
        kind: 'puzzle',
        fen: E5_CHOICE,
          before: E5_CHOICE_LAST,
        text: l("Kick it before it settles forever.", "Expúlsalo antes de que se instale para siempre."),
        moves: uci(E5_CHOICE, 'e5'),
        why: l(
          '…e5! drives the knight away and gives your pieces room. The d5 hole is real, but active play and the later …d5 break are the compensation.',
          '¡…e5! expulsa al caballo y da espacio a tus piezas. El hueco de d5 es real, pero el juego activo y la posterior ruptura …d5 son la compensación.',
        ),
        arrows: arrows('key', 'e7e5'),
        marks: marks('weak', 'd5'),
      },
      {
        kind: 'concept',
        fen: after("e5 Nb3 Be7 Be3", E5_CHOICE),
        text: l(
          "…e5! drives the knight away and gives your pieces room.",
          "¡…e5! expulsa al caballo y da espacio a tus piezas.",
        ),
        arrows: arrows('key', 'e7e5'),
        marks: marks('weak', 'd5'),
      },
    ],
  },
  {
    id: 'sicilian-3',
    category: 'systems',
    system: 'sicilian',
    level: 4,
    side: 'b',
    title: l('Sicilian traps and counterpunches', 'Trampas y contragolpes sicilianos'),
    intro: l(
      'The Sicilian punishes greed at speed. These tactics come straight from its structures: loose knights, the e4-pawn, the c-file, and White’s king behind c3.',
      'La Siciliana castiga la avaricia a toda velocidad. Estas tácticas nacen de sus estructuras: caballos flojos, el peón e4, la columna c y el rey blanco detrás de c3.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: DRAGON_SAC,
          before: DRAGON_SAC_LAST,
        text: l("Most Sicilian traps punish greed.", "La mayoría de las trampas sicilianas castigan la avaricia."),
        marks: marks('weak', 'c3 b2'),
        arrows: arrows('route', 'a5c3 c4c3'),
      },
      {
        kind: 'puzzle',
        fen: ALAPIN_TRAP,
          before: ALAPIN_TRAP_LAST,
        text: l("Take the loose knight first.", "Toma primero el caballo flojo."),
        moves: uci(ALAPIN_TRAP, 'Bxf3 Nxd5 Bxd1'),
        why: l("Bxf3! removes the knight. If White greedily takes your queen, Bxd1 takes theirs first; Black emerges with an extra minor piece. Loose queens need loose-piece awareness.", "¡Axf3! elimina el caballo. Si las blancas toman tu dama con avaricia, Axd1 toma primero la suya; las negras quedan con pieza menor de más."),
        arrows: arrows('key', 'g4f3 f3d1'),
      },
      {
        kind: 'puzzle',
        fen: ROSSOLIMO,
          before: ROSSOLIMO_LAST,
        text: l("Show why greed loses.", "Muestra por qué la avaricia pierde."),
        moves: uci(ROSSOLIMO, 'Bxe5'),
        why: l(
          'The fianchetto bishop was already watching e5. White’s knight captured a pawn but had no defender, so Black simply wins a piece.',
          'El alfil fianchettado ya vigilaba e5. El caballo blanco capturó un peón pero no tenía defensor, así que las negras simplemente ganan una pieza.',
        ),
        arrows: arrows('key', 'g7e5'),
        marks: marks('weak', 'e5'),
      },
      {
        kind: 'puzzle',
        fen: WING,
          before: WING_LAST,
        text: l("Answer flank play with the centre.", "Responde al juego lateral con el centro."),
        moves: uci(WING, 'd5'),
        why: l(
          '…d5! is the punishment. White is spending moves on the rim, so you open the centre before the queenside pawns become a real attack.',
          '¡…d5! es el castigo. Las blancas gastan tiempos en el borde, así que abres el centro antes de que los peones de dama se vuelvan un ataque real.',
        ),
        arrows: arrows('key', 'd7d5'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: DRAGON_SAC,
          before: DRAGON_SAC_LAST,
        text: l("Rip the wall open with the Dragon exchange sacrifice.", "Rompe el muro con el sacrificio de calidad."),
        moves: uci(DRAGON_SAC, 'Rxc3'),
        why: l(
          'Rxc3! gives rook for knight, but bxc3 leaves White’s king facing your queen and rooks on broken pawns. In the Dragon this is a plan, not a random sacrifice.',
          '¡Txc3! entrega torre por caballo, pero bxc3 deja al rey blanco frente a tu dama y torres con peones rotos. En la Dragón es un plan, no un sacrificio aleatorio.',
        ),
        arrows: arrows('key', 'c4c3'),
        marks: marks('weak', 'c3 b2 a3'),
      },
      {
        kind: 'puzzle',
        fen: QUEEN_TRAP,
          before: QUEEN_TRAP_LAST,
        text: l("First take the bishop, then chase the greedy queen.", "Toma primero el alfil, luego persigue a la dama."),
        moves: uci(QUEEN_TRAP, 'Bxf6 Qxd7 Rfd8'),
        why: l("Bxf6! is a queen trap. If Qxd7, Rfd8 pins the queen to the d-file; the escape squares are covered by Black’s pieces, and White must pay heavily to save her.", "¡Axf6! es una trampa de dama."),
        arrows: arrows('key', 'e7f6 f8d8'),
        marks: marks('weak', 'd7'),
      },
      
      
      {
        kind: 'puzzle',
        fen: after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 O-O Be7 Bg5'),
          before: lastMoveOf('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 O-O Be7 Bg5'),
        text: l("Expand with tempo before castling.", "Expándete con tempo antes de enrocar."),
        moves: uci(after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 O-O Be7 Bg5'), 'b5'),
        why: l(
          '…b5! gains space and hits the bishop before White completes the attacking setup. In the Sicilian, queenside expansion is often a tactical move.',
          '¡…b5! gana espacio y golpea al alfil antes de que las blancas completen el ataque. En la Siciliana, la expansión de dama suele ser una jugada táctica.',
        ),
        arrows: arrows('key', 'b7b5'),
        marks: marks('key', 'b5'),
      },
      {
        kind: 'concept',
        fen: after("b5 Bd3 h6 Bd2", after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 O-O Be7 Bg5')),
        text: l(
          "…b5! gains space and hits the bishop before White completes the attacking setup.",
          "¡…b5! gana espacio y golpea al alfil antes de que las blancas completen el ataque.",
        ),
        arrows: arrows('key', 'b7b5'),
        marks: marks('key', 'b5'),
      },
    ],
  },
]
