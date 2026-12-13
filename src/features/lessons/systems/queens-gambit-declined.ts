import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: James Rizzitano, Chess Explained: The Queen's Gambit Declined
// (Everyman), Ch.3 Exchange & Blackburne (book pp.35-56), Ch.4 Vienna (pp.57-71),
// Ch.5 Semi-Tarrasch (pp.72-82), Ch.7 Tartakower (pp.96-108); Neil McDonald,
// Starting Out: Queen's Gambit Declined (Everyman 2006), Ch.2 Tartakower
// (pp.25-63), Ch.6 Exchange Variation (pp.122-158). Text is original.
// Depth beyond beat-queens-gambit: Exchange minority mechanics, Vienna dxc4,
// Semi-Tarrasch ...c5, Tartakower hanging pawns, and two traps Black falls into.
// Trap 2 correction vs the scout sheet: ...Bb7 needs ...b6 played first (your
// own b7 pawn blocks the bishop), so the line is encoded with ...b6 played at
// move 3 (Nc3 b6 Nf3 Bb7), preserving the book's 6.e4! and 12...Qxe5 numbering.

export const QUEENS_GAMBIT_DECLINED_INFO: SystemInfo = {
  id: 'queens-gambit-declined',
  side: 'b',
  family: 'vs-d4',
  name: { en: "Queen's Gambit Declined — deep water", es: 'Gambito de Dama Declinado — aguas profundas' },
  tagline: {
    en: 'Minority answers, Vienna capture, the ...c5 break',
    es: 'Respuestas a las minorías, la captura en Viena, la ruptura ...c5',
  },
}

const START = after('')
const START_LAST = lastMoveOf('')

const EXCH_TABITA = after('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O Re8')
const EXCH_TABITA_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O Re8')
const VIENNA_TABITA = after('d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 Qa4+ Nc6 Bg5 dxc4 e4 Bd7 Qc2 h6')
const VIENNA_TABITA_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 Qa4+ Nc6 Bg5 dxc4 e4 Bd7 Qc2 h6')
const TART_TABITA = after('d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 Bd3 Bb7')
const TART_TABITA_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 Bd3 Bb7')
const TRAP1_BEFORE = after('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Nf3')
const TRAP1_BEFORE_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Nf3')
const TRAP1_PUNISHED = after('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Nf3 Bf5 Bxf6 Bxf6 Qb3')
const TRAP1_PUNISHED_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Nf3 Bf5 Bxf6 Bxf6 Qb3')
const TRAP2_BEFORE = after('d4 d5 c4 e6 Nc3 b6 Nf3')
const TRAP2_BEFORE_LAST = lastMoveOf('d4 d5 c4 e6 Nc3 b6 Nf3')

