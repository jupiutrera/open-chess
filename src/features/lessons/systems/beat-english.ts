import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess English Opening guide and Rozman "How to Win at Chess" volumes
// on reversed-Sicilian structures. All teaching text is original.

const EN_MAIN = "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7"
const EN_FOUR = "c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O O-O e4 Ng5 Bxc3"
const EN_D3 = "c4 e5 Nc3 Nf6 d3 d5 cxd5 Nxd5 g3 Nb6 Bg2 Nc6"
const EN_G3 = "c4 e5 g3 d5 cxd5 Nf6 Bg2 Nxd5 Nc3 Nb6"
const START = after('')
const EN_MAIN_POS = after(EN_MAIN)
const EN_D5_Q = after('c4 e5 Nc3 Nf6 g3 d5 cxd5')
const EN_B4_POS = after('c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O O-O')
const EN_AFTER_E4 = after('c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O O-O e4 Ng5')
const EN_ND5 = after('c4 e5 Nc3 Nf6 Nf3 Nc6 Nd5')
const EN_MAIN_NOTES = {
  1: l("Answer the flank pawn with a central pawn; you are playing a Sicilian reversed.", "Responde al peón de flanco con un peón central; estás jugando una Siciliana invertida."),
  3: l("Develop toward e4 and d5; this knight belongs here before the centre opens.", "Desarrolla hacia e4 y d5; este caballo pertenece aquí antes de que se abra el centro."),
  5: l("Strike immediately and make White exchange a flank pawn for your centre pawn.", "Golpea de inmediato y haz que las blancas cambien un peón de flanco por tu peón central."),
  7: l("Recapture with the knight, not the queen, so no tempo is lost.", "Recaptura con el caballo, no con la dama, para no perder tempo."),
  9: l("Keep the knight active, avoid exchanges, and watch c4 and d5.", "Mantén el caballo activo, evita cambios y vigila c4 y d5."),
  11: l("Develop the last knight and pressure d4 before White expands.", "Desarrolla el último caballo y presiona d4 antes de que las blancas se expandan."),
  13: l("Prepare castling and keep the bishop flexible against the long diagonal.", "Prepara el enroque y mantén el alfil flexible contra la diagonal larga."),
}
const EN_MAIN_THEIR = {
  0: l("White attacks d5 from the flank while hiding the central pawn structure.", "Las blancas atacan d5 desde el flanco mientras ocultan la estructura de peones central."),
  2: l("White develops and adds a second controller to d5 and e4.", "Las blancas desarrollan y añaden un segundo controlador a d5 y e4."),
  4: l("White prepares Bg2, hoping the long diagonal will discipline your centre.", "Las blancas preparan Bg2, esperando que la diagonal larga discipline tu centro."),
  6: l("White swaps the flank pawn for your centre pawn and hopes you recapture poorly.", "Las blancas cambian el peón de flanco por tu peón central y esperan que recaptures mal."),
  8: l("White puts the bishop on the long diagonal and presses your knight.", "Las blancas ponen el alfil en la diagonal larga y presionan tu caballo."),
  10: l("White develops, controls e5, and prepares to castle.", "Las blancas desarrollan, controlan e5 y preparan el enroque."),
  12: l("White secures the king before queenside expansion.", "Las blancas aseguran el rey antes de la expansión en el flanco de dama."),
}
const EN_FOUR_NOTES = {
  1: l("Answer the flank pawn with a central pawn; you are playing a Sicilian reversed.", "Responde al peón de flanco con un peón central; estás jugando una Siciliana invertida."),
  3: l("Develop toward e4 and d5; this knight belongs here before the centre opens.", "Desarrolla hacia e4 y d5; este caballo pertenece aquí antes de que se abra el centro."),
  5: l("Develop and contest d4; do not mirror passively.", "Desarrolla y disputa d4; no imites pasivamente."),
  7: l("Pin the knight that controls e4 and d5.", "Fija el caballo que controla e4 y d5."),
  9: l("Castle before the central tension opens lines.", "Enroca antes de que la tensión central abra líneas."),
  11: l("Push only now: the advance attacks the f3 knight and takes central space.", "Empuja solo ahora: el avance ataca al caballo de f3 y gana espacio en el centro."),
  13: l("Trade at the right moment and leave White with damaged queenside pawns.", "Cambia en el momento justo y deja a las blancas con peones dañados en el flanco de dama."),
}
const EN_FOUR_THEIR = {
  0: l("White attacks d5 from the flank while hiding the central pawn structure.", "Las blancas atacan d5 desde el flanco mientras ocultan la estructura de peones central."),
  2: l("White develops and adds a second controller to d5 and e4.", "Las blancas desarrollan y añaden un segundo controlador a d5 y e4."),
  4: l("White develops directly and tries to control e4 before you advance.", "Las blancas desarrollan directamente y tratan de controlar e4 antes de que avances."),
  6: l("White prepares Bg2, hoping the long diagonal will discipline your centre.", "Las blancas preparan Bg2, esperando que la diagonal larga discipline tu centro."),
  8: l("White completes the fianchetto and watches your central pawns.", "Las blancas completan el fianchetto y vigilan tus peones centrales."),
  10: l("White castles before using the queenside pawns.", "Las blancas enrocan antes de usar los peones del flanco de dama."),
  12: l("White jumps forward, attacking e4 and hoping your pawn becomes overextended.", "El blanco salta hacia delante, atacando e4 y esperando que tu peón quede sobreextendido."),
}
const EN_D3_NOTES = {
  1: l("Answer the flank pawn with a central pawn; you are playing a Sicilian reversed.", "Responde al peón de flanco con un peón central; estás jugando una Siciliana invertida."),
  3: l("Develop toward e4 and d5; this knight belongs here before the centre opens.", "Desarrolla hacia e4 y d5; este caballo pertenece aquí antes de que se abra el centro."),
  5: l("Strike immediately and make White exchange a flank pawn for your centre pawn.", "Golpea de inmediato y haz que las blancas cambien un peón de flanco por tu peón central."),
  7: l("Recapture with the knight, not the queen, so no tempo is lost.", "Recaptura con el caballo, no con la dama, para no perder tempo."),
  9: l("Keep the knight active, avoid exchanges, and watch c4 and d5.", "Mantén el caballo activo, evita cambios y vigila c4 y d5."),
  11: l("Develop the last knight and pressure d4 before White expands.", "Desarrolla el último caballo y presiona d4 antes de que las blancas se expandan."),
}
const EN_D3_THEIR = {
  0: l("White attacks d5 from the flank while hiding the central pawn structure.", "Las blancas atacan d5 desde el flanco mientras ocultan la estructura de peones central."),
  2: l("White develops and adds a second controller to d5 and e4.", "Las blancas desarrollan y añaden un segundo controlador a d5 y e4."),
  4: l("White keeps a small centre and waits for your plan before committing.", "Las blancas mantienen un centro pequeño y esperan tu plan antes de comprometerse."),
  6: l("White swaps the flank pawn for your centre pawn and hopes you recapture poorly.", "Las blancas cambian el peón de flanco por tu peón central y esperan que recaptures mal."),
  8: l("White prepares the long-diagonal bishop without weakening the king.", "Las blancas preparan el alfil de la diagonal larga sin debilitar al rey."),
  10: l("White completes the fianchetto and pressures your centralized knight.", "Las blancas completan el fianchetto y presionan tu caballo centralizado."),
}
const EN_G3_NOTES = {
  1: l("Answer the flank pawn with a central pawn; you are playing a Sicilian reversed.", "Responde al peón de flanco con un peón central; estás jugando una Siciliana invertida."),
  3: l("Strike before the fianchetto is comfortable; central space is your compensation.", "Golpea antes de que el fianchetto esté cómodo; el espacio central es tu compensación."),
  5: l("Develop with tempo, attacking the d5 pawn while keeping the queen at home.", "Desarrolla con tempo, atacando el peón de d5 mientras mantienes la dama en casa."),
  7: l("Recapture with the knight and centralize it without exposing the queen.", "Recaptura con el caballo y centralízalo sin exponer la dama."),
  9: l("Keep the knight active and watch the weakened light squares around c4.", "Mantén el caballo activo y vigila las casillas claras debilitadas alrededor de c4."),
}
const EN_G3_THEIR = {
  0: l("White attacks d5 from the flank while hiding the central pawn structure.", "Las blancas atacan d5 desde el flanco mientras ocultan la estructura de peones central."),
  2: l("White fianchettoes immediately and wants the bishop to rule the long diagonal.", "Las blancas hacen fianchetto de inmediato y quieren que el alfil domine la diagonal larga."),
  4: l("White swaps the flank pawn for your centre pawn and invites a queen recapture.", "Las blancas cambian el peón del flanco por tu peón central e invitan a recapturar con la dama."),
  6: l("White completes the fianchetto and pressures your centralized knight.", "Las blancas completan el fianchetto y presionan tu caballo centralizado."),
  8: l("White develops and attacks the knight before it settles.", "Las blancas desarrollan y atacan al caballo antes de que se asiente."),
}

