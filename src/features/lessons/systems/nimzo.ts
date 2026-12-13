import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess Nimzo-Indian lesson and training games,
// Silman "How to Reassess Your Chess" (bishop pair versus structure, Hübner and c4-pressure plans).
// All teaching text is original.

export const NIMZO_INFO: SystemInfo = {
  id: "nimzo",
  side: 'b',
  family: 'vs-d4',
  name: { en: "Nimzo-Indian Defence", es: "Defensa Nimzoindia" },
  tagline: { en: "Pin, provoke doubled pawns, then blockade and attack them", es: "Clava, provoca peones doblados, bloquea y atácalos" },
}

const START = after('')
const START_LAST = lastMoveOf('')
const NIMZO_MAIN = 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O dxc4 Bxc4 Nbd7'
const NIMZO_QC2 = 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 a3 Bxc3+ Qxc3 O-O e3 d6'
const NIMZO_A3 = 'd4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 O-O f3 Ne8 e4 b6 Bd3 Ba6'
const NIMZO_F3 = 'd4 Nf6 c4 e6 Nc3 Bb4 f3 d5 a3 Bxc3+ bxc3 c5'
const NIMZO_NF3 = 'd4 Nf6 c4 e6 Nc3 Bb4 Nf3 c5 e3 Nc6 Bd3 Bxc3+ bxc3 d6'
const NIMZO_QI = 'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O'

const NIMZO_CORE_NOTES = {
  1: l('Develop the knight and control e4 before committing a central pawn.', 'Desarrolla el caballo y controla e4 antes de comprometer un peón central.'),
  3: l('e6 opens the king’s bishop while keeping …d5 and queenside play flexible.', 'e6 abre el alfil de rey y mantiene flexibles …d5 y el juego en el flanco de dama.'),
  5: l('Pin the knight that supports e4. The pin is the Nimzo’s central weapon.', 'Clava el caballo que apoya e4. La clavada es el arma central de la Nimzo.'),
}
const NIMZO_MAIN_NOTES = {
  ...NIMZO_CORE_NOTES,
  7: l('Castle first: the centre may open once the pin starts working.', 'Enroca primero: el centro puede abrirse cuando la clavada empiece a funcionar.'),
  9: l('Challenge c4 with …d5; piece pressure alone is not enough.', 'Desafía c4 con …d5; la presión de piezas por sí sola no basta.'),
  11: l('Attack d4 before White’s centre becomes comfortable.', 'Ataca d4 antes de que el centro blanco se sienta cómodo.'),
  13: l('Exchange when asked; White must spend a tempo recapturing with the bishop.', 'Cambia cuando te lo piden; las blancas gastan un tiempo recapturando con el alfil.'),
  15: l('Develop toward e5 and c5 without blocking the bishop’s diagonal.', 'Desarrolla hacia e5 y c5 sin bloquear la diagonal del alfil.'),
}
const NIMZO_QC2_NOTES = {
  ...NIMZO_CORE_NOTES,
  7: l('Meet Qc2 with …b6: the bishop will pressure e4 from b7.', 'Responde a Dc2 con …b6: el alfil presionará e4 desde b7.'),
  9: l('The long diagonal becomes your central weapon once the bishop reaches b7.', 'La gran diagonal se convierte en tu arma central cuando el alfil llega a b7.'),
  11: l('Trade when a3 asks; the queen recapture costs White coordination even without doubled pawns.', 'Cambia cuando a3 lo pide; la recaptura de dama cuesta coordinación aunque no haya peones doblados.'),
  13: l('Castle before committing the centre; your pieces already point at e4.', 'Enroca antes de comprometer el centro; tus piezas ya apuntan a e4.'),
  15: l('Keep the centre restrained with …d6 and prepare …Nbd7 followed by …Ne4.', 'Mantén el centro restringido con …d6 y prepara …Cbd7 seguido de …Ce4.'),
}
const NIMZO_A3_NOTES = {
  ...NIMZO_CORE_NOTES,
  7: l('Take when a3 asks: White gains the bishop pair but inherits doubled c-pawns.', 'Toma cuando a3 lo pregunta: las blancas ganan la pareja de alfiles pero heredan peones c doblados.'),
  9: l('Castle before opening lines; the structural battle will not run away.', 'Enroca antes de abrir líneas; la batalla estructural no desaparecerá.'),
  11: l('Step out of bishop pins and keep the knight aimed at the damaged queenside.', 'Sal de las clavadas del alfil y mantén el caballo apuntando al flanco de dama dañado.'),
  13: l('Fianchetto toward a6, the shortest road to the weak c4 pawn.', 'Fianchetta hacia a6, el camino más corto al peón débil de c4.'),
  15: l('Aim at c4 immediately; the doubled pawn becomes a permanent target.', 'Apunta a c4 de inmediato; el peón doblado se convierte en un objetivo permanente.'),
}
const NIMZO_F3_NOTES = {
  ...NIMZO_CORE_NOTES,
  7: l('Answer f3 with …d5: occupy the centre before White is allowed e4.', 'Responde a f3 con …d5: ocupa el centro antes de permitir e4.'),
  9: l('White’s a3 still asks for the bishop; sell it for damaged pawns.', 'La jugada a3 todavía pregunta al alfil; véndelo por peones dañados.'),
  11: l('Use …c5 as a crowbar against the doubled c-pawns.', 'Usa …c5 como palanca contra los peones c doblados.'),
}
const NIMZO_NF3_NOTES = {
  1: NIMZO_CORE_NOTES[1],
  3: NIMZO_CORE_NOTES[3],
  5: l('The pin still fights for e4; now Nf3 reinforces the centre before you strike it.', 'La clavada sigue luchando por e4; ahora Cf3 refuerza el centro antes de que lo golpees.'),
  7: l('Strike the centre before White’s extra development becomes lasting space.', 'Golpea el centro antes de que el desarrollo extra blanco se convierta en espacio duradero.'),
  9: l('Add pressure to d4 and keep the …e5 blockade idea available.', 'Añade presión sobre d4 y mantén disponible la idea de bloqueo …e5.'),
  11: l('Give up the bishop only for structural damage and stable knight squares.', 'Entrega el alfil solo a cambio de daño estructural y casillas estables para los caballos.'),
  13: l('Close ranks with …d6; the Hübner plan wants a restrained centre.', 'Cierra filas con …d6; el plan Hübner quiere un centro restringido.'),
}
const NIMZO_QI_NOTES = {
  1: NIMZO_CORE_NOTES[1],
  3: NIMZO_CORE_NOTES[3],
  5: l('No knight on c3 means no Nimzo pin: switch to the Queen’s Indian with …b6.', 'Sin caballo en c3 no hay clavada Nimzo: cambia a la India de Dama con …b6.'),
  7: l('The bishop on b7 now fights for e4 from afar.', 'El alfil en b7 ahora lucha por e4 desde lejos.'),
  9: l('Develop solidly; …Be7 keeps later …Bb4 or …d5 choices open.', 'Desarrolla con solidez; …Ae7 mantiene abiertas opciones posteriores de …Ab4 o …d5.'),
  11: l('Castle, then choose …d5 or …c5 according to White’s centre.', 'Enroca y luego elige …d5 o …c5 según el centro blanco.'),
}