const EXCH = 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Nf3 O-O O-O Re8'
const EXCH_NOTES = {
  1: l('Claim d5 first. This pawn is the anchor of your whole Carlsbad structure.', 'Reclama d5 primero. Este peón es el ancla de toda tu estructura Carlsbad.'),
  3: l('Play ...e6 to open your f8 bishop and solidify the centre you just claimed.', 'Juega ...e6 para liberar tu alfil de f8 y reforzar el centro que acabas de reclamar.'),
  5: l('Develop ...Nf6. You prepare to exchange on d5 with a recapture toward the centre next.', 'Desarrolla ...Cf6. Preparas cambiar en d5 con una recaptura hacia el centro después.'),
  7: l('Recapture toward the centre with ...exd5. Your pawns on c6 and d5 now face c3 and d4.', 'Recaptura hacia el centro con ...exd5. Tus peones en c6 y d5 ahora enfrentan a c3 y d4.'),
  9: l('Play ...c6 before anything else. It supports d5 and removes every ...Bf5 idea for now.', 'Juega ...c6 antes que nada. Apoya d5 y elimina por ahora toda idea de ...Af5.'),
  11: l('Develop the bishop to e7. It supports ...c5 plans and keeps your king sheltered.', 'Desarrolla el alfil a e7. Apoya tus planes de ...c5 y mantiene protegido a tu rey.'),
  13: l('Bring the queen knight to d7, eyeing the centre and freeing your c8 bishop’s square.', 'Lleva el caballo de dama a d7, mirando el centro y liberando la casilla de tu alfil de c8.'),
  15: l('Castle now. Your king is safe before the centre opens any further.', 'Enroca ahora. Tu rey está a salvo antes de que el centro se abra más.'),
  17: l('Put your rook on e8. Centralise every piece and trade when you can — that patience is your strategy here.', 'Coloca tu torre en e8. Centraliza todas tus piezas y cambia cuando puedas: esa paciencia es tu estrategia aquí.'),
}
const EXCH_THEIR_NOTES = {
  0: l('Your opponent claims d4 and offers the c4 pawn to pull your d5 pawn away.', 'Tu rival reclama d4 y ofrece el peón de c4 para alejar tu peón de d5.'),
  2: l('Your opponent advances c4, fixing your d5 pawn as the first target.', 'Tu rival avanza c4 y fija tu peón de d5 como primer objetivo.'),
  4: l('Your opponent develops Nc3, supporting d5 and eyeing your central pawns.', 'Tu rival desarrolla Cc3, apoyando d5 y mirando tus peones centrales.'),
  6: l('Your opponent exchanges on d5, trading the c pawn for your centre pawn.', 'Tu rival cambia en d5, entregando el peón de c por tu peón central.'),
  8: l('Your opponent pins your knight with Bg5. That pin never breaks d5 by itself.', 'Tu rival clava tu caballo con Ag5. Esa clavada nunca rompe d5 por sí sola.'),
  10: l('Your opponent supports d4 with e3, keeping the e4 idea in reserve.', 'Tu rival apoya d4 con e3 y guarda la idea de e4 en reserva.'),
  12: l('Your opponent develops Bd3, aiming at your kingside and keeping d4 guarded.', 'Tu rival desarrolla Ad3, apuntando a tu flanco de rey y guardando d4.'),
  14: l('Your opponent completes development with Nf3, still holding the extra centre pawn.', 'Tu rival completa su desarrollo con Cf3 y aún conserva el peón central de más.'),
  16: l('Your opponent castles. From here the only real breaks are e4 with f3, and the minority attack.', 'Tu rival enroca. Desde aquí las únicas rupturas reales son e4 con f3 y el ataque de minorías.'),
}

