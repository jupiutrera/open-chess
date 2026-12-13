import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Jouni Yrjölä & Jussi Tella, An Explosive Chess Opening Repertoire
// for Black (Pirc chapters, including the Austrian Attack with ...c5 and the 1.d4 d6 2.c4 e5 idea).
// All teaching text is original.

export const PIRC_INFO: SystemInfo = {
  id: 'pirc',
  side: 'b',
  family: 'vs-e4',
  name: { en: 'Pirc Defence', es: 'Defensa Pirc' },
  tagline: { en: 'Give White the centre — then burn it down', es: 'Cede el centro a las blancas y luego incéndialo' },
}

const AUSTRIAN_B5 = after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 d5 O-O Bc4')
const AUSTRIAN_B5_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 d5 O-O Bc4')
const AUSTRIAN_LINE = after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5 Qa5 Bd3 Qxc5 Qe2 Bg4 Be3 Qa5 O-O Nc6')
const AUSTRIAN_LINE_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5 Qa5 Bd3 Qxc5 Qe2 Bg4 Be3 Qa5 O-O Nc6')
const AUSTRIAN_H3 = after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5 Qa5 Bd3 Qxc5 Qe2 Bg4 Be3 Qa5 O-O Nc6 h3')
const AUSTRIAN_H3_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5 Qa5 Bd3 Qxc5 Qe2 Bg4 Be3 Qa5 O-O Nc6 h3')
const H3_BREAK = after('e4 d6 d4 Nf6 Nc3 g6 h3 Bg7 Be3 c6 a4 O-O Nf3 d5 e5 Ne4 Nxe4 dxe4 Ng5')
const H3_BREAK_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 h3 Bg7 Be3 c6 a4 O-O Nf3 d5 e5 Ne4 Nxe4 dxe4 Ng5')
const AUSTRIAN_TRAP = after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 Bb5+ Bd7 e5 Ng4 e6 fxe6 Ng5')
const AUSTRIAN_TRAP_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 Bb5+ Bd7 e5 Ng4 e6 fxe6 Ng5')
const OVERPUSH = after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5 Qa5 Bd3 Qxc5 Qe2 Bg4 Be3 Qa5 O-O Nc6 h3 Bxf3 Qxf3 O-O e5')
const OVERPUSH_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5 Qa5 Bd3 Qxc5 Qe2 Bg4 Be3 Qa5 O-O Nc6 h3 Bxf3 Qxf3 O-O e5')
const ENDGAME_TRICK = after('e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be3 O-O Qd2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5')
const ENDGAME_TRICK_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be3 O-O Qd2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5')
const BH6_TRAP = after('e4 d6 d4 Nf6 Nc3 g6 Be3 c6 Qd2 b5 Bh6')
const BH6_TRAP_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 Be3 c6 Qd2 b5 Bh6')

const GAME_START = after('')
const GAME_START_LAST = lastMoveOf('')

const CLASSICAL_WALK = 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O Bg4 Be3 Nc6 Qd2 e5'
const AUSTRIAN_WALK = 'e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5 Qa5 Bd3 Qxc5 Qe2 Bg4'
const FIANCHETTO_WALK = 'e4 d6 d4 Nf6 Nc3 g6 g3 Bg7 Bg2 O-O Nge2 e5'
const H3_WALK = 'e4 d6 d4 Nf6 Nc3 g6 h3 Bg7 Be3 c6 a4 O-O Nf3 d5'
const ATTACK150_WALK = 'e4 d6 d4 Nf6 Nc3 g6 Be3 c6 Qd2 b5 f3 Bg7'
const CLASSICAL_CHOICE = after('e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O')
const CLASSICAL_CHOICE_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O')
const AUSTRIAN_QA5 = after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5')
const AUSTRIAN_QA5_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 c5 dxc5')
const H3_CHOICE = after('e4 d6 d4 Nf6 Nc3 g6 h3 Bg7 Be3 c6 a4 O-O Nf3')
const H3_CHOICE_LAST = lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 h3 Bg7 Be3 c6 a4 O-O Nf3')