const NIMZO_START_THEIR_NOTES = {
  0: l(
    'White claims the centre but gives a fixed target. Answer …Nf6, fighting for e4.',
    'Las blancas reclaman el centro pero dan un objetivo fijo. Responde …Nf6 luchando por e4.',
  ),
  2: l(
    'White claims queenside space and controls d5, but weakens d4. You answer …e6, opening the bishop while staying flexible.',
    'Las blancas reclaman espacio en el flanco de dama y controlan d5, pero debilitan d4. Respondes …e6, abriendo el alfil y manteniendo flexibilidad.',
  ),
  4: l(
    'White prepares e4, but Nc3 becomes a pin target. Answer …Bb4 — fight e4 without a pawn.',
    'Las blancas preparan e4, pero Cc3 se vuelve objetivo de clavada. Responde …Ab4: lucha por e4 sin peón.',
  ),
}

const NIMZO_QC2_BASE_THEIR_NOTES = {
  ...NIMZO_START_THEIR_NOTES,
  6: l(
    'White protects c3 and prepares e4, but develops the queen early. You answer …b6 and solve your bishop immediately.',
    'Las blancas protegen c3 y preparan e4, pero desarrollan la dama temprano. Respondes …b6 y resuelves tu alfil de inmediato.',
  ),
  8: l(
    'White develops and controls e5, but delays challenging your pin. You answer …Bb7 and increase control of e4.',
    'Las blancas desarrollan y controlan e5, pero retrasan desafiar tu clavada. Respondes …Bb7 y aumentas el control de e4.',
  ),
}