const EXCH_MIN = 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nf3 Re8 O-O Nf8 Rab1 a5 a3 Bd6 Rfe1 Bg4'
const EXCH_MIN_NOTES = {
  1: l('Claim d5 first. This pawn is the anchor of your whole Carlsbad structure.', 'Reclama d5 primero. Este peón es el ancla de toda tu estructura Carlsbad.'),
  3: l('Play ...e6 to open your f8 bishop and solidify the centre you just claimed.', 'Juega ...e6 para liberar tu alfil de f8 y reforzar el centro que acabas de reclamar.'),
  5: l('Develop ...Nf6. You prepare to exchange on d5 with a recapture toward the centre next.', 'Desarrolla ...Cf6. Preparas cambiar en d5 con una recaptura hacia el centro después.'),
  7: l('Recapture toward the centre with ...exd5. Your pawns on c6 and d5 now face c3 and d4.', 'Recaptura hacia el centro con ...exd5. Tus peones en c6 y d5 ahora enfrentan a c3 y d4.'),
  9: l('Play ...c6 before anything else. It supports d5 and removes every ...Bf5 idea for now.', 'Juega ...c6 antes que nada. Apoya d5 y elimina por ahora toda idea de ...Af5.'),
  11: l('Develop the bishop to e7 first. It supports your centre and prepares castling before anything else.', 'Desarrolla primero el alfil a e7. Apoya tu centro y prepara el enroque antes que nada.'),
  13: l('Bring the queen knight to d7, eyeing the centre and clearing the c8 bishop’s diagonal.', 'Lleva el caballo de dama a d7, mirando el centro y liberando la diagonal de tu alfil de c8.'),
  15: l('Castle now, before your opponent’s minority pawns start rolling.', 'Enroca ahora, antes de que los peones minoritarios de tu rival empiecen a avanzar.'),
  17: l('Put your rook on e8. Centralise every piece and trade when you can.', 'Coloca tu torre en e8. Centraliza todas tus piezas y cambia cuando puedas.'),
  19: l('Retreat ...Nf8, the Game 7 tabiya move. Your knight frees d7 for the light bishop’s route to g4.', 'Retrocede ...Cf8, la jugada de tabiya del Game 7. Tu caballo libera d7 para la ruta de tu alfil claro a g4.'),
  21: l('Meet Rab1 with ...a5. You gain queenside space and prepare ...b5 counterplay against b4.', 'Responde a Tab1 con ...a5. Ganas espacio en el flanco de dama y preparas contrajuego ...b5 contra b4.'),
  23: l('Centralise with ...Bd6. Your bishop eyes the centre and supports your queenside counterplay.', 'Centraliza con ...Ad6. Tu alfil mira el centro y apoya tu contrajuego en el flanco de dama.'),
  25: l('Use the g4 hole: ...Bg4! hits the f3 knight with tempo.', 'Usa el hueco de g4: ¡...Ag4! golpea al caballo de f3 con tempo.'),
}
const EXCH_MIN_THEIR_NOTES = {
  0: l('Your opponent claims d4 and offers the c4 pawn to pull your d5 pawn away.', 'Tu rival reclama d4 y ofrece el peón de c4 para alejar tu peón de d5.'),
  2: l('Your opponent advances c4, fixing your d5 pawn as the first target.', 'Tu rival avanza c4 y fija tu peón de d5 como primer objetivo.'),
  4: l('Your opponent develops Nc3, supporting d5 and eyeing your central pawns.', 'Tu rival desarrolla Cc3, apoyando d5 y mirando tus peones centrales.'),
  6: l('Your opponent exchanges on d5, trading the c pawn for your centre pawn.', 'Tu rival cambia en d5, entregando el peón de c por tu peón central.'),
  8: l('Your opponent pins your knight with Bg5. That pin never breaks d5 by itself.', 'Tu rival clava tu caballo con Ag5. Esa clavada nunca rompe d5 por sí sola.'),
  10: l('Your opponent supports d4 with e3, keeping the e4 idea in reserve.', 'Tu rival apoya d4 con e3 y guarda la idea de e4 en reserva.'),
  12: l('Your opponent develops Bd3, aiming at your kingside and keeping d4 guarded.', 'Tu rival desarrolla Ad3, apuntando a tu flanco de rey y guardando d4.'),
  14: l('Your opponent plays Qc2, stopping ...Bf5 and quietly preparing the minority setup.', 'Tu rival juega Dc2, deteniendo ...Af5 y preparando en silencio la estructura de minorías.'),
  16: l('Your opponent completes development with Nf3, still holding the extra centre pawn.', 'Tu rival completa su desarrollo con Cf3 y aún conserva el peón central de más.'),
  18: l('Your opponent castles. From here only e4 and the minority attack are real breaks.', 'Tu rival enroca. Desde aquí solo e4 y el ataque de minorías son rupturas reales.'),
  20: l('Your opponent starts the minority attack: Rab1 protects b4 so the pawns can roll.', 'Tu rival inicia el ataque de minorías: Tab1 protege b4 para que los peones avancen.'),
  22: l('Your opponent plays a3, preparing b4 without hanging the pawn first.', 'Tu rival juega a3 y prepara b4 sin colgar primero el peón.'),
  24: l('Your opponent plays Rfe1, keeping the e4 idea alive while b4 is prepared.', 'Tu rival juega Tfe1, manteniendo viva la idea de e4 mientras prepara b4.'),
}