const D6_NOTE = l(
  'Keep the first move flexible. You will counter White’s centre after it shows its shape.',
  'Mantén flexible la primera jugada. Contraatacarás el centro blanco cuando muestre su forma.',
)
const NF6_NOTE = l(
  'Attack e4 immediately and make White defend it before building freely.',
  'Ataca e4 de inmediato y obliga a las blancas a defenderlo antes de construir libremente.',
)
const G6_NOTE = l(
  'Prepare the fianchetto; your bishop will pressure the dark squares and the centre.',
  'Prepara el fianchetto; tu alfil presionará las casillas negras y el centro.',
)
const BG7_NOTE = l(
  'Put the bishop on the long diagonal before committing your central pawns.',
  'Coloca el alfil en la gran diagonal antes de comprometer tus peones centrales.',
)

const CLASSICAL_NOTES = {
  1: D6_NOTE,
  3: NF6_NOTE,
  5: G6_NOTE,
  7: BG7_NOTE,
  9: l('Castle early in the Classical line; a safe king lets you strike the centre.', 'Enroca pronto en la línea clásica; un rey seguro te permite golpear el centro.'),
  11: l('Pin the knight and increase the pressure on d4.', 'Clava al caballo y aumenta la presión sobre d4.'),
  13: l('Add a second attacker to d4; the centre becomes a target, not a monument.', 'Añade un segundo atacante a d4; el centro se vuelve objetivo, no monumento.'),
  15: l('Challenge the centre now that your pieces are developed. This is the Pirc counterpunch.', 'Desafía el centro ahora que tus piezas están desarrolladas. Este es el contragolpe de la Pirc.'),
}
const AUSTRIAN_NOTES = {
  1: D6_NOTE,
  3: NF6_NOTE,
  5: G6_NOTE,
  7: BG7_NOTE,
  9: l('Hit the base of the pawn chain before f4–f5 and e4–e5 become permanent.', 'Golpea la base de la cadena antes de que f4–f5 y e4–e5 se vuelvan permanentes.'),
  11: l('Attack c5 and pin the recapture; do not panic about the pawn.', 'Ataca c5 y clava la recaptura; no entres en pánico por el peón.'),
  13: l('Recover the pawn with activity; your queen is central but hard to chase.', 'Recupera el peón con actividad; tu dama está central pero es difícil de expulsar.'),
  15: l('Pin another defender of the centre and keep asking questions.', 'Clava otro defensor del centro y sigue haciendo preguntas.'),
}
const ATTACK150_NOTES = {
  1: D6_NOTE,
  3: NF6_NOTE,
  5: G6_NOTE,
  7: l('Keep the centre flexible and prepare …b5 before committing the king.', 'Mantén flexible el centro y prepara …b5 antes de comprometer al rey.'),
  9: l('Expand with tempo ideas: …b4 will chase the knight defending e4.', 'Expándete con ideas de tempo: …b4 expulsará al caballo que defiende e4.'),
  11: l('Finish the fianchetto before castling into White’s attacking setup.', 'Completa el fianchetto antes de enrocar dentro del esquema de ataque blanco.'),
}
const FIANCHETTO_NOTES = {
  1: D6_NOTE,
  3: NF6_NOTE,
  5: G6_NOTE,
  7: BG7_NOTE,
  9: l('Castle before counterplay; against a fianchetto, development speed matters most.', 'Enroca antes del contrajuego; contra un fianchetto, la velocidad de desarrollo es lo principal.'),
  11: l('Strike the centre while White’s knights lack their usual f3 square.', 'Golpea el centro mientras los caballos blancos carecen de su casilla habitual f3.'),
}
const H3_NOTES = {
  1: D6_NOTE,
  3: NF6_NOTE,
  5: G6_NOTE,
  7: BG7_NOTE,
  9: l('Keep a foothold for …d5 or …b5 while White spends time on h3 and a4.', 'Mantén apoyo para …d5 o …b5 mientras las blancas gastan tiempos en h3 y a4.'),
  11: l('Castle first; the counterstrike is stronger when your king is safe.', 'Enroca primero; el contragolpe es más fuerte cuando tu rey está seguro.'),
  13: l('Challenge the centre before White’s quiet space advantage becomes permanent.', 'Desafía el centro antes de que la tranquila ventaja de espacio blanca se vuelva permanente.'),
}