export const BEAT_ENGLISH: Lesson[] = [
{
  id: 'beat-english-setup',
  category: 'systems',
  system: 'beat-english',
  level: 1,
  side: 'b',
  title: l("Meet the English from move one", "Enfrenta la Inglesa desde la primera jugada"),
  intro: l("You will answer 1.c4 with ...e5 and play the reversed Sicilian yourself: the main ...d5 strike, the ...Bb4 pin, and the slow fianchetto branches.", "Responderás a 1.c4 con ...e5 y jugarás tú mismo la siciliana invertida: el golpe principal ...d5, la clavada ...Ab4 y las ramas de fianchetto lento."),
  steps: [
    {
      kind: 'concept',
      fen: EN_MAIN_POS,
      text: l("This is the anti-English picture, White traded a flank pawn for your centre pawn.", "Esta es la imagen antiinglesa."),
      arrows: arrows('key','d7d5 f6d5'),
      marks: marks('key','d5 c4 e5'),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: EN_MAIN,
      notes: EN_MAIN_NOTES,
      theirNotes: EN_MAIN_THEIR,
      text: l("Play the main reversed-Sicilian answer.", "Juega la respuesta principal de la Siciliana invertida."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: EN_MAIN,
      notes: EN_MAIN_NOTES,
      theirNotes: EN_MAIN_THEIR,
      text: l("Repeat the main ...d5 answer from memory.", "Repite de memoria la respuesta principal ...d5."),
    },
    
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: EN_FOUR,
      notes: EN_FOUR_NOTES,
      theirNotes: EN_FOUR_THEIR,
      text: l("White develops both knights.", "Las blancas desarrollan ambos caballos."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: EN_FOUR,
      notes: EN_FOUR_NOTES,
      theirNotes: EN_FOUR_THEIR,
      text: l("Repeat the four-knights English answer from memory.", "Repite de memoria la respuesta inglesa de las cuatro caballos."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: EN_D3,
      notes: EN_D3_NOTES,
      theirNotes: EN_D3_THEIR,
      text: l("White keeps a small centre with d3.", "Las blancas mantienen un centro pequeño con d3."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: EN_G3,
      notes: EN_G3_NOTES,
      theirNotes: EN_G3_THEIR,
      text: l("White fianchettoes immediately. Learn the direct central answer.", "Las blancas hacen fianchetto de inmediato."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: EN_G3,
      notes: EN_G3_NOTES,
      theirNotes: EN_G3_THEIR,
      text: l("Repeat the early-fianchetto answer from memory.", "Repite de memoria la respuesta al fianchetto temprano."),
    },
    {
      kind: 'concept',
      fen: EN_MAIN_POS,
      text: l("Four shapes, one logic: do not copy the English.", "Cuatro estructuras, una lógica: no copies al inglés."),
      arrows: arrows('plan','d7d5 f8b4'),
      marks: marks('key','d5 c3 e4'),
    },
  ],
},
{
  id: 'beat-english-1',
  category: 'systems',
  system: 'beat-english',
  level: 2,
  side: 'b',
  title: l("Use the reversed Sicilian", "Usa la siciliana invertida"),
  intro: l("The English wants control without commitment. Your counter is commitment with purpose: trade its flank pawn for the centre, pressure c3, and push e4 only when the tactics support it.", "La Inglesa quiere control sin compromiso. Tu respuesta es compromiso con propósito: cambia su peón de flanco por el centro, presiona c3 y empuja e4 solo cuando la táctica lo apoye."),
  steps: [
    {
      kind: 'concept',
      fen: EN_MAIN_POS,
      text: l("A reversed Sicilian is not a passive copy.", "Una Siciliana invertida no es una copia pasiva."),
      arrows: arrows('key','g2d5 c3d5'),
      marks: marks('key','e5 d5'),
    },
    
    {
      kind: 'puzzle',
      fen: EN_D5_Q,
      moves: uci(EN_D5_Q, 'Nxd5'),
      text: l("White has just exchanged the c-pawn. Choose the clean recapture.", "Elige la recaptura limpia."),
      why: l("...Nxd5! centralizes a piece and keeps the queen safe. White must now prove the long diagonal matters before Black finishes development.", "...Nxd5! centraliza una pieza y mantiene la dama segura. Ahora las blancas deben demostrar que la gran diagonal importa antes de que el negro termine el desarrollo."),
      arrows: arrows('key','f6d5'),
      marks: marks('key','d5'),
    },
    {
      kind: 'concept',
      fen: EN_B4_POS,
      text: l("The bishop on b4 attacks c3, so the knight is tied down.", "El alfil de b4 ataca c3, así que el caballo queda atado."),
      arrows: arrows('key','f8b4 e5e4'),
      marks: marks('key','c3 e4'),
    },
    {
      kind: 'puzzle',
      fen: EN_B4_POS,
      moves: uci(EN_B4_POS, 'e4'),
      text: l("Use the pressure on c3 and start the central counterattack.", "Usa la presión sobre c3 e inicia el contraataque central."),
      why: l("...e4! is strong because it attacks the f3 knight and takes central space before White's fianchetto controls the board.", "...e4! es fuerte porque ataca al caballo de f3 y gana espacio en el centro antes de que el fianchetto de las blancas controle el tablero."),
      arrows: arrows('key','e5e4'),
      marks: marks('key','e4 f3'),
    },
    
    {
      kind: 'concept',
      fen: after("e4 Ng5 Bxc3 bxc3", EN_B4_POS),
      text: l("With …Bb4 pressure, e4 gains force; without it, target.", "Con presión …Ab4, e4 gana fuerza; sin ella, es diana."),
      arrows: arrows('route','f3g5 b4c3'),
      marks: marks('key','c3 e4'),
    },
  ],
},
{
  id: 'beat-english-2',
  category: 'systems',
  system: 'beat-english',
  level: 3,
  side: 'b',
  title: l("English traps turned back", "Trampas de la Inglesa devueltas"),
  intro: l("English players bait queen recaptures, premature pawn pushes, and passive copying. Learn their triggers, keep the reversed Sicilian active, and punish loose knight jumps.", "Los jugadores de la Inglesa tienden cebos con recapturas de dama, avances de peón prematuros y copias pasivas. Aprende sus detonantes, mantén activa la siciliana invertida y castiga los saltos sueltos de caballo."),
  steps: [
    {
      kind: 'concept',
      fen: EN_D5_Q,
      text: l("The first bait is the queen recapture.", "El primer cebo es la recaptura con la dama."),
      arrows: arrows('threat','d8d5 f6d5'),
      marks: marks('key','d5'),
    },
    
    
    {
      kind: 'concept',
      fen: EN_ND5,
      text: l("A premature Nd5 looks scary, but the knight has no support.", "Un Nd5 prematuro asusta, pero el caballo no tiene apoyo."),
      arrows: arrows('threat','c3d5 e5e4'),
      marks: marks('weak','d5'),
    },
    {
      kind: 'puzzle',
      fen: EN_ND5,
      moves: uci(EN_ND5, 'e4 Ng5 Nxd5 cxd5 Qxg5'),
      text: l("Chase the knights and collect the loose piece.", "Persigue los caballos y recoge la pieza suelta."),
      why: l("...e4! attacks the knight. If White's other knight jumps to g5, ...Nxd5 removes the invader; after cxd5, ...Qxg5 wins the g5 knight.", "...e4! ataca al caballo. Si el otro caballo blanco salta a g5, ...Nxd5 elimina al intruso; tras cxd5, ...Qxg5 gana el caballo de g5."),
      arrows: arrows('key','e5e4 f6d5 d8g5'),
      marks: marks('key','d5 g5'),
    },
    {
      kind: 'concept',
      fen: EN_AFTER_E4,
      text: l("The overextension trap cuts both ways.", "La trampa de la sobreextensión corta en ambos sentidos."),
      arrows: arrows('key','b4c3 b2c3'),
      marks: marks('weak','c3'),
    },
    
    {
      kind: 'puzzle',
      fen: EN_AFTER_E4,
      moves: uci(EN_AFTER_E4, 'Bxc3'),
      text: l("Damage the defender structure before White surrounds e4.", "El caballo ha huido a g5."),
      why: l("...Bxc3! damages White's queenside. White recaptures into split pawns, and the e4 pawn gains time to become a strength instead of a target.", "...Bxc3! daña el flanco de dama de las blancas."),
      arrows: arrows('key','b4c3'),
      marks: marks('weak','c3'),
    },
    {
      kind: 'concept',
      fen: after("Bxc3 bxc3 Re8 Qc2", EN_AFTER_E4),
      text: l("The anti-English rule is active exactness.", "La regla contra el inglés es exactitud activa."),
      arrows: arrows('plan','f6d5 f8b4'),
      marks: marks('key','d5 c3 e5'),
    },
  ],
},
]

export const BEAT_ENGLISH_INFO: SystemInfo = {
  id: 'beat-english',
  side: 'b',
  family: 'beat',
  counters: 'english',
  name: l("Beat the English", "Vence a la Inglesa"),
  tagline: l("A reversed-Sicilian answer: hit d5 early, pin c3, and punish slow fianchetto play", "Una respuesta de siciliana invertida: golpea pronto con d5, clava c3 y castiga el fianchetto lento"),
}