const VIENNA = 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 Qa4+ Nc6 Bg5 dxc4 e4 Bd7 Qc2 h6'
const VIENNA_NOTES = {
  1: l('Claim d5. In the Vienna you will exchange it soon — on your timing, not theirs.', 'Reclama d5. En la Viena lo cambiarás pronto, en tu momento, no en el suyo.'),
  3: l('Play ...e6, opening the f8 bishop for its route to b4.', 'Juega ...e6 y abre la ruta de tu alfil de f8 hacia b4.'),
  5: l('Develop ...Nf6 first. You wait for Nf3 before pinning with ...Bb4.', 'Desarrolla primero ...Cf6. Esperas Cf3 antes de clavar con ...Ab4.'),
  7: l('Pin the knight with ...Bb4 — the characteristic Ragozin/Vienna move. Your bishop disrupts White’s smooth development.', 'Clava el caballo con ...Ab4: la jugada característica Ragozin/Viena. Tu alfil perturba el desarrollo tranquilo de las blancas.'),
  9: l('Block the check with ...Nc6, developing with tempo and guarding your centre pawns.', 'Bloquea el jaque con ...Cc6, desarrollando con tempo y guardando tus peones centrales.'),
  11: l('Take on c4 now, before any ...c5. Capturing first avoids an isolated d5 pawn after cxd5.', 'Toma en c4 ahora, antes de cualquier ...c5. Capturar primero evita un peón aislado en d5 tras cxd5.'),
  13: l('Develop ...Bd7, the book Vienna move. Your light bishop prepares ...b5 expansion and guards the centre.', 'Desarrolla ...Ad7, la jugada de Viena del libro. Tu alfil claro prepara la expansión ...b5 y guarda el centro.'),
  15: l('Ask the bishop a question with ...h6. After Bd2 your plan is to expand ...b5 with tempo.', 'Pregunta al alfil con ...h6. Tras Ad2 tu plan es expandirte ...b5 con tempo.'),
}
const VIENNA_THEIR_NOTES = {
  0: l('Your opponent claims d4 and offers c4 to pull your centre apart.', 'Tu rival reclama d4 y ofrece c4 para desarmar tu centro.'),
  2: l('Your opponent advances c4, inviting a capture before ...c5.', 'Tu rival avanza c4 e invita a una captura antes de ...c5.'),
  4: l('Your opponent develops Nc3, pressing d5 — exactly the knight you pin next.', 'Tu rival desarrolla Cc3, presionando d5: exactamente el caballo que clavas después.'),
  6: l('Your opponent develops Nf3, the move that lets you pin with ...Bb4.', 'Tu rival desarrolla Cf3, la jugada que te permite clavar con ...Ab4.'),
  8: l('Your opponent checks with Qa4+, trying to force ...Nc6 and slow your ...c5 break.', 'Tu rival da jaque con Da4+, intentando forzar ...Cc6 y frenar tu ruptura ...c5.'),
  10: l('Your opponent pins your knight with Bg5, hoping ...dxc4 never comes cleanly.', 'Tu rival clava tu caballo con Ag5, esperando que ...dxc4 nunca llegue limpio.'),
  12: l('Your opponent grabs the centre with e4, the space the Vienna concedes you on the queenside.', 'Tu rival toma el centro con e4, el espacio que la Viena te concede en el flanco de dama.'),
  14: l('Your opponent defends the c4 pawn with Qc2, eying your queenside expansion.', 'Tu rival defiende el peón de c4 con Dc2 y mira tu expansión en el flanco de dama.'),
}


const TART = 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 Bd3 Bb7'
const TART_NOTES = {
  1: l('Claim d5. In the Tartakower you keep this pawn as a guardian while your bishops come out.', 'Reclama d5. En la Tartakower conservas este peón como guardián mientras salen tus alfiles.'),
  3: l('Play ...e6, freeing the f8 bishop. Development comes before any fianchetto here.', 'Juega ...e6 y libera el alfil de f8. El desarrollo va antes que cualquier fianchetto aquí.'),
  5: l('Develop ...Nf6. Your kingside pieces all come out before you touch the queenside.', 'Desarrolla ...Cf6. Todas tus piezas de rey salen antes de tocar el flanco de dama.'),
  7: l('Develop ...Be7, eyeing h4 later and keeping your king’s flight square ready.', 'Desarrolla ...Ae7, mirando h4 después y dejando lista la huida de tu rey.'),
  9: l('Castle ...O-O. Your king is safe before you ask questions of the centre.', 'Enroca ...O-O. Tu rey está a salvo antes de preguntar algo al centro.'),
  11: l('Ask the bishop a question with ...h6. If it retreats to h4, your ...b6 gains another tempo of freedom.', 'Pregunta al alfil con ...h6. Si retrocede a h4, tu ...b6 gana otro tiempo de libertad.'),
  13: l('Prepare the fianchetto with ...b6. Your c8 bishop now has its diagonal.', 'Prepara el fianchetto con ...b6. Tu alfil de c8 ahora tiene su diagonal.'),
  15: l('Fianchetto ...Bb7. Your bishop stays a light-square guardian behind the pawns until ...c5 or ...dxc4 dismantles the centre.', 'Fianchetta ...Ab7. Tu alfil se queda como guardián de casillas claras tras los peones hasta que ...c5 o ...dxc4 desarme el centro.'),
}
const TART_THEIR_NOTES = {
  0: l('Your opponent claims d4 and offers c4 to keep you busy in the centre.', 'Tu rival reclama d4 y ofrece c4 para mantenerte ocupado en el centro.'),
  2: l('Your opponent advances c4, fixing d5 as the pawn you must defend.', 'Tu rival avanza c4 y fija d5 como el peón que debes defender.'),
  4: l('Your opponent develops Nc3, pressing d5 before you finish developing.', 'Tu rival desarrolla Cc3 y presiona d5 antes de que termines de desarrollar.'),
  6: l('Your opponent pins your knight with Bg5. You answer by developing calmly, not by rushing the fianchetto.', 'Tu rival clava tu caballo con Ag5. Respondes desarrollando con calma, no apresurando el fianchetto.'),
  8: l('Your opponent supports d4 with e3, keeping the centre closed for now.', 'Tu rival apoya d4 con e3 y mantiene el centro cerrado por ahora.'),
  10: l('Your opponent develops Nf3. You now ask the g5 bishop where it wants to go.', 'Tu rival desarrolla Cf3. Ahora preguntas al alfil de g5 adónde quiere ir.'),
  12: l('Your opponent retreats Bh4. The bishop keeps an eye on e7 but no longer pins anything.', 'Tu rival retrocede Ah4. El alfil mira e7 pero ya no clava nada.'),
  14: l('Your opponent develops Bd3, aiming at your kingside while you finish the fianchetto.', 'Tu rival desarrolla Ad3, apuntando a tu flanco de rey mientras tú completas el fianchetto.'),
}