const NIMZO_MAIN_THEIR_NOTES = {
  ...NIMZO_START_THEIR_NOTES,
  6: l(
    'White solidifies d4 and prepares development, but buries the queen’s bishop for now. You castle before central tension begins.',
    'Las blancas consolidan d4 y preparan el desarrollo, pero entierran el alfil de dama por ahora. Te enrocas antes de que comience la tensión central.',
  ),
  8: l(
    'White develops actively toward e4 and kingside play, but walks into central pressure. You answer …d5 and challenge c4.',
    'Las blancas desarrollan activamente hacia e4 y el juego en el flanco de rey, pero caen en presión central. Respondes …d5 y desafías c4.',
  ),
  10: l(
    'White develops and protects d4, but still cannot expand safely. You answer …c5 and attack the centre from the side.',
    'Las blancas desarrollan y protegen d4, pero aún no pueden expandirse con seguridad. Respondes …c5 y atacas el centro desde el flanco.',
  ),
  12: l(
    'White castles with c4/d4 tense. Answer …dxc4, forcing the bishop to move again.',
    'Las blancas enrocan con c4/d4 en tensión. Responde …dxc4 obligando al alfil a moverse otra vez.',
  ),
  14: l(
    'White recaptures and develops the bishop, but loses time with the same piece. You answer …Nbd7 and continue smoothly.',
    'Las blancas recapturan y desarrollan el alfil, pero pierden tiempo con la misma pieza. Respondes …Nbd7 y continúas con fluidez.',
  ),
}

const NIMZO_A3_THEIR_NOTES = {
  ...NIMZO_START_THEIR_NOTES,
  6: l(
    'White forces the bishop to declare itself and wins the bishop pair, but gives you doubled-pawn targets. You answer …Bxc3+.',
    'Las blancas obligan al alfil a declararse y ganan la pareja de alfiles, pero te dan peones doblados como objetivos. Respondes …Bxc3+.',
  ),
  8: l(
    'White accepts doubled c-pawns for the bishop pair and central control, but creates fixed targets. You castle before attacking c4.',
    'Las blancas aceptan peones doblados en c por la pareja de alfiles y el control central, pero crean objetivos fijos. Enrocas antes de atacar c4.',
  ),
  10: l(
    'White reinforces e4 but weakens dark squares. Answer …Ne8, rerouting to d6.',
    'Las blancas refuerzan e4 pero debilitan las casillas oscuras. Responde …Ce8 reorientando a d6.',
  ),
  12: l(
    'White builds a big centre on fragile doubled pawns. Answer …b6, targeting c4 with …Ba6.',
    'Las blancas construyen un gran centro sobre peones doblados frágiles. Responde …b6, apuntando a c4 con …Aa6.',
  ),
  14: l(
    'White develops aggressively toward the kingside, but cannot repair c4. You answer …Ba6 and attack the weak pawn.',
    'Las blancas desarrollan agresivamente hacia el flanco de rey, pero no pueden reparar c4. Respondes …Ba6 y atacas el peón débil.',
  ),
}

const NIMZO_F3_THEIR_NOTES = {
  ...NIMZO_START_THEIR_NOTES,
  6: l(
    'White prepares e4 and controls g4, but weakens the king and delays development. You answer …d5 before the centre lands.',
    'Las blancas preparan e4 y controlan g4, pero debilitan al rey y retrasan el desarrollo. Respondes …d5 antes de que el centro llegue.',
  ),
  8: l(
    'White forces the bishop to declare itself and wins the bishop pair, but gives you doubled-pawn targets. You answer …Bxc3+.',
    'Las blancas obligan al alfil a declararse y ganan la pareja de alfiles, pero te dan peones doblados como objetivos. Respondes …Bxc3+.',
  ),
  10: l(
    'White accepts doubled c-pawns and keeps the bishop pair, but c4 becomes a permanent target. You answer …c5 immediately.',
    'Las blancas aceptan peones doblados en c y conservan la pareja de alfiles, pero c4 se convierte en un objetivo permanente. Respondes …c5 inmediatamente.',
  ),
}