const PIRC_OPENING_THEIR_NOTES = {
  0: l("White takes the centre and opens lines for development, but the pawn can be attacked.", "Las blancas toman el centro y abren líneas para el desarrollo, pero el peón puede ser atacado."),
  2: l(
    'White builds a two-pawn centre and craves space, but both pawns are fixed targets. You answer …Nf6, attacking e4.',
    'Las blancas construyen un centro de dos peones y ansían espacio, pero ambos peones son objetivos fijos. Respondes …Nf6, atacando e4.',
  ),
  4: l(
    'White defends e4 and develops, but blocks the c-pawn while the knight remains. You answer …g6, keeping the centre fluid.',
    'Las blancas defienden e4 y desarrollan, pero bloquean el peón c mientras el caballo permanece. Respondes …g6, manteniendo el centro fluido.',
  ),
}

const CLASSICAL_THEIR_NOTES = {
  ...PIRC_OPENING_THEIR_NOTES,
  6: l("White develops and guards d4, but commits the knight before choosing a pawn break.", "Las blancas desarrollan y protegen d4, pero comprometen el caballo antes de elegir una ruptura de peones."),
  8: l(
    'White prepares safe castling and keeps options flexible, but the setup is slow. You castle before central tension explodes.',
    'Las blancas preparan un enroque seguro y mantienen opciones flexibles, pero la formación es lenta. Te enrocas antes de que estalle la tensión central.',
  ),
  10: l("White secures the king and connects the rooks, but spends a tempo not expanding.", "Las blancas aseguran al rey y conectan las torres, pero gastan un tiempo sin expandirse."),
  12: l(
    'White reinforces d4 and connects the pieces, but blocks the e-pawn’s advance. You answer …Nc6 and attack d4 again.',
    'Las blancas refuerzan d4 y conectan las piezas, pero bloquean el avance del peón e. Respondes …Nc6 y atacas d4 de nuevo.',
  ),
  14: l(
    'White connects the rooks and supports Bh6 ideas, but leaves d4 statically defended. You answer …e5, the central counterpunch.',
    'Las blancas conectan las torres y apoyan ideas de Bh6, pero dejan d4 defendida estáticamente. Respondes …e5, el contragolpe central.',
  ),
}

const AUSTRIAN_THEIR_NOTES = {
  ...PIRC_OPENING_THEIR_NOTES,
  6: l("White grabs maximum space and prepares e5, but the advanced chain becomes a target.", "Las blancas toman el máximo espacio y preparan e5, pero la cadena avanzada se convierte en objetivo."),
  8: l(
    'White develops and supports e5, but leaves d4 dependent on pieces. You answer …c5 before the chain hardens.',
    'Las blancas desarrollan y apoyan e5, pero dejan d4 dependiendo de las piezas. Respondes …c5 antes de que la cadena se endurezca.',
  ),
  10: l("White releases central tension and wins a temporary pawn, but opens lines into the centre.", "Las blancas liberan la tensión central y ganan un peón temporal, pero abren líneas hacia el centro."),
  12: l(
    'White develops actively and shelters the king, but leaves the extra pawn undefended. You answer …Qxc5 and recover it.',
    'Las blancas desarrollan activamente y resguardan al rey, pero dejan el peón extra indefenso. Respondes …Qxc5 y lo recuperas.',
  ),
  14: l(
    'White overprotects e4 and prepares to castle, but passes the initiative back. You answer …Bg4 and pin another defender.',
    'Las blancas sobreprotegen e4 y preparan el enroque, pero devuelven la iniciativa. Respondes …Bg4 y clavas a otro defensor.',
  ),
}