const QUEENS_GAMBIT_DECLINED_SETUP: Lesson = {
  id: 'queens-gambit-declined-setup',
  category: 'systems',
  system: 'queens-gambit-declined',
  level: 1,
  side: 'b',
  title: l('The Exchange: swallow the centre, meet the minority', 'El Cambio: traga el centro, responde a las minorías'),
  intro: l(
    'You trade c4 for d5, then defend the Carlsbad twin pawns with patience. Your opponent has the extra centre pawn — you have centralisation, trades, and one clean answer to the minority attack.',
    'Cambias c4 por d5 y luego defiendes los peones gemelos Carlsbad con paciencia. Tu rival tiene el peón central de más: tú tienes centralización, cambios y una respuesta limpia al ataque de minorías.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: EXCH_TABITA,
      before: EXCH_TABITA_LAST,
      text: l(
        'Carlsbad tabiya: c6/d5 against c3/d4. No ...e5 or ...c5 break exists — centralise, trade, wait.',
        'Tabiya Carlsbad: c6/d5 contra c3/d4. No hay ruptura ...e5 ni ...c5: centraliza, cambia y espera.',
      ),
      arrows: arrows('plan', 'b2b4 d4d5'),
      marks: [...marks('key', 'c6'), ...marks('key', 'd5'), ...marks('weak', 'd4')],
    },
    {
      kind: 'walk',
      fen: START,
      before: START_LAST,
      side: 'b',
      mode: 'guided',
      line: EXCH,
      notes: EXCH_NOTES,
      theirNotes: EXCH_THEIR_NOTES,
      text: l('Play the Exchange tabiya by hand. ...c6 first, then centralise and castle.', 'Juega la tabiya del Cambio con tus manos. ...c6 primero, luego centraliza y enroca.'),
    },
    {
      kind: 'walk',
      fen: START,
      before: START_LAST,
      side: 'b',
      mode: 'recall',
      line: EXCH,
      notes: EXCH_NOTES,
      theirNotes: EXCH_THEIR_NOTES,
      text: l('Now from memory. Same Carlsbad pair, same patience — no arrows.', 'Ahora de memoria. Mismo par Carlsbad, misma paciencia, sin flechas.'),
    },
    {
      kind: 'walk',
      fen: START,
      before: START_LAST,
      side: 'b',
      mode: 'guided',
      line: EXCH_MIN,
      notes: EXCH_MIN_NOTES,
      theirNotes: EXCH_MIN_THEIR_NOTES,
      text: l('The Game 7 tabiya goes via Qc2 and ...Nf8. Follow the antidote: ...a5, ...Bd6, then ...Bg4 with tempo.', 'La tabiya del Game 7 pasa por Dc2 y ...Cf8. Sigue el antídoto: ...a5, ...Ad6 y luego ...Ag4 con tempo.'),
    },
    {
      kind: 'walk',
      fen: START,
      before: START_LAST,
      side: 'b',
      mode: 'recall',
      line: EXCH_MIN,
      notes: EXCH_MIN_NOTES,
      theirNotes: EXCH_MIN_THEIR_NOTES,
      text: l('The minority antidote from memory. ...a5 gains space, ...Bd6 centralises, ...Bg4 hits with tempo.', 'El antídoto contra las minorías de memoria. ...a5 gana espacio, ...Ad6 centraliza, ...Ag4 golpea con tempo.'),
    },
    {
      kind: 'concept',
      fen: EXCH_TABITA,
      before: EXCH_TABITA_LAST,
      text: l(
        'Recipe: centralise, trade, meet the minority with …a5, …Bd6, …Bg4.',
        'Receta: centraliza, cambia y responde a las minorías con …a5, …Ad6, …Ag4.',
      ),
      arrows: [...arrows('plan', 'b7b5'), ...arrows('route', 'c8g4 f8d6')],
      marks: [...marks('key', 'c6'), ...marks('key', 'd5')],
    },
  ],
}