const NIMZO_NF3_THEIR_NOTES = {
  ...NIMZO_START_THEIR_NOTES,
  6: l(
    'White develops flexibly and protects d4, but avoids the sharpest central fight. You answer …c5 and attack d4 immediately.',
    'Las blancas desarrollan con flexibilidad y protegen d4, pero evitan la lucha central más aguda. Respondes …c5 y atacas d4 inmediatamente.',
  ),
  8: l(
    'White supports the centre and opens the bishop, but leaves c3 pinned. You answer …Nc6 and add pressure.',
    'Las blancas apoyan el centro y abren el alfil, pero dejan c3 clavado. Respondes …Nc6 y añades presión.',
  ),
  10: l(
    'White develops toward e4, but gives your bishop a useful exchange. You answer …Bxc3+ and double the pawns.',
    'Las blancas desarrollan hacia e4, pero dan a tu alfil un cambio útil. Respondes …Bxc3+ y doblas los peones.',
  ),
  12: l(
    'White keeps bishop pair and centre, but c-pawns are fixed targets. Answer …d6 blockade.',
    'Las blancas conservan alfiles y centro, pero los peones c son objetivos fijos. Responde …d6 de bloqueo.',
  ),
}

const NIMZO_QI_THEIR_NOTES = {
  0: l(
    'White claims the centre but gives a fixed target. Answer …Nf6, fighting for e4.',
    'Las blancas reclaman el centro pero dan un objetivo fijo. Responde …Nf6 luchando por e4.',
  ),
  2: l(
    'White claims queenside space and controls d5, but weakens d4. You answer …e6, opening the bishop while staying flexible.',
    'Las blancas reclaman espacio en el flanco de dama y controlan d5, pero debilitan d4. Respondes …e6, abriendo el alfil y manteniendo flexibilidad.',
  ),
  4: l(
    'White avoids the pin but renounces the aggressive centre. Switch to …b6, controlling e4.',
    'Las blancas evitan la clavada pero renuncian al centro agresivo. Cambia a …b6 controlando e4.',
  ),
  6: l(
    'White prepares a fianchetto and long-diagonal control, but invests a tempo in solidity. You answer …Bb7 and contest the diagonal.',
    'Las blancas preparan un fianchetto y el control de la gran diagonal, pero invierten un tiempo en solidez. Respondes …Bb7 y disputas la diagonal.',
  ),
  8: l(
    'White completes the fianchetto, but still does not threaten your centre. You answer …Be7 and prepare safe castling.',
    'Las blancas completan el fianchetto, pero aún no amenazan tu centro. Respondes …Be7 y preparas un enroque seguro.',
  ),
  10: l(
    'White castles into a quiet positional game, but yields freedom rather than advantage. You castle too, then fight for e4.',
    'Las blancas enrocan hacia una partida posicional tranquila, pero ceden libertad en lugar de ventaja. Tú también enrocas y luego luchas por e4.',
  ),
}

const NIMZO_QC2_THEIR_NOTES = {
  ...NIMZO_QC2_BASE_THEIR_NOTES,
  10: l(
    'White forces the bishop to declare itself and wins the bishop pair, but gives you doubled-pawn targets. You answer …Bxc3+.',
    'Las blancas obligan al alfil a declararse y ganan la pareja de alfiles, pero te dan peones doblados como objetivos. Respondes …Bxc3+.',
  ),
  12: l(
    'White recaptures without wrecking the pawns, but places the queen where tempi may chase it. You castle before exploiting it.',
    'Las blancas recapturan sin arruinar los peones, pero colocan la dama donde los tiempos pueden perseguirla. Enrocas antes de explotarlo.',
  ),
  14: l(
    'White solidifies d4 with no central threat. Answer …d6, keeping …e5/…c5 ready.',
    'Las blancas consolidan d4 sin amenaza central. Responde …d6 manteniendo …e5/…c5 listos.',
  ),
}