const ATTACK150_THEIR_NOTES = {
  ...PIRC_OPENING_THEIR_NOTES,
  6: l(
    'White develops toward Bh6 and supports the centre, but reveals the attacking plan early. You answer …c6 and stay flexible.',
    'Las blancas desarrollan hacia Bh6 y apoyan el centro, pero revelan el plan de ataque pronto. Respondes …c6 y mantienes la flexibilidad.',
  ),
  8: l(
    'White connects queen and bishop for Bh6, but leaves the queenside short of defenders. You answer …b5 and expand.',
    'Las blancas conectan dama y alfil para Bh6, pero dejan el flanco de dama con pocos defensores. Respondes …b5 y te expandes.',
  ),
  10: l(
    'White reinforces e4 and restricts …Ng4, but weakens dark squares and delays development. You answer …Bg7 and complete your shell.',
    'Las blancas refuerzan e4 y restringen …Ng4, pero debilitan las casillas negras y retrasan el desarrollo. Respondes …Bg7 y completas tu coraza.',
  ),
}

const FIANCHETTO_THEIR_NOTES = {
  ...PIRC_OPENING_THEIR_NOTES,
  6: l(
    'White copies the fianchetto and aims for a solid shell, but cedes time and central ambition. You answer …Bg7 symmetrically.',
    'Las blancas copian el fianchetto y buscan una coraza sólida, pero ceden tiempo y ambición central. Respondes …Bg7 simétricamente.',
  ),
  8: l(
    'White puts the bishop on the long diagonal and controls e4, but does not pressure you. You castle before striking.',
    'Las blancas colocan el alfil en la gran diagonal y controlan e4, pero no te presionan. Te enrocas antes de golpear.',
  ),
  10: l("White develops while keeping the f-pawn flexible, but the knight cannot fight hard for the centre.", "Las blancas desarrollan manteniendo flexible el peón f, pero el caballo no puede luchar fuerte por el centro."),
}

const H3_THEIR_NOTES = {
  ...PIRC_OPENING_THEIR_NOTES,
  6: l(
    'White spends a tempo preventing …Bg4, but neither develops nor claims space. You answer …Bg7 and continue the setup.',
    'Las blancas gastan un tiempo evitando …Bg4, pero ni desarrollan ni reclaman espacio. Respondes …Bg7 y continúas la formación.',
  ),
  8: l(
    'White develops and eyes dark squares, but without Nf3 the centre is loosely held. You answer …c6 and prepare …d5.',
    'Las blancas desarrollan y apuntan a las casillas oscuras, pero sin Nf3 el centro queda mal controlado. Respondes …c6 y preparas …d5.',
  ),
  10: l(
    'White restrains …b5 and grabs queenside space, but spends another tempo away from the centre. You castle first.',
    'Las blancas frenan …b5 y ganan espacio en el flanco de dama, pero gastan otro tiempo lejos del centro. Te enrocas primero.',
  ),
  12: l(
    'White finally develops and stabilises e4, but the flank investments remain. You answer …d5 before the centre hardens.',
    'Las blancas por fin desarrollan y estabilizan e4, pero las inversiones en el flanco permanecen. Respondes …d5 antes de que el centro se endurezca.',
  ),
}



