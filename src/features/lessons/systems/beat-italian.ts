import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, arrows, l, marks, uci } from './build'

// Sources studied: Remote Chess Academy Italian Game crash courses, GothamChess Italian material,
// Rozman "How to Win at Chess", and the trap transcripts on the Two Knights and Evans. All teaching text is original.

const IT_MAIN = "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3 d6 O-O O-O"
const IT_NG5 = "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6"
const IT_D4 = "e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 e5 d5 Bb5 Ne4"
const IT_GIUOCO = "e4 e5 Bc4 Bc5 Nf3 Nc6 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4"
const IT_EVANS = "e4 e5 Bc4 Bc5 Nf3 Nc6 b4 Bxb4 c3 Ba5 d4 exd4 O-O Nf6 e5 d5"
const START = after('')
const IT_QUIET = after(IT_MAIN)
const IT_CHOICE = after('e4 e5 Nf3 Nc6 Bc4')
const IT_CENTER = after('e4 e5 Bc4 Bc5 Nf3 Nc6 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3')
const IT_EVANS_POS = after('e4 e5 Bc4 Bc5 Nf3 Nc6 b4 Bxb4 c3 Ba5 d4 exd4 O-O')
const IT_FRIED = after('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5')
const IT_TRAXLER = after('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7')
const IT_MAIN_NOTES = {
  1: l("Take your share of the centre before White builds a second pawn there.", "Toma tu parte del centro antes de que las blancas construyan un segundo peón allí."),
  3: l("Develop toward the centre and defend e5; do not chase ghosts yet.", "Desarrolla hacia el centro y defiende e5; no persigas fantasmas todavía."),
  5: l("Attack e4 and choose the Two Knights, cutting across White's Giuoco and Evans move order.", "Ataca e4 y elige los Dos Caballos, cortando el orden de jugadas Giuoco y Evans de las blancas."),
  7: l("Develop toward f2 and keep the bishop outside the pawn chain.", "Desarrolla hacia f2 y mantén el alfil fuera de la cadena de peones."),
  9: l("Bolt down e5 and open c8 for the bishop; castling comes next.", "Asegura e5 y abre c8 para el alfil; el enroque viene después."),
  11: l("Secure the king first; only then open the centre without fear.", "Pon al rey a salvo primero; solo entonces abre el centro sin miedo."),
}
const IT_MAIN_THEIR = {
  0: l("White claims the centre and opens both bishops, expecting fast development.", "Las blancas reclaman el centro y abren ambos alfiles, esperando un desarrollo rápido."),
  2: l("White attacks e5 and prepares Bc4 without losing time.", "Las blancas atacan e5 y preparan Bc4 sin perder tiempo."),
  4: l("White points at f7 and dreams of c3-d4 or a quick Ng5.", "Las blancas apuntan a f7 y sueñan con c3-d4 o un Ng5 rápido."),
  6: l("White keeps the centre compact and hopes to prepare d4 without danger.", "Las blancas mantienen el centro compacto y esperan preparar d4 sin peligro."),
  8: l("White loads d4 and accepts a blocked queen knight as the price.", "Las blancas cargan d4 y aceptan un caballo de dama bloqueado como precio."),
  10: l("White removes the king before opening the centre.", "Las blancas ponen al rey a salvo antes de abrir el centro."),
}
const IT_NG5_NOTES = {
  1: l("Take your share of the centre before White builds a second pawn there.", "Toma tu parte del centro antes de que las blancas construyan un segundo peón allí."),
  3: l("Develop toward the centre and defend e5; do not chase ghosts yet.", "Desarrolla hacia el centro y defiende e5; no persigas fantasmas todavía."),
  5: l("Attack e4 and choose the Two Knights, cutting across White's Giuoco and Evans move order.", "Ataca e4 y elige los Dos Caballos, cortando el orden de jugadas Giuoco y Evans de las blancas."),
  7: l("Meet the attack on f7 by striking the centre; never defend passively.", "Responde al ataque sobre f7 golpeando el centro; nunca defiendas pasivamente."),
  9: l("Chase the bishop and accept a pawn deficit; this avoids the Fried Liver road.", "Persigue el alfil y acepta un déficit de peón; esto evita el camino del Fegatello."),
  11: l("Open lines and challenge d5 before White completes development.", "Abre líneas y desafía d5 antes de que las blancas completen su desarrollo."),
  13: l("Recapture toward the centre; the damaged pawns buy activity and the bishop pair.", "Recaptura hacia el centro; los peones dañados compran actividad y la pareja de alfiles."),
}
const IT_NG5_THEIR = {
  0: l("White claims the centre and opens both bishops, expecting fast development.", "Las blancas reclaman el centro y abren ambos alfiles, esperando un desarrollo rápido."),
  2: l("White attacks e5 and prepares Bc4 without losing time.", "Las blancas atacan e5 y preparan Bc4 sin perder tiempo."),
  4: l("White points at f7 and dreams of c3-d4 or a quick Ng5.", "Las blancas apuntan a f7 y sueñan con c3-d4 o un Ng5 rápido."),
  6: l("White attacks f7 and hopes you will recapture carelessly into the Fried Liver.", "Las blancas atacan f7 y esperan que recaptures descuidadamente hacia el Fegatello."),
  8: l("White opens the centre and invites Nxd5, the move the Fried Liver needs.", "Las blancas abren el centro e invitan a Nxd5, la jugada que necesita el Fegatello."),
  10: l("White uses the check to keep the initiative and disrupt your queenside.", "Las blancas usan el jaque para mantener la iniciativa y perturbar tu flanco de dama."),
  12: l("White captures into your position, expecting to keep an extra pawn.", "Las blancas capturan en tu posición, esperando conservar un peón de más."),
}
const IT_D4_NOTES = {
  1: l("Take your share of the centre before White builds a second pawn there.", "Toma tu parte del centro antes de que las blancas construyan un segundo peón allí."),
  3: l("Develop toward the centre and defend e5; do not chase ghosts yet.", "Desarrolla hacia el centro y defiende e5; no persigas fantasmas todavía."),
  5: l("Attack e4 and choose the Two Knights, cutting across White's Giuoco and Evans move order.", "Ataca e4 y elige los Dos Caballos, cortando el orden de jugadas Giuoco y Evans de las blancas."),
  7: l("Open the centre before White's lead in development becomes dangerous.", "Abre el centro antes de que la ventaja de desarrollo de las blancas sea peligrosa."),
  9: l("Counterattack the bishop instead of retreating the knight without a fight.", "Contraataca al alfil en lugar de retirar el caballo sin lucha."),
  11: l("Centralize the knight on e4; White must prove that the pin is real.", "Centraliza el caballo en e4; las blancas deben demostrar que la clavada es real."),
}
const IT_D4_THEIR = {
  0: l("White claims the centre and opens both bishops, expecting fast development.", "Las blancas reclaman el centro y abren ambos alfiles, esperando un desarrollo rápido."),
  2: l("White attacks e5 and prepares Bc4 without losing time.", "Las blancas atacan e5 y preparan Bc4 sin perder tiempo."),
  4: l("White points at f7 and dreams of c3-d4 or a quick Ng5.", "Las blancas apuntan a f7 y sueñan con c3-d4 o un Ng5 rápido."),
  6: l("White strikes immediately, relying on rapid development rather than slow c3.", "Las blancas golpean de inmediato, confiando en un desarrollo rápido en lugar del lento c3."),
  8: l("White kicks your knight and tries to freeze the centre before you counter.", "Las blancas expulsan tu caballo e intentan congelar el centro antes de que contraataques."),
  10: l("White pins c6 and wants you to waste time solving the pin.", "Las blancas clavan en c6 y quieren que pierdas tiempo resolviendo la clavada."),
}
const IT_GIUOCO_NOTES = {
  1: l("Take your share of the centre before White builds a second pawn there.", "Toma tu parte del centro antes de que las blancas construyan un segundo peón allí."),
  3: l("Mirror only because White committed early; the bishop eyes f2 and invites the Evans discussion.", "Refleja solo porque las blancas se comprometieron pronto; el alfil apunta a f2 e invita a la discusión del Evans."),
  5: l("Develop toward the centre and defend e5; do not chase ghosts yet.", "Desarrolla hacia el centro y defiende e5; no persigas fantasmas todavía."),
  7: l("Develop with tempo: attack e4 before White's d4 centre is safe.", "Desarróllate con tempo: ataca e4 antes de que el centro d4 de las blancas esté seguro."),
  9: l("Open the centre while White's king is still in it.", "Abre el centro mientras el rey blanco siga en él."),
  11: l("Check first: force White's knight to c3 and interrupt smooth development.", "Jaque primero: obliga al caballo blanco a c3 e interrumpe su desarrollo fluido."),
  13: l("Take the central pawn; White's lead is the justification, not greed alone.", "Toma el peón central; la ventaja de las blancas es la justificación, no solo la codicia."),
}
const IT_GIUOCO_THEIR = {
  0: l("White claims the centre and opens both bishops, expecting fast development.", "Las blancas reclaman el centro y abren ambos alfiles, esperando un desarrollo rápido."),
  2: l("White points at f7 before deciding whether Nf3 should come next.", "Las blancas apuntan a f7 antes de decidir si Nf3 debe venir después."),
  4: l("White attacks e5 and prepares the normal Italian move order.", "Las blancas atacan e5 y preparan el orden de jugadas normal de la Italiana."),
  6: l("White loads d4 and accepts a blocked queen knight as the price.", "Las blancas cargan d4 y aceptan un caballo de dama bloqueado como precio."),
  8: l("White hits e5 and your bishop together before you finish development.", "Las blancas golpean e5 y tu alfil a la vez antes de que termines el desarrollo."),
  10: l("White recaptures toward the centre and opens the e-file for pressure.", "Las blancas recapturan hacia el centro y abren la columna e para presionar."),
  12: l("White offers e4 temporarily, betting that development and open files matter more.", "Las blancas ofrecen e4 temporalmente, apostando a que el desarrollo y las columnas abiertas importan más."),
}
const IT_EVANS_NOTES = {
  1: l("Take your share of the centre before White builds a second pawn there.", "Toma tu parte del centro antes de que las blancas construyan un segundo peón allí."),
  3: l("Mirror only because White committed early; the bishop eyes f2 and invites the Evans discussion.", "Refleja solo porque las blancas se comprometieron pronto; el alfil apunta a f2 e invita a la discusión del Evans."),
  5: l("Develop toward the centre and defend e5; do not chase ghosts yet.", "Desarrolla hacia el centro y defiende e5; no persigas fantasmas todavía."),
  7: l("Accept the pawn and make White prove that development is worth material.", "Acepta el peón y haz que las blancas demuestren que el desarrollo vale más que el material."),
  9: l("Keep the bishop active outside the pawn chain and leave c6 free for the knight.", "Mantén el alfil activo fuera de la cadena de peones y deja c6 libre para el caballo."),
  11: l("Open the centre while White's king is still in it.", "Abre el centro mientras el rey blanco siga en él."),
  13: l("Counterattack e4 immediately; passive defence is exactly what the Evans wants.", "Contraataca e4 de inmediato; la defensa pasiva es exactamente lo que el Evans quiere."),
  15: l("Answer the pawn kick with a central counterattack, freeing your game with tempo.", "Responde a la patada del peón con un contraataque central, liberando tu juego con tempo."),
}
const IT_EVANS_THEIR = {
  0: l("White claims the centre and opens both bishops, expecting fast development.", "Las blancas reclaman el centro y abren ambos alfiles, esperando un desarrollo rápido."),
  2: l("White points at f7 before deciding whether Nf3 should come next.", "Las blancas apuntan a f7 antes de decidir si Nf3 debe venir después."),
  4: l("White attacks e5 and prepares the normal Italian move order.", "Las blancas atacan e5 y preparan el orden de jugadas normal de la Italiana."),
  6: l("White offers a wing pawn to deflect your bishop and buy c3-d4 with tempo.", "Las blancas ofrecen un peón de flanco para desviar tu alfil y comprar c3-d4 con tempo."),
  8: l("White attacks the bishop and loads the central break d4.", "Las blancas atacan el alfil y cargan la ruptura central d4."),
  10: l("White hits e5 and your bishop together before you finish development.", "Las blancas golpean e5 y tu alfil a la vez antes de que termines el desarrollo."),
  12: l("White castles into the attack and leaves the c3 pawn as bait.", "Las blancas enrocan hacia el ataque y dejan el peón de c3 como cebo."),
  14: l("White kicks the knight and hopes to keep you defensive.", "Las blancas echan al caballo y esperan mantenerte a la defensiva."),
}