const NIMZO_SETUP: Lesson = {
  id: 'nimzo-setup',
  category: 'systems',
  system: 'nimzo',
  level: 1,
  side: 'b',
  title: l('Build the Nimzo from move one', 'Construye la Nimzo desde la primera jugada'),
  intro: l(
    'The Nimzo is a move-order skill: wait for the knight, pin it, then choose the plan White’s fourth move permits. Play every branch yourself until the setup sticks.',
    'La Nimzo es una habilidad de orden de jugadas: espera al caballo, clávalo y elige el plan que permite la cuarta jugada blanca. Juega tú cada rama hasta que la estructura se quede grabada.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(NIMZO_MAIN),
          before: lastMoveOf(NIMZO_MAIN),
      text: l(
        'Healthy Nimzo: pin becomes central pressure, castled, c4 and d4 questioned.',
        'Nimzo sana: la clavada se vuelve presión central, enroque hecho, c4 y d4 cuestionados.',
      ),
      arrows: [...arrows('key', 'b4c3 c5d4'), ...arrows('plan', 'd7e5')],
      marks: [...marks('key', 'e4'), ...marks('weak', 'd4')],
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: NIMZO_MAIN, notes: NIMZO_MAIN_NOTES, theirNotes: NIMZO_MAIN_THEIR_NOTES, text: l('Play the Rubinstein main line by hand, from the first move.', 'Juega la línea principal Rubinstein con tus manos, desde la primera jugada.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: NIMZO_MAIN, notes: NIMZO_MAIN_NOTES, theirNotes: NIMZO_MAIN_THEIR_NOTES, text: l('Rebuild the Rubinstein branch from memory.', 'Reconstruye la rama Rubinstein de memoria.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: NIMZO_QC2, notes: NIMZO_QC2_NOTES, theirNotes: NIMZO_QC2_THEIR_NOTES, text: l('White protects c3 with Qc2. Follow the arrows into the b6 bishop setup.', 'Las blancas protegen c3 con Dc2. Sigue las flechas hacia la estructura con b6.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: NIMZO_QC2, notes: NIMZO_QC2_NOTES, theirNotes: NIMZO_QC2_THEIR_NOTES, text: l('Recall the Classical Qc2 branch from move one.', 'Recuerda la rama Clásica con Dc2 desde la primera jugada.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: NIMZO_A3, notes: NIMZO_A3_NOTES, theirNotes: NIMZO_A3_THEIR_NOTES, text: l('White kicks the bishop with a3. Recall how to sell it and attack c4.', 'Las blancas expulsan el alfil con a3. Recuerda cómo venderlo y atacar c4.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: NIMZO_F3, notes: NIMZO_F3_NOTES, theirNotes: NIMZO_F3_THEIR_NOTES, text: l('White prepares e4 with f3. Recall the central …d5 answer.', 'Las blancas preparan e4 con f3. Recuerda la respuesta central …d5.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: NIMZO_NF3, notes: NIMZO_NF3_NOTES, theirNotes: NIMZO_NF3_THEIR_NOTES, text: l('White chooses 4.Nf3 after Nc3. Recall …c5 and the Hübner structure.', 'Las blancas eligen 4.Cf3 tras Cc3. Recuerda …c5 y la estructura Hübner.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: NIMZO_QI, notes: NIMZO_QI_NOTES, theirNotes: NIMZO_QI_THEIR_NOTES, text: l('White avoids Nc3 altogether. Recall the Queen’s Indian switch with …b6.', 'Las blancas evitan Cc3 por completo. Recuerda el cambio a la India de Dama con …b6.') },
    {
      kind: 'concept',
      fen: after(NIMZO_MAIN),
          before: lastMoveOf(NIMZO_MAIN),
      text: l(
        'Order yours: pin Nc3, hit e3/f3, fianchetto vs Qc2, …b6 if no Nc3.',
        'Orden tuya: clava Cc3, golpea e3/f3, fianchetta contra Dc2, …b6 sin Cc3.',
      ),
      arrows: [...arrows('key', 'b4c3'), ...arrows('route', 'c8b7 c8a6')],
      marks: [...marks('key', 'e4'), ...marks('weak', 'c4')],
    },
  ],
}

export const NIMZO: Lesson[] = [
  NIMZO_SETUP,
  {
    id: "nimzo-1",
    category: 'systems',
    system: "nimzo",
    level: 2,
    side: 'b',
    title: l("Nimzo-Indian: pin and provoke", "Nimzoindia: clava y provoca"),
    intro: l(
      "One bishop move pins a knight, fights for e4, and tempts White into structural damage. Learn the bargain: bishop pair for doubled pawns and squares.",
      "Una jugada de alfil clava un caballo, lucha por e4 y tienta a las blancas a dañar su estructura. Aprende el intercambio: pareja de alfiles por peones doblados y casillas.",
    ),
    steps: [
      {
        kind: 'concept',
        fen: after("d4 Nf6 c4 e6"),
        text: l("Stay flexible: Nf6 fights e4, e6 keeps …d5 and …Bb4 available.", "Mantente flexible: Cf6 lucha por e4, e6 conserva …d5 y …Ab4 disponibles."),
        arrows: [...arrows("key", "f6e4"), ...arrows("route", "f8b4")],
        marks: [...marks("key", "e4")],
      },
      {
        kind: 'puzzle',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 O-O f3 Ne8 e4 b6 Bd3"),
        text: l("Surround the real target — hit the pawn the whole setup is built to kill.", "Rodea el objetivo real: golpea al peón que toda la disposición quiere matar."),
        moves: uci(after("d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 O-O f3 Ne8 e4 b6 Bd3"), "Ba6"),
        why: l(
          "c4 is the pawn to kill. Ba6 hits it immediately, while …Nc6-a5, …Rc8 and sometimes …c5 add more pressure until the structure collapses.",
          "c4 es el peón a eliminar. Aa6 lo ataca de inmediato, mientras …Cc6-a5, …Tc8 y a veces …c5 añaden presión hasta que la estructura colapsa.",
        ),
        arrows: [...arrows("key", "c8a6"), ...arrows("route", "b8c6 c6a5")],
        marks: [...marks("weak", "c4")],
      },
      {
        kind: 'puzzle',
        fen: after('d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 O-O f3 Ne8 e4 b6 Bd3 Ba6 Nh3'),
          before: lastMoveOf('d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 O-O f3 Ne8 e4 b6 Bd3 Ba6 Nh3'),
        text: l('Join the siege of c4.', 'Únete al asedio de c4.'),
        moves: uci(after('d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 O-O f3 Ne8 e4 b6 Bd3 Ba6 Nh3'), 'Nc6'),
        why: l(
          'Nc6 heads for a5 without giving up central influence. Bishop, knight and later the c-file all converge on the doubled c-pawns.',
          'Cc6 se dirige a a5 sin renunciar a la influencia central. Alfil, caballo y después la columna c convergen sobre los peones c doblados.',
        ),
        arrows: arrows('route', 'c6a5 a6c4'),
        marks: marks('weak', 'c4'),
      },
      {
        kind: 'concept',
        fen: 'r2qnrk1/p1pp1ppp/bp2p3/n7/2PPP3/P1PB1P1N/4Q1PP/R1B2RK1 b - - 7 11',
        text: l(
          '…Ba6 and …Nc6 complete the c4 siege.',
          '…Aa6 y …Cc6 completan el asedio de c4.',
        ),
        arrows: arrows('route', 'c6a5 a6c4'),
        marks: marks('weak', 'c4'),
      },
    ],
  },
  {
    id: "nimzo-2",
    category: 'systems',
    system: "nimzo",
    level: 3,
    side: 'b',
    title: l("Nimzo middlegame plans", "Planes del medio juego Nimzo"),
    intro: l(
      "The opening becomes a middlegame puzzle: sometimes you besiege c4, sometimes close the bishops out, sometimes occupy e4. Choose the plan from the structure.",
      "La apertura se convierte en un problema de medio juego: a veces asedias c4, a veces dejas fuera a los alfiles, a veces ocupas e4. Elige el plan según la estructura.",
    ),
    steps: [
      {
        kind: 'concept',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 a3 Bxc3+ Qxc3 O-O e3 d6 Be2 Nbd7 O-O"),
        text: l("Golden setup: Bb7, d6/e6, Nd7/Nf6 — dream square e4.", "Estructura dorada: Ab7, d6/e6, Cd7/Cf6; casilla soñada, e4."),
        arrows: [...arrows("key", "f6e4"), ...arrows("route", "b8d7")],
        marks: [...marks("key", "e4")],
      },
      {
        kind: 'puzzle',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 a3 Bxc3+ Qxc3 O-O e3 d6 Be2 Nbd7 O-O"),
        text: l("Occupy the dream square with tempo — the knight attacks the queen too.", "Ocupa la casilla soñada con tempo: el caballo también ataca a la dama."),
        moves: uci(after("d4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 a3 Bxc3+ Qxc3 O-O e3 d6 Be2 Nbd7 O-O"), "Ne4"),
        why: l(
          "Ne4 centralizes with tempo because the knight also attacks White’s queen on c3. If White cannot expel it cleanly, …f5 will glue it in place.",
          "Ce4 centraliza con tempo porque el caballo también ataca la dama blanca en c3. Si las blancas no pueden expulsarlo limpiamente, …f5 lo fijará en su casilla.",
        ),
        arrows: [...arrows("key", "f6e4"), ...arrows("threat", "e4c3")],
        marks: [...marks("key", "e4")],
      },
      {
        kind: 'puzzle',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O Nf3 c5 dxc5"),
        text: l("Recover c4 with activity.", "Recupera c4 con actividad."),
        moves: uci(after("d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O Nf3 c5 dxc5"), "Na6"),
        why: l(
          "Na6 recovers on c5 while developing. The knight lands on a central outpost instead of the bishop spending time recapturing and becoming a target.",
          "Ca6 recupera en c5 mientras se desarrolla. El caballo llega a un puesto central en lugar de que el alfil pierda tiempo recapturando y se convierta en objetivo.",
        ),
        arrows: [...arrows("route", "b8a6 a6c5")],
        marks: [...marks("key", "c5")],
      },
      {
        kind: 'puzzle',
        fen: after('d4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 a3 Bxc3+ Qxc3 O-O e3 d6 Be2 Nbd7 O-O Ne4 Qc2'),
          before: lastMoveOf('d4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 a3 Bxc3+ Qxc3 O-O e3 d6 Be2 Nbd7 O-O Ne4 Qc2'),
        text: l('Glue the outpost in place with pawn support.', 'Fija la avanzada con apoyo de peón.'),
        moves: uci(after('d4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 a3 Bxc3+ Qxc3 O-O e3 d6 Be2 Nbd7 O-O Ne4 Qc2'), 'f5'),
        why: l(
          'f5 gives the knight pawn support. White must now spend time and concessions to remove an outpost that already controls the centre.',
          'f5 da al caballo apoyo de peón. Las blancas deben gastar tiempo y hacer concesiones para eliminar un puesto que ya controla el centro.',
        ),
        arrows: arrows('key', 'f7f5 f5e4'),
        marks: marks('key', 'e4'),
      },
      {
        kind: 'concept',
        fen: 'r4rk1/pbpn2pp/1p1pp3/5p2/2PPn2q/P3PP2/1PQ1B1PP/R1B1NRK1 b - - 0 13',
        text: l(
          'Outpost glued: …f5 supports the knight.',
          'Puesto fijado: …f5 apoya al caballo.',
        ),
        arrows: arrows('key', 'f7f5 f5e4'),
        marks: marks('key', 'e4'),
      },
    ],
  },
  {
    id: "nimzo-3",
    category: 'systems',
    system: "nimzo",
    level: 4,
    side: 'b',
    title: l("Nimzo traps and tactics", "Trampas y táctica Nimzo"),
    intro: l(
      "The Nimzo breeds concrete tactics: pins, overloaded c-pawns, knight invasions and tempo moves against the queen. Learn the patterns before your opponent does.",
      "La Nimzo genera táctica concreta: clavadas, peones c sobrecargados, invasiones de caballo y golpes de tempo contra la dama. Aprende los patrones antes que tu rival.",
    ),
    steps: [
      {
        kind: 'concept',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3"),
        text: l("Doubled pawns converge: Ba6, Na5, Rc8 all aim at c4.", "Los peones doblados convergen: Aa6, Ca5, Tc8 apuntan a c4."),
        arrows: [...arrows("plan", "c8a6 b8c6 a8c8")],
        marks: [...marks("weak", "c4")],
      },
      {
        kind: 'puzzle',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 e4"),
        text: l("Ignore the pin? The capture shows why not — the pawn is underdefended.", "¿Ignorar la clavada? La captura muestra por qué no: el peón está indefenso."),
        moves: uci(after("d4 Nf6 c4 e6 Nc3 Bb4 e4"), "Nxe4"),
        why: l(
          "Nxe4 wins the pawn — Nc3 is pinned and e4 is underdefended. Controlling a square with pieces is as real as occupying it.",
          "Cxe4 gana el peón: Cc3 está clavado y e4 está infradefendida. Controlar una casilla con piezas es tan real como ocuparla.",
        ),
        arrows: [...arrows("key", "f6e4"), ...arrows("threat", "b4c3")],
        marks: [...marks("weak", "e4")],
      },
      {
        kind: 'puzzle',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 b6 f3 Ba6 e4 Nc6 Be3 Na5 Qc2 O-O Nh3 c5 d5"),
        text: l("Cash in the pressure on the cornerstone pawn.", "Cobra la presión sobre el peón angular."),
        moves: uci(after("d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 b6 f3 Ba6 e4 Nc6 Be3 Na5 Qc2 O-O Nh3 c5 d5"), "Bxc4"),
        why: l(
          "Bxc4 removes the cornerstone of White’s centre. The pressure built by …Ba6, …Na5 and …c5 was not decorative: it turns into material when the defenders run out.",
          "Axc4 elimina la piedra angular del centro blanco. La presión creada por …Aa6, …Ca5 y …c5 no era decorativa: se convierte en material cuando se acaban los defensores.",
        ),
        arrows: [...arrows("key", "a6c4"), ...arrows("plan", "a5c4 c8c4")],
        marks: [...marks("weak", "c4")],
      },
      {
        kind: 'puzzle',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 b6 f3 Ba6 e4 Nc6 Be3 Na5 Qc2 O-O Nh3 c5 d5 Rc8 Qd2"),
        text: l("Find the knight fork.", "Encuentra la horquilla de caballo."),
        moves: uci(after("d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 b6 f3 Ba6 e4 Nc6 Be3 Na5 Qc2 O-O Nh3 c5 d5 Rc8 Qd2"), "Nb3"),
        why: l(
          "Nb3 attacks the queen and the a1-rook at once. The knight that seemed stuck on the rim becomes a fork machine because White’s camp is full of loose pieces.",
          "Cb3 ataca a la vez la dama y la torre de a1. El caballo que parecía atascado en el borde se convierte en una máquina de horquillas porque el campamento blanco está lleno de piezas sueltas.",
        ),
        arrows: [...arrows("key", "a5b3"), ...arrows("threat", "b3d2 b3a1")],
        marks: [...marks("weak", "a1"), ...marks("weak", "d2")],
      },
      {
        kind: 'puzzle',
        fen: after("d4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 Bg5 h6 Bh4 g5 Bg3"),
        text: l("Start the forcing …Nxc3 sequence.", "Inicia la secuencia forzada …Cxc3."),
        moves: uci(after("d4 Nf6 c4 e6 Nc3 Bb4 Qc2 b6 Nf3 Bb7 Bg5 h6 Bh4 g5 Bg3"), "Ne4 e3 Bxc3+ bxc3 Nxg3"),
        why: l(
          "Ne4 attacks the pinned knight and centralizes. After Bxc3+ doubles the pawns, Nxg3 collects the stranded bishop: the whole sequence uses pins, tempo and loose pieces.",
          "Ce4 ataca el caballo clavado y centraliza. Tras Axc3+ doblar los peones, Cxg3 captura el alfil aislado: toda la secuencia usa clavadas, tempo y piezas sueltas.",
        ),
        arrows: [...arrows("key", "f6e4 b4c3 e4g3")],
        marks: [...marks("weak", "c3"), ...marks("weak", "g3")],
      },
      {
        kind: 'puzzle',
        fen: after('d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 b6 f3 Ba6 e4 Nc6 Be3 Na5 Qd2 O-O Nh3 c5 d5 Rc8 Bd3'),
          before: lastMoveOf('d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 b6 f3 Ba6 e4 Nc6 Be3 Na5 Qd2 O-O Nh3 c5 d5 Rc8 Bd3'),
        text: l('Find the fork — queen and rook at once, against the damaged queenside.', 'Encuentra la horquilla: dama y torre a la vez, contra el flanco de dama dañado.'),
        moves: uci(after('d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 b6 f3 Ba6 e4 Nc6 Be3 Na5 Qd2 O-O Nh3 c5 d5 Rc8 Bd3'), 'Nb3'),
        why: l(
          'Nb3 attacks queen and rook at once. The pressure against White’s damaged queenside turns into material because the pieces cannot coordinate.',
          'Cb3 ataca dama y torre a la vez. La presión contra el flanco de dama dañado se convierte en material porque las piezas blancas no pueden coordinarse.',
        ),
        arrows: [...arrows('key', 'a5b3'), ...arrows('threat', 'b3d2 b3a1')],
        marks: [...marks('weak', 'd2'), ...marks('weak', 'a1')],
      },
      {
        kind: 'concept',
        fen: '2rq1rk1/p2p1ppp/bp2pn2/2pP4/2P1P3/P1PBBP1N/6PP/n2Q1RK1 b - - 1 14',
        text: l(
          'Fork landed: queen and rook both hang.',
          'Horquilla conectada: dama y torre cuelgan.',
        ),
        arrows: [...arrows('key', 'a5b3'), ...arrows('threat', 'b3d2 b3a1')],
        marks: [...marks('weak', 'd2'), ...marks('weak', 'a1')],
      },
    ],
  },
]