const PIRC_SETUP_LESSON: Lesson = {
  id: 'pirc-setup',
  category: 'systems',
  system: 'pirc',
  level: 1,
  side: 'b',
  title: l('Build the Pirc from move one', 'Construye la Pirc desde la primera jugada'),
  intro: l(
    'The Pirc only works when the setup is automatic. Play one consistent …d6, …Nf6 and …g6 repertoire by hand: guided first, then from memory, then against White’s five main attacking frames.',
    'La Pirc solo funciona cuando la estructura es automática. Juega a mano un repertorio coherente con …d6, …Cf6 y …g6: primero guiado, luego de memoria y después contra los cinco marcos principales de ataque blancos.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(CLASSICAL_WALK),
          before: lastMoveOf(CLASSICAL_WALK),
      text: l("This is the Pirc machine, bishop on g7, king safe, pieces pressuring d4.", "Esta es la máquina de la Pirc, alfil en g7, rey seguro."),
      marks: marks('key', 'g7 d4 e5'),
    },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'guided', line: CLASSICAL_WALK, notes: CLASSICAL_NOTES, theirNotes: CLASSICAL_THEIR_NOTES, text: l("Play the Classical setup.", "Juega la estructura clásica.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: CLASSICAL_WALK, notes: CLASSICAL_NOTES, theirNotes: CLASSICAL_THEIR_NOTES, text: l('Now build the Classical Pirc from memory.', 'Ahora construye la Pirc clásica de memoria.') },
    
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'guided', line: AUSTRIAN_WALK, notes: AUSTRIAN_NOTES, theirNotes: AUSTRIAN_THEIR_NOTES, text: l("White chooses the Austrian Attack.", "Las blancas eligen el Ataque Austriaco.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: AUSTRIAN_WALK, notes: AUSTRIAN_NOTES, theirNotes: AUSTRIAN_THEIR_NOTES, text: l('The Austrian counterstrike from memory.', 'El contragolpe contra la Austriaca de memoria.') },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: ATTACK150_WALK, notes: ATTACK150_NOTES, theirNotes: ATTACK150_THEIR_NOTES, text: l("White builds the 150 Attack with Be3 and Qd2.", "Las blancas construyen el Ataque 150 con Ae3 y Dd2.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: FIANCHETTO_WALK, notes: FIANCHETTO_NOTES, theirNotes: FIANCHETTO_THEIR_NOTES, text: l("From memory: finish development, then …e5.", "De memoria: termina el desarrollo, luego …e5.") },
    { kind: 'walk', fen: GAME_START,
          before: GAME_START_LAST, side: 'b', mode: 'recall', line: H3_WALK, notes: H3_NOTES, theirNotes: H3_THEIR_NOTES, text: l("White spends time on h3 and a4.", "Las blancas gastan tiempo en h3 y a4.") },
    {
      kind: 'concept',
      fen: after(CLASSICAL_WALK),
          before: lastMoveOf(CLASSICAL_WALK),
      text: l("Five frames, one machine: bishop g7 pressures d4.", "Cinco marcos, una máquina: el alfil g7 presiona d4."),
      marks: marks('key', 'g7 d4 e5'),
    },
  ],
}