export const BEAT_ITALIAN: Lesson[] = [
{
  id: 'beat-italian-setup',
  category: 'systems',
  system: 'beat-italian',
  level: 1,
  side: 'b',
  title: l("Meet the Italian from move one", "Enfrenta la Italiana desde la primera jugada"),
  intro: l("You will answer the Italian with your own hands: the Two Knights first, then the Giuoco and Evans branches, then White's sharpest central tries.", "Responderás a la Italiana con tus propias manos: primero el Dos Caballos, luego las ramas Giuoco y Evans, y después los intentos centrales más agudos de las blancas."),
  steps: [
    {
      kind: 'concept',
      fen: IT_QUIET,
      text: l("Your default picture, black pieces developed, king castled, e5 secure.", "Tu imagen por defecto, piezas negras desarrolladas, rey enrocado."),
      arrows: arrows('plan','d7d5'),
      marks: marks('key','d5 e5 f2'),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: IT_MAIN,
      notes: IT_MAIN_NOTES,
      theirNotes: IT_MAIN_THEIR,
      text: l("Play the quiet Italian as Black.", "Juega la Italiana tranquila con negras."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: IT_MAIN,
      notes: IT_MAIN_NOTES,
      theirNotes: IT_MAIN_THEIR,
      text: l("Now repeat the quiet Italian defence from memory.", "Ahora repite de memoria la defensa tranquila de la Italiana."),
    },
    
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: IT_GIUOCO,
      notes: IT_GIUOCO_NOTES,
      theirNotes: IT_GIUOCO_THEIR,
      text: l("White uses the bishop-first move order.", "Las blancas usan el orden con alfil primero."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: IT_GIUOCO,
      notes: IT_GIUOCO_NOTES,
      theirNotes: IT_GIUOCO_THEIR,
      text: l("Repeat the Giuoco answer from memory.", "Repite de memoria la respuesta al Giuoco."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: IT_EVANS,
      notes: IT_EVANS_NOTES,
      theirNotes: IT_EVANS_THEIR,
      text: l("Now face the Evans Gambit.", "Ahora enfréntate al Gambito Evans."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: IT_EVANS,
      notes: IT_EVANS_NOTES,
      theirNotes: IT_EVANS_THEIR,
      text: l("Repeat the Evans answer from memory.", "Repite de memoria la respuesta al Evans."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'guided',
      line: IT_NG5,
      notes: IT_NG5_NOTES,
      theirNotes: IT_NG5_THEIR,
      text: l("White attacks f7 immediately. Walk the safe Two Knights antidote.", "Las blancas atacan f7 de inmediato."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: IT_NG5,
      notes: IT_NG5_NOTES,
      theirNotes: IT_NG5_THEIR,
      text: l("Repeat the Fried Liver antidote from memory.", "Repite de memoria el antídoto contra el Fegatello."),
    },
    {
      kind: 'walk',
      fen: START,
      side: 'b',
      mode: 'recall',
      line: IT_D4,
      notes: IT_D4_NOTES,
      theirNotes: IT_D4_THEIR,
      text: l("White strikes with immediate d4.", "Las blancas golpean con d4 inmediato."),
    },
    {
      kind: 'concept',
      fen: IT_CHOICE,
      text: l("You now have five answers, quiet development, central counters, the Evans antidote.", "Ahora tienes cinco respuestas, desarrollo tranquilo, contraataques centrales."),
      arrows: arrows('key','g8f6 d7d5'),
      marks: marks('key','e4 d5 f2'),
    },
  ],
},
{
  id: 'beat-italian-1',
  category: 'systems',
  system: 'beat-italian',
  level: 2,
  side: 'b',
  title: l("Attack the Italian centre", "Ataca el centro de la Italiana"),
  intro: l("The Italian looks classical, but its centre costs time and its bishop can become a target. Learn when to capture e4, when to return material, and why central activity beats passive defence.", "La Italiana parece clásica, pero su centro cuesta tiempo y su alfil puede convertirse en objetivo. Aprende cuándo capturar e4, cuándo devolver material y por qué la actividad central supera a la defensa pasiva."),
  steps: [
    {
      kind: 'concept',
      fen: IT_QUIET,
      text: l("The slow Italian has a hidden cost.", "El Italiano lento tiene un coste oculto."),
      arrows: arrows('threat','c2c3 d2d4'),
      marks: marks('weak','c3'),
    },
    
    {
      kind: 'puzzle',
      fen: IT_CENTER,
      moves: uci(IT_CENTER, 'Nxe4'),
      text: l("Take it with the correct piece.", "Captúralo con la pieza correcta."),
      why: l("Nxe4! is the central counter. Black wins the pawn because White spent moves on c3 and d4 instead of castling; activity, not greed, justifies the capture.", "¡Nxe4! es el contragolpe central."),
      arrows: arrows('key','f6e4'),
      marks: marks('key','e4'),
    },
    {
      kind: 'concept',
      fen: IT_EVANS_POS,
      text: l("The Evans is a trade: White gives a pawn for speed.", "El Evans es un intercambio: las blancas dan un peón por velocidad."),
      arrows: arrows('plan','g8f6 d7d5'),
      marks: marks('key','e4 d5'),
    },
    {
      kind: 'puzzle',
      fen: IT_EVANS_POS,
      moves: uci(IT_EVANS_POS, 'Nf6 e5 d5'),
      text: l("Start the Evans counterattack.", "Empieza el contraataque Evans."),
      why: l("Nf6! attacks e4 before White is ready. If e5 chases the knight, d5! counterattacks the bishop and opens the game while White is behind in development.", "¡Nf6! ataca e4 antes de que las blancas estén listas. Si e5 persigue al caballo, ¡d5!"),
      arrows: arrows('key','g8f6 d7d5'),
      marks: marks('key','e4 d5'),
    },
    
    {
      kind: 'concept',
      fen: after("Nf6 e5 d5 Bb5 Ne4 Qa4", IT_EVANS_POS),
      text: l("Remember the anti-Italian pattern, pressure e4, open the centre while White is uncastled.", "Recuerda el patrón anti-italiano, presiona e4."),
      arrows: arrows('key','f6e4 c6a5 d7d5'),
      marks: marks('weak','c4 e4'),
    },
  ],
},
{
  id: 'beat-italian-2',
  category: 'systems',
  system: 'beat-italian',
  level: 3,
  side: 'b',
  title: l("Italian traps turned back", "Trampas de la Italiana devueltas"),
  intro: l("Italian players live on f7 tricks, Evans speed, and the hope that you grab material at the wrong time. Learn the warning signs, the safe roads, and the Traxler-style counterpunch.", "Los jugadores de la Italiana viven de los trucos contra f7, la velocidad del Evans y la esperanza de que tomes material en el momento equivocado. Aprende las señales, las rutas seguras y el contragolpe estilo Traxler."),
  steps: [
    {
      kind: 'concept',
      fen: IT_FRIED,
      text: l("The Fried Liver begins when White invites Nxd5.", "El Fegatello empieza cuando las blancas invitan a Nxd5."),
      arrows: arrows('threat','g5f7 c6a5'),
      marks: marks('weak','f7'),
    },
    
    
    {
      kind: 'concept',
      fen: IT_TRAXLER,
      text: l("Traxler-style play is a practical counterattack: after White grabs f7, f2 becomes the real weakness.", "El juego estilo Traxler es un contraataque práctico, tras capturar las blancas f7."),
      arrows: arrows('key','c5f2 f6e4'),
      marks: marks('weak','f2'),
    },
    {
      kind: 'puzzle',
      fen: IT_TRAXLER,
      moves: uci(IT_TRAXLER, 'Bxf2+ Kxf2 Nxe4+'),
      text: l("Turn the attack around — the real weakness is now the other king's pawn.", "Gira el ataque: la verdadera debilidad es ahora el peón del otro rey."),
      why: l("Bxf2+! drags the king forward. After Kxf2, Nxe4+ wins back material with check while White's king stands in the centre. This is the Traxler counterattack pattern.", "¡Bxf2+! arrastra al rey hacia delante. Tras Kxf2, Nxe4+ recupera material con jaque mientras el rey blanco queda en el centro. Este es el patrón del contraataque Traxler."),
      arrows: arrows('key','c5f2 f6e4'),
      marks: marks('weak','f2'),
    },
    
    
    {
      kind: 'concept',
      fen: after("Bxf2+ Kxf2 Nxe4+ Ke3 Qh4 g3", IT_TRAXLER),
      text: l("The shared warning sign is speed.", "La señal de advertencia común es la velocidad."),
      arrows: arrows('plan','d7d5 c5f2'),
      marks: marks('key','d5 e4 f2'),
    },
  ],
},
]

export const BEAT_ITALIAN_INFO: SystemInfo = {
  id: 'beat-italian',
  side: 'b',
  family: 'beat',
  counters: 'italian',
  name: l("Beat the Italian", "Vence a la Italiana"),
  tagline: l("Two Knights counterplay, Evans answers, and the fight against c3-d4", "Contrajuego del Dos Caballos, respuestas al Evans y lucha contra c3-d4"),
}