const QUEENS_GAMBIT_DECLINED_PLANS: Lesson = {
  id: 'queens-gambit-declined-plans',
  category: 'systems',
  system: 'queens-gambit-declined',
  level: 2,
  side: 'b',
  title: l('Freeing your bishops: Vienna capture, Semi-Tarrasch break, Tartakower', 'Libera tus alfiles: captura en Viena, ruptura Semi-Tarrasch, Tartakower'),
  intro: l(
    'Three ways out of passivity. Capture c4 before ...c5 in the Vienna, strike ...c5 at once in the Semi-Tarrasch, or fianchetto first and expand ...c5 after in the Tartakower. The timing of the capture is the lesson.',
    'Tres salidas de la pasividad. Captura c4 antes de ...c5 en la Viena, golpea ...c5 de inmediato en la Semi-Tarrasch, o fianchetta primero y expándete ...c5 después en la Tartakower. El momento de la captura es la lección.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: VIENNA_TABITA,
      before: VIENNA_TABITA_LAST,
      text: l(
        'Vienna order: …Bb4, …dxc4 before …c5, …Bd7, …h6 — no isolated d5.',
        'Orden de Viena: …Ab4, …dxc4 antes de …c5, …Ad7, …h6: sin peón aislado en d5.',
      ),
      arrows: [...arrows('plan', 'b7b5'), ...arrows('route', 'f8b4 c8d7')],
      marks: [...marks('weak', 'c3'), ...marks('key', 'd5')],
    },
    {
      kind: 'walk',
      fen: START,
      before: START_LAST,
      side: 'b',
      mode: 'guided',
      line: VIENNA,
      notes: VIENNA_NOTES,
      theirNotes: VIENNA_THEIR_NOTES,
      text: l('Play the book Vienna by hand: ...Bb4 pin, ...Nc6 block, ...dxc4 before ...c5, then ...Bd7 and ...h6.', 'Juega la Viena del libro con tus manos: clavada ...Ab4, bloqueo ...Cc6, ...dxc4 antes de ...c5, luego ...Ad7 y ...h6.'),
    },
    {
      kind: 'walk',
      fen: START,
      before: START_LAST,
      side: 'b',
      mode: 'recall',
      line: VIENNA,
      notes: VIENNA_NOTES,
      theirNotes: VIENNA_THEIR_NOTES,
      text: l('The Vienna from memory. Pin first, capture c4 before ...c5, develop ...Bd7, ask with ...h6.', 'La Viena de memoria. Clava primero, captura c4 antes de ...c5, desarrolla ...Ad7, pregunta con ...h6.'),
    },
    {
      kind: 'walk',
      fen: START,
      before: START_LAST,
      side: 'b',
      mode: 'guided',
      line: TART,
      notes: TART_NOTES,
      theirNotes: TART_THEIR_NOTES,
      text: l('Build the Tartakower by hand: develop everything first, then ...h6, ...b6, ...Bb7.', 'Construye la Tartakower con tus manos: desarrolla todo primero, luego ...h6, ...b6, ...Ab7.'),
    },
    {
      kind: 'walk',
      fen: START,
      before: START_LAST,
      side: 'b',
      mode: 'recall',
      line: TART,
      notes: TART_NOTES,
      theirNotes: TART_THEIR_NOTES,
      text: l('The Tartakower from memory. ...Be7 and ...O-O before ...b6 — order is everything here.', 'La Tartakower de memoria. ...Ae7 y ...O-O antes de ...b6: el orden lo es todo aquí.'),
    },
    {
      kind: 'concept',
      fen: TART_TABITA,
      before: TART_TABITA_LAST,
      text: l(
        'Vienna first, Tartakower later — development before breaks.',
        'Primero la Viena, luego la Tartakower: desarrollo antes que rupturas.',
      ),
      arrows: arrows('route', 'c8b7'),
      marks: marks('key', 'c5 d5'),
    },
  ],
}