export const PIRC: Lesson[] = [
  PIRC_SETUP_LESSON,
  {
    id: 'pirc-1',
    category: 'systems',
    system: 'pirc',
    level: 2,
    side: 'b',
    title: l('The Pirc dare', 'El desafío de la Pirc'),
    intro: l(
      'The Pirc lets White build a broad centre, then attacks it with piece pressure, …c5 or …e5, and queenside counterplay. Space is only strength if it survives.',
      'La Pirc permite a las blancas construir un centro amplio y luego lo ataca con presión de piezas, …c5 o …e5 y contrajuego en el flanco de dama. El espacio solo es fuerza si sobrevive.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('e4 d6'),
          before: lastMoveOf('e4 d6'),
        text: l("…d6 looks modest, but it is a flexible first move.", "…d6 parece modesta, pero es una primera jugada flexible."),
        arrows: arrows('key', 'd7d6'),
        marks: [marks('key', 'e5')[0], marks('key', 'c5')[0]],
      },
      
      
      
      
      {
        kind: 'puzzle',
        fen: AUSTRIAN_B5,
          before: AUSTRIAN_B5_LAST,
        text: l("Detonate the centre.", "Detona el centro."),
        moves: uci(AUSTRIAN_B5, 'b5 Bxb5 Nxe4 Nxe4 Qa5+ Nc3 Bxc3+ bxc3 Qxb5'),
        why: l("…b5! is the Austrian trick. …Nxe4 destroys the central pawn, …Qa5+ attacks b5 with check, and …Bxc3+ followed by …Qxb5 completes the liquidation.", "¡…b5! es el truco austriaco. …Cxe4 destruye el peón central, …Da5+ ataca b5 con jaque, y …Axc3+ seguido de …Dxb5 completa la liquidación."),
        arrows: [...arrows('key', 'b7b5 f6e4 d8a5'), ...arrows('threat', 'a5b5')],
        marks: marks('weak', 'b5'),
      },
      
      
      
      
      {
        kind: 'puzzle',
        fen: CLASSICAL_CHOICE,
          before: CLASSICAL_CHOICE_LAST,
        text: l("Start the pressure on d4 with your bishop.", "Inicia la presión sobre d4 con tu alfil."),
        moves: uci(CLASSICAL_CHOICE, 'Bg4'),
        why: l(
          '…Bg4! pins the knight on f3. Together with …Nc6, it turns White’s solid d4 pawn into the target the whole Pirc is built around.',
          '¡…Ag4! clava al caballo de f3. Junto con …Cc6, convierte el sólido peón d4 blanco en el objetivo alrededor del cual se construye toda la Pirc.',
        ),
        arrows: arrows('key', 'c8g4'),
        marks: marks('key', 'd4'),
      },
      {
        kind: 'concept',
        fen: after("Bg4 a4 a5 Be3", CLASSICAL_CHOICE),
        text: l(
          "…Bg4! pins the knight on f3.",
          "¡…Ag4! clava al caballo de f3.",
        ),
        arrows: arrows('key', 'c8g4'),
        marks: marks('key', 'd4'),
      },
    ],
  },
  {
    id: 'pirc-2',
    category: 'systems',
    system: 'pirc',
    level: 3,
    side: 'b',
    title: l('Counterplay blueprints', 'Planos de contrajuego'),
    intro: l(
      'Learn the three engines of the Pirc: the …c5 Austrian counterstrike, the flexible …e5 break, and the …c6/…b5 queenside expansion.',
      'Aprende los tres motores de la Pirc: el contragolpe …c5 contra la Austriaca, la ruptura flexible …e5 y la expansión …c6/…b5 en el flanco de dama.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: AUSTRIAN_LINE,
          before: AUSTRIAN_LINE_LAST,
        text: l("After dxc5, do not panic about the pawn.", "Tras dxc5, no entres en pánico por el peón."),
        arrows: [...arrows('route', 'd8a5 a5c5'), ...arrows('threat', 'g4f3 c6d4')],
        marks: marks('key', 'd4'),
      },
      {
        kind: 'puzzle',
        fen: AUSTRIAN_H3,
          before: AUSTRIAN_H3_LAST,
        text: l("Give the answer that keeps the dark squares alive.", "Da la respuesta que mantiene vivas las casillas negras."),
        moves: uci(AUSTRIAN_H3, 'Bxf3 Rxf3 O-O'),
        why: l("…Bxf3! is not giving up the “good” bishop for nothing. It removes a defender of d4 and e5 before g4 traps it, then Black castles with pressure intact.", "¡…Axf3! no regala el “buen” alfil sin motivo. Elimina un defensor de d4 y e5 antes de que g4 lo encierre, y luego las negras enrocan con presión intacta."),
        arrows: [...arrows('key', 'g4f3'), ...arrows('plan', 'e8g8')],
        marks: [marks('key', 'd4')[0], marks('key', 'e5')[0]],
      },
      
      
      {
        kind: 'puzzle',
        fen: H3_BREAK,
          before: H3_BREAK_LAST,
        text: l("Find the counterpunch that keeps Black alive.", "Encuentra el contragolpe que mantiene vivas a las negras."),
        moves: uci(H3_BREAK, 'c5'),
        why: l("…c5! attacks d4 before White consolidates e5. Passive moves leave the e4 pawn and White’s space untouched; this strike turns White’s centre into the battlefield instead.", "¡…c5! ataca d4 antes de que las blancas consoliden e5."),
        arrows: [...arrows('key', 'c6c5'), ...arrows('threat', 'c5d4')],
        marks: marks('weak', 'd4'),
      },
      
      
      
      
      
      {
        kind: 'puzzle',
        fen: AUSTRIAN_QA5,
          before: AUSTRIAN_QA5_LAST,
        text: l("Recover it with activity instead of panic.", "Recupéralo con actividad en vez de pánico."),
        moves: uci(AUSTRIAN_QA5, 'Qa5'),
        why: l(
          '…Qa5! attacks the c5 pawn and keeps the queen active. The Pirc often returns material immediately in exchange for piece pressure.',
          '¡…Da5! ataca el peón de c5 y mantiene activa a la dama. La Pirc suele recuperar material de inmediato a cambio de presión de piezas.',
        ),
        arrows: arrows('key', 'd8a5'),
        marks: marks('weak', 'c5'),
      },
      {
        kind: 'concept',
        fen: after("Qa5 Qe2 Qxc5 Be3", AUSTRIAN_QA5),
        text: l(
          "…Qa5! attacks the c5 pawn and keeps the queen active.",
          "¡…Da5! ataca el peón de c5 y mantiene activa a la dama.",
        ),
        arrows: arrows('key', 'd8a5'),
        marks: marks('weak', 'c5'),
      },
    ],
  },
  {
    id: 'pirc-3',
    category: 'systems',
    system: 'pirc',
    level: 4,
    side: 'b',
    title: l('Burn the big center', 'Incendia el gran centro'),
    intro: l(
      'Pirc tactics punish greed and overextension. Learn to retreat in time, strike the base, and grab the material White leaves behind.',
      'Las tácticas de la Pirc castigan la codicia y la sobreextensión. Aprende a retirarte a tiempo, golpear la base y capturar el material que las blancas dejan atrás.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 e5 Nfd7 Nf3 c5'),
          before: lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 e5 Nfd7 Nf3 c5'),
        text: l("The Austrian centre looks terrifying, but every advanced pawn is also a hook.", "El centro austriaco parece aterrador, pero cada peón avanzado también es un gancho."),
        arrows: [...arrows('threat', 'c5d4 d6e5'), ...arrows('route', 'f6d7')],
        marks: [marks('weak', 'd4')[0], marks('weak', 'e5')[0]],
      },
      {
        kind: 'puzzle',
        fen: after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 e5'),
          before: lastMoveOf('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 e5'),
        text: l("Save the knight, then hit the pawn chain immediately.", "Salva el caballo y golpea la cadena de inmediato."),
        moves: uci(after('e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 e5'), 'Nfd7 Nf3 c5'),
        why: l(
          '…Nfd7! is a retreat with a purpose. …c5! follows at once because the e5 pawn is only strong while d4 is protected. Never let White’s avalanche become permanent.',
          '¡…Cfd7! es una retirada con propósito. ¡…c5! llega de inmediato porque el peón e5 solo es fuerte mientras d4 esté protegido. Nunca permitas que la avalancha blanca se vuelva permanente.',
        ),
        arrows: [...arrows('route', 'f6d7'), ...arrows('plan', 'c7c5')],
        marks: marks('weak', 'd4'),
      },
      {
        kind: 'puzzle',
        fen: AUSTRIAN_TRAP,
          before: AUSTRIAN_TRAP_LAST,
        text: l("Start a forcing sequence.", "Inicia una secuencia forzada."),
        moves: uci(AUSTRIAN_TRAP, 'Bxb5 Nxb5 Qa5+ c3 Qxb5'),
        why: l("…Bxb5! lures the knight onto b5, where …Qa5+ attacks it with check. After c3, …Qxb5 collects the piece. Black still must respect White’s knights, but the first point is material.", "¡…Axb5! atrae al caballo a b5, donde …Da5+ lo ataca con jaque. Tras c3, …Dxb5 cobra la pieza."),
        arrows: [...arrows('key', 'd7b5 d8a5 a5b5'), ...arrows('threat', 'g4e5')],
        marks: marks('weak', 'b5'),
      },
      {
        kind: 'puzzle',
        fen: OVERPUSH,
          before: OVERPUSH_LAST,
        text: l("Remove the chain and collect what falls.", "Elimina la cadena y cobra lo que cae."),
        moves: uci(OVERPUSH, 'dxe5 fxe5 Qxe5'),
        why: l(
          '…dxe5! first removes the advanced pawn. After fxe5, the queen picks up the loose pawn on e5. White pushed the centre without enough defenders — the Austrian avalanche evaporates.',
          '¡…dxe5! primero elimina el peón avanzado. Tras fxe5, la dama recoge el peón suelto de e5. Las blancas empujaron el centro sin suficientes defensores: la avalancha austriaca se evapora.',
        ),
        arrows: [...arrows('key', 'd6e5 a5e5'), ...arrows('threat', 'e5e4')],
        marks: marks('weak', 'e5'),
      },
      
      {
        kind: 'puzzle',
        fen: ENDGAME_TRICK,
          before: ENDGAME_TRICK_LAST,
        text: l("Use the pinwheel capture.", "Usa la captura giratoria."),
        moves: uci(ENDGAME_TRICK, 'Nxe4 Nxe4 Bxe5'),
        why: l("…Nxe4! takes the centre pawn. If White recaptures the knight, …Bxe5 wins the knight on e5. The sequence trades knight for knight but leaves Black a clean pawn ahead.", "¡…Cxe4! toma el peón central. Si las blancas recapturan el caballo, …Axe5 gana el caballo de e5."),
        arrows: [...arrows('key', 'f6e4 g7e5'), ...arrows('threat', 'e5d6')],
        marks: marks('weak', 'e5'),
      },
      {
        kind: 'puzzle',
        fen: BH6_TRAP,
          before: BH6_TRAP_LAST,
        text: l("Drive it away, then take what it guarded.", "Expúlsalo y toma lo que defendía."),
        moves: uci(BH6_TRAP, 'b4 Nd1 Nxe4'),
        why: l("…b4! hits the only defender of e4. After Nd1, …Nxe4 wins the pawn because the knight that guarded it has been driven away.", "¡…b4! golpea al único defensor de e4. Tras Cd1, …Cxe4 gana el peón porque el caballo que lo defendía fue expulsado."),
        arrows: [...arrows('key', 'b5b4 f6e4'), ...arrows('route', 'c3d1')],
        marks: marks('weak', 'e4'),
      },
      
      
      {
        kind: 'puzzle',
        fen: H3_CHOICE,
          before: H3_CHOICE_LAST,
        text: l("Challenge the centre before it hardens.", "Desafía el centro antes de que se endurezca."),
        moves: uci(H3_CHOICE, 'd5'),
        why: l(
          '…d5! is the direct question. Because White invested in h3 and a4, the centre is less supported than it looks.',
          '¡…d5! es la pregunta directa. Como las blancas invirtieron en h3 y a4, el centro está menos apoyado de lo que parece.',
        ),
        arrows: arrows('key', 'd6d5'),
        marks: marks('key', 'd5'),
      },
      {
        kind: 'concept',
        fen: after("d5 e5 Ne4 Nxe4", H3_CHOICE),
        text: l(
          "…d5! is the direct question.",
          "¡…d5! es la pregunta directa.",
        ),
        arrows: arrows('key', 'd6d5'),
        marks: marks('key', 'd5'),
      },
    ],
  },
]