const QUEENS_GAMBIT_DECLINED_TRAPS: Lesson = {
  id: 'queens-gambit-declined-traps',
  category: 'systems',
  system: 'queens-gambit-declined',
  level: 3,
  side: 'b',
  title: l('Traps you fall into: early ...Bf5 and premature ...Bb7', 'Trampas en las que caes: ...Af5 temprano y ...Ab7 prematuro'),
  intro: l(
    'These two gifts are yours to refuse. One bishop rush loses a pawn on b7 and d5; the other shuts your own bishop out before the centre opens. Learn the punishments now, so you never pay them.',
    'Estos dos regalos son tuyos para rechazarlos. Una prisa de alfil pierde un peón en b7 y d5; la otra deja fuera a tu propio alfil antes de que se abra el centro. Aprende los castigos ahora para no pagarlos nunca.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: TRAP1_PUNISHED,
      before: TRAP1_PUNISHED_LAST,
      text: l(
        'The early bishop sortie loses before the pawn support arrives — support the centre first.',
        'La temprana salida de alfil pierde antes de que llegue el apoyo de peón: apoya primero el centro.',
      ),
      arrows: [...arrows('threat', 'b3b7 b3d5'), ...arrows('route', 'g5f6')],
      marks: [...marks('weak', 'b7'), ...marks('weak', 'd5')],
    },
    {
      kind: 'puzzle',
      fen: TRAP1_BEFORE,
      before: TRAP1_BEFORE_LAST,
      text: l('Safer than …Bf5: meet Qc2.', 'Más seguro que …Af5: responde a Dc2.'),
      moves: uci(TRAP1_BEFORE, 'c6 Qc2 Bd6'),
      why: l(
        '…c6 first! It supports d5, so …Bf5 can wait. After Qc2, …Bd6 centralises with the centre intact.',
        '¡…c6 primero! Apoya d5, así que …Af5 puede esperar. Tras Dc2, …Ad6 centraliza con el centro intacto.',
      ),
      arrows: [...arrows('plan', 'c7c6'), ...arrows('route', 'e7d6')],
      marks: [...marks('key', 'd5'), ...marks('key', 'c6')],
    },
    {
      kind: 'puzzle',
      fen: TRAP2_BEFORE,
      before: TRAP2_BEFORE_LAST,
      text: l('Develop first: castle next.', 'Desarrolla primero: enroca después.'),
      moves: uci(TRAP2_BEFORE, 'Be7 cxd5 exd5'),
      why: l(
        '…Be7 first! Develop, castle, and only then …b6. After cxd5 exd5 the centre recaptures cleanly — no e4! ambush.',
        '¡…Ae7 primero! Desarrolla, enroca y solo entonces …b6. Tras cxd5 exd5 el centro recaptura limpio: sin emboscada e4!',
      ),
      arrows: [...arrows('route', 'f8e7'), ...arrows('plan', 'e6d5')],
      marks: [...marks('key', 'd5'), ...marks('key', 'e7')],
    },
    {
      kind: 'concept',
      fen: 'rnbqk1nr/p1p1bppp/1p6/4N3/3Pp3/2N5/PP3PPP/R1BQKB1R b KQkq - 1 7',
      text: l(
        'Castle first: the centre holds, the bishop lives.',
        'Enroca primero: el centro aguanta y el alfil vive.',
      ),
      arrows: [...arrows('route', 'f8e7'), ...arrows('plan', 'e6d5')],
      marks: [...marks('key', 'd5'), ...marks('key', 'e7')],
    },
  ],
}

export const QUEENS_GAMBIT_DECLINED: Lesson[] = [
  QUEENS_GAMBIT_DECLINED_SETUP,
  QUEENS_GAMBIT_DECLINED_PLANS,
  QUEENS_GAMBIT_DECLINED_TRAPS,
]
