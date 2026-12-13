import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: GothamChess "Slav Defense in 10 minutes" (transcript
// slav__cs54KXnGc-0), Levy Rozman "How to Win at Chess" volumes 1–2, and
// "Chess Openings for Beginners". All teaching text is original.

const SLAV_START = after('d4 d5 c4 c6')
const SLAV_START_LAST = lastMoveOf('d4 d5 c4 c6')
const SLAV_QUIET = after('d4 d5 c4 c6 Nf3 Nf6 e3')
const SLAV_QUIET_LAST = lastMoveOf('d4 d5 c4 c6 Nf3 Nf6 e3')
const SLAV_QB3 = after('d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Qb3')
const SLAV_QB3_LAST = lastMoveOf('d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Qb3')
const SLAV_OPEN = after('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4')
const SLAV_OPEN_LAST = lastMoveOf('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4')
const GELLER = after('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e4')
const GELLER_LAST = lastMoveOf('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e4')
const B4_POSITION = after('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 b5 a4')
const B4_POSITION_LAST = lastMoveOf('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 b5 a4')
const EXCHANGE_QB3 = after('d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Qb3')
const EXCHANGE_QB3_LAST = lastMoveOf('d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Qb3')
const NB1_POSITION = after('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 b5 a4 b4 Nb1')
const NB1_POSITION_LAST = lastMoveOf('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 b5 a4 b4 Nb1')
const GREEDY_BXC4 = after('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 b5 a4 b4 Nb1 Ba6 Bxc4')
const GREEDY_BXC4_LAST = lastMoveOf('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e3 b5 a4 b4 Nb1 Ba6 Bxc4')
const CENTRAL_COMBO = after('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 Ne5 e6 f3 Bb4 e4')
const CENTRAL_COMBO_LAST = lastMoveOf('d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 Ne5 e6 f3 Bb4 e4')
const INITIAL = after('')
const INITIAL_LAST = lastMoveOf('')

const SLAV_MAIN_LINE = 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O'
const SLAV_MAIN_NOTES = {
  1: l('Take the centre first; every Slav decision starts here.', 'Ocupa primero el centro; toda decisión eslava empieza aquí.'),
  3: l('Guard d5 without blocking your light bishop.', 'Defiende d5 sin bloquear tu alfil claro.'),
  5: l('Develop the knight and keep the central tension flexible.', 'Desarrolla el caballo y mantén flexible la tensión central.'),
  7: l('Release the tension when it costs White time to recover the pawn.', 'Libera la tensión cuando recuperar el peón cuesta tiempo a las blancas.'),
  9: l('The bishop escapes before …e6 closes the door.', 'El alfil escapa antes de que …e6 cierre la puerta.'),
  11: l('Now build the wall; the bishop is already active outside.', 'Ahora construye el muro; el alfil ya está activo fuera.'),
  13: l('Pin the knight and finish development with pressure, not greed.', 'Clava al caballo y termina el desarrollo con presión, no con avaricia.'),
  15: l('Castle: your king is safe and the queenside majority becomes a later plan.', 'Enroca: tu rey está seguro y la mayoría de dama será un plan posterior.'),
}
const SLAV_QUIET_LINE = 'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Be2 Bd6 O-O O-O'
const SLAV_QUIET_NOTES = {
  1: l('Take the centre first; every Slav decision starts here.', 'Ocupa primero el centro; toda decisión eslava empieza aquí.'),
  3: l('Guard d5 without blocking your light bishop.', 'Defiende d5 sin bloquear tu alfil claro.'),
  5: l('Develop the knight and keep the central tension flexible.', 'Desarrolla el caballo y mantén flexible la tensión central.'),
  7: l('Use White’s quiet move to bring the bishop outside first.', 'Usa la jugada tranquila blanca para sacar primero el alfil.'),
  9: l('Now close the wall; the bishop is already outside.', 'Ahora cierra el muro; el alfil ya está fuera.'),
  11: l('Develop the bishop actively, facing the centre instead of hiding on e7.', 'Desarrolla el alfil con actividad, mirando al centro en vez de esconderlo en e7.'),
  13: l('Castle, then choose …Nbd7 and a central break.', 'Enroca y luego elige …Cbd7 y una ruptura central.'),
}
const SLAV_EXCHANGE_LINE = 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Nf3 e6'
const SLAV_EXCHANGE_NOTES = {
  1: l('Take the centre first; every Slav decision starts here.', 'Ocupa primero el centro; toda decisión eslava empieza aquí.'),
  3: l('Guard d5 without blocking your light bishop.', 'Defiende d5 sin bloquear tu alfil claro.'),
  5: l('Recapture with the pawn and keep a central foothold.', 'Recaptura con el peón y conserva una base central.'),
  7: l('Develop toward the centre; symmetry does not mean passivity.', 'Desarrolla hacia el centro; la simetría no significa pasividad.'),
  9: l('Add pressure to d4 while completing your queenside development.', 'Añade presión a d4 mientras completas el desarrollo de dama.'),
  11: l('The bishop still escapes before …e6.', 'El alfil sigue escapando antes de …e6.'),
  13: l('Only now close the wall and prepare …Bd6 or …Qb6.', 'Solo ahora cierra el muro y prepara …Ad6 o …Db6.'),
}
const SLAV_QC2_LINE = 'd4 d5 c4 c6 Nf3 Nf6 Qc2 dxc4 Qxc4 Bf5 e3 e6 Nc3 Be7 Be2 O-O'
const SLAV_QC2_NOTES = {
  1: l('Take the centre first; every Slav decision starts here.', 'Ocupa primero el centro; toda decisión eslava empieza aquí.'),
  3: l('Guard d5 without blocking your light bishop.', 'Defiende d5 sin bloquear tu alfil claro.'),
  5: l('Develop the knight and keep the central tension flexible.', 'Desarrolla el caballo y mantén flexible la tensión central.'),
  7: l('Against Qc2, take when the queen must spend time recapturing.', 'Contra Dc2, toma cuando la dama debe gastar tiempo recapturando.'),
  9: l('Develop the bishop actively while the queen is offside.', 'Desarrolla el alfil con actividad mientras la dama está desplazada.'),
  11: l('Build the wall only after the bishop is out.', 'Construye el muro solo después de sacar el alfil.'),
  13: l('Choose safety: the queen on c4 makes …Bb4 less useful.', 'Elige seguridad: la dama en c4 hace menos útil …Ab4.'),
  15: l('Castle and use the open c-file for counterplay later.', 'Enroca y usa después la columna c para contrajuego.'),
}
const SLAV_NF3_LINE = 'd4 d5 Nf3 Nf6 e3 Bf5 c4 c6 Nc3 e6 Be2 Bd6 O-O O-O'
const SLAV_NF3_NOTES = {
  1: l('Take the centre first; every Slav decision starts here.', 'Ocupa primero el centro; toda decisión eslava empieza aquí.'),
  3: l('Develop the knight when White postpones c4.', 'Desarrolla el caballo cuando las blancas posponen c4.'),
  5: l('Quiet e3 again gives you time to free the bishop.', 'La tranquila e3 otra vez te da tiempo para liberar el alfil.'),
  7: l('When c4 finally comes, answer with the Slav bodyguard.', 'Cuando por fin llega c4, responde con el guardaespaldas eslavo.'),
  9: l('Now close the wall with the bishop already active.', 'Ahora cierra el muro con el alfil ya activo.'),
  11: l('Develop the bishop actively toward the centre.', 'Desarrolla el alfil activamente hacia el centro.'),
  13: l('Castle and only then look for …Nbd7 and central breaks.', 'Enroca y solo después busca …Cbd7 y rupturas centrales.'),
}


const SLAV_MAIN_THEIR_NOTES = {
  0: l('White claims the centre and opens the dark bishop — solid but slow to attack; your …d5 meets it head-on.', 'Las blancas toman el centro y abren el alfil negro; sólido pero lento para atacar: tu …d5 le hace frente.'),
  2: l('White attacks d5, but c-pawn becomes a target; …c6 guards d5 without blocking the bishop.', 'Las blancas atacan d5, pero el peón c se vuelve objetivo: …c6 guarda d5 sin bloquear al alfil.'),
  4: l('White develops and controls e5 — quiet, nothing threatened; your …Nf6 develops and keeps the central tension flexible.', 'Las blancas desarrollan y controlan e5; tranquilo, nada amenazado: tu …Cf6 desarrolla y mantiene flexible la tensión central.'),
  6: l('White presses d5 and invites …dxc4 — recovering costs White time.', 'Las blancas presionan d5 e invitan …dxc4: recuperarlo cuesta tiempo.'),
  8: l('White spends a tempo stopping …b5; escape with …Bf5 before …e6 closes the door.', 'Las blancas gastan un tiempo frenando …b5; escapa con …Af5 antes de que …e6 cierre la puerta.'),
  10: l('White prepares to recover c4 — passive; build the wall with …e6, bishop already outside.', 'Las blancas preparan recuperar c4; pasivas: construye el muro con …e6, alfil ya fuera.'),
  12: l('White recovers developed — but …Bb4 pins and invites counterplay on b4/c-file.', 'Las blancas recuperan desarrollado, pero …Ab4 clava e invita al contrajuego en b4/columna c.'),
  14: l('White castles, compact and safe — no concrete threat; your …O-O matches it, the queenside majority your later plan.', 'Las blancas enrocan, compactas y seguras; sin amenaza concreta: tu …O-O las iguala, con la mayoría de dama como plan futuro.'),
}

const SLAV_QUIET_THEIR_NOTES = {
  0: l('White claims the centre and opens the dark bishop — solid but slow to attack; your …d5 meets it head-on.', 'Las blancas toman el centro y abren el alfil negro; sólido pero lento para atacar: tu …d5 le hace frente.'),
  2: l('White attacks d5, but c-pawn becomes a target; …c6 guards d5 without blocking the bishop.', 'Las blancas atacan d5, pero el peón c se vuelve objetivo: …c6 guarda d5 sin bloquear al alfil.'),
  4: l('White develops and controls e5 — quiet, nothing threatened; your …Nf6 develops and keeps the central tension flexible.', 'Las blancas desarrollan y controlan e5; tranquilo, nada amenazado: tu …Cf6 desarrolla y mantiene flexible la tensión central.'),
  6: l('White chooses a quiet wall instead of pressure on d5 — slow; your …Bf5 brings the bishop outside first.', 'Las blancas eligen un muro tranquilo en vez de presión sobre d5; lento: tu …Af5 saca primero al alfil.'),
  8: l('White develops with no threat to d5 yet; …e6 closes the wall, bishop already outside.', 'Las blancas desarrollan sin amenaza sobre d5 aún: …e6 cierra el muro, alfil ya fuera.'),
  10: l('White develops modestly, preparing to castle — passive; your …Bd6 posts the bishop actively, facing the centre.', 'Las blancas desarrollan modestamente, preparando el enroque; pasivas: tu …Ad6 coloca al alfil activo, mirando al centro.'),
  12: l('White castles into a slow maneuvering game — nothing forced; your …O-O castles too, then …Nbd7 and a central break.', 'Las blancas enrocan hacia una partida lenta de maniobras; nada forzado: tu …O-O enroca también, luego …Cbd7 y una ruptura central.'),
}

const SLAV_EXCHANGE_THEIR_NOTES = {
  0: l('White claims the centre and opens the dark bishop — solid but slow to attack; your …d5 meets it head-on.', 'Las blancas toman el centro y abren el alfil negro; sólido pero lento para atacar: tu …d5 le hace frente.'),
  2: l('White attacks d5, but c-pawn becomes a target; …c6 guards d5 without blocking the bishop.', 'Las blancas atacan d5, pero el peón c se vuelve objetivo: …c6 guarda d5 sin bloquear al alfil.'),
  4: l('White exchanges, heading for a quiet symmetrical squeeze — it releases all central tension; your …cxd5 keeps a foothold.', 'Las blancas cambian, buscando una presión simétrica tranquila; liberan toda la tensión central: tu …cxd5 mantiene un punto de apoyo.'),
  6: l('White develops, pressuring d5 mildly — symmetry needs activity, not copying; your …Nf6 develops toward the centre.', 'Las blancas desarrollan, presionando d5 levemente; la simetría exige actividad, no copia: tu …Cf6 desarrolla hacia el centro.'),
  8: l('White posts the bishop actively outside the chain — slow-burn pressure; your …Nc6 piles onto d4 and completes queenside development.', 'Las blancas colocan el alfil activo fuera de la cadena; presión lenta: tu …Cc6 se amontona sobre d4 y completa el desarrollo de dama.'),
  10: l('White solidifies quietly — no bite in it; your …Bf5 still escapes before …e6 shuts it in.', 'Las blancas se solidifican en calma; sin mordida: tu …Af5 aún escapa antes de que …e6 lo encierre.'),
  12: l('White develops with no threat yet; …e6 closes the wall, preparing …Bd6/…Qb6.', 'Las blancas desarrollan sin amenaza aún: …e6 cierra el muro, preparando …Ad6/…Db6.'),
}

const SLAV_QC2_THEIR_NOTES = {
  0: l('White claims the centre and opens the dark bishop — solid but slow to attack; your …d5 meets it head-on.', 'Las blancas toman el centro y abren el alfil negro; sólido pero lento para atacar: tu …d5 le hace frente.'),
  2: l('White attacks d5, but c-pawn becomes a target; …c6 guards d5 without blocking the bishop.', 'Las blancas atacan d5, pero el peón c se vuelve objetivo: …c6 guarda d5 sin bloquear al alfil.'),
  4: l('White develops and controls e5 — quiet, nothing threatened; your …Nf6 develops and keeps the central tension flexible.', 'Las blancas desarrollan y controlan e5; tranquilo, nada amenazado: tu …Cf6 desarrolla y mantiene flexible la tensión central.'),
  6: l('White defends c4 with the queen — early queen moves cost time; …dxc4 makes it prove itself.', 'Las blancas defienden c4 con la dama; las salidas tempranas cuestan tiempo: …dxc4 le obliga a demostrarlo.'),
  8: l('White recaptures with the queen, centralised but exposed — your …Bf5 develops actively while the queen sits offside.', 'Las blancas recapturan con la dama, centralizada pero expuesta: tu …Af5 desarrolla activo mientras la dama está fuera de juego.'),
  10: l('White solidifies and prepares the bishops — passive; your …e6 builds the wall, the bishop already out.', 'Las blancas se solidifican y preparan los alfiles; pasivas: tu …e6 construye el muro, con el alfil ya fuera.'),
  12: l('White finally develops and pressures d5 — no real threat; your …Be7 chooses safety, since the queen makes …Bb4 pointless.', 'Las blancas por fin desarrollan y presionan d5; sin amenaza real: tu …Ae7 elige seguridad, pues la dama hace inútil …Ab4.'),
  14: l('White completes development quietly — nothing forced; your …O-O castles and eyes the c-file for counterplay.', 'Las blancas completan el desarrollo en calma; nada forzado: tu …O-O enroca y mira la columna c para el contrajuego.'),
}

const SLAV_NF3_THEIR_NOTES = {
  0: l('White claims the centre and opens the dark bishop — solid but slow to attack; your …d5 meets it head-on.', 'Las blancas toman el centro y abren el alfil negro; sólido pero lento para atacar: tu …d5 le hace frente.'),
  2: l('White develops flexibly, postponing c4 — less immediate pressure; your …Nf6 develops and waits for White to commit.', 'Las blancas desarrollan flexible, posponiendo c4; menos presión inmediata: tu …Cf6 desarrolla y espera a que se comprometan.'),
  4: l('White chooses a quiet wall instead of pressure on d5 — slow; your …Bf5 brings the bishop outside first.', 'Las blancas eligen un muro tranquilo en vez de presión sobre d5; lento: tu …Af5 saca primero al alfil.'),
  6: l('White finally challenges d5 — but your bishop already escaped; your …c6 guards d5, the Slav bodyguard.', 'Las blancas por fin desafían d5, pero tu alfil ya escapó: tu …c6 guarda d5, el guardaespaldas eslavo.'),
  8: l('White develops with no threat to d5 yet; …e6 closes the wall, bishop already outside.', 'Las blancas desarrollan sin amenaza sobre d5 aún: …e6 cierra el muro, alfil ya fuera.'),
  10: l('White develops modestly, preparing to castle — passive; your …Bd6 posts the bishop actively, facing the centre.', 'Las blancas desarrollan modestamente, preparando el enroque; pasivas: tu …Ad6 coloca al alfil activo, mirando al centro.'),
  12: l('White castles into a slow maneuvering game — nothing forced; your …O-O castles too, then …Nbd7 and a central break.', 'Las blancas enrocan hacia una partida lenta de maniobras; nada forzado: tu …O-O enroca también, luego …Cbd7 y una ruptura central.'),
}




export const SLAV_INFO: SystemInfo = {
  id: 'slav',
  side: 'b',
  family: 'vs-d4',
  name: { en: 'Slav Defence', es: 'Defensa Eslava' },
  tagline: {
    en: 'Hold d5, free the bishop — then counterpunch',
    es: 'Sostén d5, libera el alfil y contraataca',
  },
}

export const SLAV: Lesson[] = [
  {
    id: 'slav-setup',
    category: 'systems',
    system: 'slav',
    level: 1,
    side: 'b',
    title: l('Build the Slav from move one', 'Construye la Eslava desde la primera jugada'),
    intro: l(
      'You will build the Slav with your own hands: guided first, then from memory, then against the five White setups you actually meet.',
      'Construirás la Eslava con tus propias manos: primero guiado, luego de memoria y después contra las cinco estructuras blancas que realmente verás.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after(SLAV_MAIN_LINE),
          before: lastMoveOf(SLAV_MAIN_LINE),
        text: l(
          'Slav setup: d5 guarded by c6, bishop outside, king safe.',
          'Estructura eslava: d5 guardado por c6, alfil fuera, rey a salvo.',
        ),
        arrows: [...arrows('route', 'c8f5'), ...arrows('key', 'd5c4')],
        marks: marks('key', 'c6 d5 f5 c4'),
      },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'guided', line: SLAV_MAIN_LINE, notes: SLAV_MAIN_NOTES, theirNotes: SLAV_MAIN_THEIR_NOTES, text: l('Against the main Nc3 line, follow the arrows and build the Open Slav.', 'Contra la línea principal de Cc3, sigue las flechas y construye la Eslava Abierta.') },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: SLAV_MAIN_LINE, notes: SLAV_MAIN_NOTES, theirNotes: SLAV_MAIN_THEIR_NOTES, text: l('Now rebuild the main Open Slav from memory.', 'Ahora reconstruye la Eslava Abierta principal de memoria.') },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'guided', line: SLAV_QUIET_LINE, notes: SLAV_QUIET_NOTES, theirNotes: SLAV_QUIET_THEIR_NOTES, text: l('White chooses quiet e3. Follow the arrows: bishop outside, wall, active development.', 'Las blancas eligen la tranquila e3. Sigue las flechas: alfil fuera, muro y desarrollo activo.') },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: SLAV_QUIET_LINE, notes: SLAV_QUIET_NOTES, theirNotes: SLAV_QUIET_THEIR_NOTES, text: l('The quiet e3 setup from memory.', 'La estructura contra la tranquila e3, de memoria.') },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: SLAV_EXCHANGE_LINE, notes: SLAV_EXCHANGE_NOTES, theirNotes: SLAV_EXCHANGE_THEIR_NOTES, text: l('White exchanges early. From memory: symmetry, but never passive.', 'Las blancas cambian pronto. De memoria: simetría, pero nunca pasividad.') },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: SLAV_QC2_LINE, notes: SLAV_QC2_NOTES, theirNotes: SLAV_QC2_THEIR_NOTES, text: l('White tries Qc2. From memory: make the queen spend time, then develop actively.', 'Las blancas prueban Dc2. De memoria: haz que la dama gaste tiempo y desarrolla activo.') },
      { kind: 'walk', fen: INITIAL,
          before: INITIAL_LAST, side: 'b', mode: 'recall', line: SLAV_NF3_LINE, notes: SLAV_NF3_NOTES, theirNotes: SLAV_NF3_THEIR_NOTES, text: l('White postpones c4. From memory: free the bishop, then answer c4 with …c6.', 'Las blancas posponen c4. De memoria: libera el alfil y responde a c4 con …c6.') },
      {
        kind: 'concept',
        fen: after(SLAV_MAIN_LINE),
          before: lastMoveOf(SLAV_MAIN_LINE),
        text: l(
          'Constants: …d5, …c6 bodyguard, bishop out before …e6.',
          'Constantes: …d5, guardaespaldas …c6, alfil fuera antes de …e6.',
        ),
        marks: marks('key', 'c6 d5 f5'),
      },
    ],
  },
  {
    id: 'slav-1',
    category: 'systems',
    system: 'slav',
    level: 2,
    side: 'b',
    title: l('Slav: hold the centre', 'Eslava: sostén el centro'),
    intro: l(
      'The Slav is the Caro-Kann’s sister against 1.d4: …c6 supports …d5 without locking in the light bishop. Learn the setup, its freedom, and its one loose pawn.',
      'La Eslava es la hermana de la Caro-Kann contra 1.d4: …c6 sostiene …d5 sin encerrar al alfil claro. Aprende la estructura, su libertad y su único peón flojo.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: SLAV_START,
          before: SLAV_START_LAST,
        text: l(
          '…c6 is the bodyguard: cxd5 meets a pawn recapture, not drift.',
          '…c6 es el guardaespaldas: cxd5 recibe una recaptura de peón, no deriva.',
        ),
        arrows: [...arrows('threat', 'c4d5'), ...arrows('key', 'c6d5')],
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: SLAV_QUIET,
          before: SLAV_QUIET_LAST,
        text: l('Bishop outside first — before the pawn locks its diagonal.', 'Primero el alfil por fuera, antes de que el peón cierre su diagonal.'),
        moves: uci(SLAV_QUIET, 'Bf5'),
        why: l(
          '…Bf5! is the Slav move in its purest form. Because …e6 has not been played, the bishop reaches an active post; only then do you lock the structure with …e6.',
          '¡…Af5! es la jugada eslava en estado puro. Como …e6 aún no se ha jugado, el alfil llega a un puesto activo; solo después cierras la estructura con …e6.',
        ),
        arrows: arrows('key', 'c8f5'),
        marks: marks('key', 'f5'),
      },
      {
        kind: 'puzzle',
        fen: SLAV_QB3,
          before: SLAV_QB3_LAST,
        text: l('Answer pressure with counterpressure — defend and challenge at once.', 'Responde a la presión con contrapresión: defiende y desafía a la vez.'),
        moves: uci(SLAV_QB3, 'Qb6'),
        why: l(
          '…Qb6! defends b7, challenges White’s queen and keeps d5 firm. The Slav answers pressure with counterpressure, not passivity.',
          '¡…Db6! defiende b7, desafía a la dama blanca y mantiene firme d5. La Eslava responde a la presión con contrapresión, no con pasividad.',
        ),
        arrows: arrows('key', 'd8b6'),
        marks: marks('key', 'b6'),
      },
      {
        kind: 'concept',
        fen: 'rn2kb1r/pp2pppp/1qp5/3n1b2/3P4/1Q2PN2/PP1B1PPP/RN2KB1R b KQkq - 1 7',
        text: l(
          '…Qb6 answers Qb3: defend actively.',
          '…Db6 responde a Db3: defiende activamente.',
        ),
        arrows: arrows('key', 'd8b6'),
        marks: marks('key', 'b6'),
      },
    ],
  },
  {
    id: 'slav-2',
    category: 'systems',
    system: 'slav',
    level: 3,
    side: 'b',
    title: l('Slav pawn-break plans', 'Planes de ruptura Eslava'),
    intro: l(
      'The Open Slav is not greed: …dxc4 is a timed release of tension. Learn when …b5 is a real resource, why a4 is White’s answer, and how to develop without losing the thread.',
      'La Eslava Abierta no es avaricia: …dxc4 es una liberación medida de la tensión. Aprende cuándo …b5 es un recurso real, por qué a4 es la respuesta blanca y cómo desarrollarte sin perder el hilo.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: SLAV_OPEN,
          before: SLAV_OPEN_LAST,
        text: l(
          '…dxc4 wins no pawn yet — it releases tension and buys a majority.',
          '…dxc4 aún no gana un peón: libera tensión y compra una mayoría.',
        ),
        arrows: arrows('key', 'd5c4'),
        marks: marks('key', 'c4'),
      },
      {
        kind: 'puzzle',
        fen: GELLER,
          before: GELLER_LAST,
        text: l('Shield the advanced pawn with the queenside push.', 'Protege al peón avanzado con el avance de dama.'),
        moves: uci(GELLER, 'b5'),
        why: l(
          '…b5! supports c4 and forces White to calculate every advance. e5 can be met by …Nd5, when Black’s queenside mass and central knight compensate for White’s space.',
          '¡…b5! sostiene c4 y obliga a las blancas a calcular cada avance. e5 puede responderse con …Cd5, cuando la masa de dama negra y el caballo central compensan el espacio blanco.',
        ),
        arrows: [...arrows('key', 'b7b5'), ...arrows('route', 'f6d5')],
        marks: marks('key', 'c4 d5'),
      },
      {
        kind: 'puzzle',
        fen: B4_POSITION,
          before: B4_POSITION_LAST,
        text: l('Push the chain one more square — the knight must retreat.', 'Avanza la cadena una casilla más: el caballo debe retroceder.'),
        moves: uci(B4_POSITION, 'b4'),
        why: l(
          '…b4! is the resource that turns defence into counterplay. White’s knight must retreat, Black gains queenside space, and …Ba6 can next protect the c4 pawn from afar.',
          '¡…b4! es el recurso que convierte defensa en contrajuego. El caballo blanco debe retroceder, las negras ganan espacio en el ala de dama y …Aa6 puede proteger después el peón de c4 desde lejos.',
        ),
        arrows: [...arrows('key', 'b5b4'), ...arrows('route', 'c3b1')],
        marks: marks('key', 'b4 c4'),
      },
      {
        kind: 'puzzle',
        fen: GELLER,
          before: GELLER_LAST,
        text: l('Rehearse the shield — buy time and queenside space, not material.', 'Repite el escudo: compra tiempo y espacio de dama, no material.'),
        moves: uci(GELLER, 'b5'),
        why: l(
          '…b5! protects c4 and asks White to prove the centre. You are not grabbing material; you are buying time and queenside space.',
          '¡…b5! protege c4 y exige a las blancas demostrar su centro. No estás acumulando material; compras tiempo y espacio en el ala de dama.',
        ),
        arrows: [...arrows('key', 'b7b5'), ...arrows('route', 'f6d5')],
        marks: marks('key', 'b5 c4'),
      },
      {
        kind: 'concept',
        fen: 'rnbqkb1r/p4ppp/2p1pn2/1p6/2pPP3/2N2N2/PP2BPPP/R1BQ1RK1 b kq - 1 7',
        text: l(
          'Pawn shield up: …b5 meets e4.',
          'Escudo de peón arriba: …b5 responde a e4.',
        ),
        arrows: [...arrows('key', 'b7b5'), ...arrows('route', 'f6d5')],
        marks: marks('key', 'b5 c4'),
      },
    ],
  },
  {
    id: 'slav-3',
    category: 'systems',
    system: 'slav',
    level: 4,
    side: 'b',
    title: l('Slav traps and tactics', 'Trampas y táctica Eslava'),
    intro: l(
      'Slav tactics grow from loose queensides and overextended centres. Learn the knight jump that hunts White’s queen, the quiet bishop resource, and the central sacrifice that rips open e4.',
      'La táctica eslava nace de flancos de dama flojos y centros sobreextendidos. Aprende el salto de caballo que caza la dama blanca, el discreto recurso del alfil y el sacrificio central que rompe e4.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: EXCHANGE_QB3,
          before: EXCHANGE_QB3_LAST,
        text: l(
          'Exchange Slav: meet the queen sortie actively — jump at her before the pressure becomes real.',
          'Eslava de cambio: responde activamente a la salida de dama: salta sobre ella antes de que la presión sea real.',
        ),
        arrows: [...arrows('threat', 'b3b7'), ...arrows('key', 'c6a5')],
        marks: marks('weak', 'b7'),
      },
      {
        kind: 'puzzle',
        fen: EXCHANGE_QB3,
          before: EXCHANGE_QB3_LAST,
        text: l('Jump at the queen — she must spend a move rescuing herself.', 'Salta sobre la dama: debe gastar un movimiento en rescatarse.'),
        moves: uci(EXCHANGE_QB3, 'Na5'),
        why: l(
          '…Na5! attacks the queen and eyes c4. White must spend a move rescuing the queen, and the pressure on b7 disappears before it becomes real.',
          '¡…Ca5! ataca a la dama y apunta a c4. Las blancas deben gastar una jugada en rescatarla, y la presión sobre b7 desaparece antes de volverse real.',
        ),
        arrows: arrows('key', 'c6a5'),
        marks: marks('key', 'a5 c4'),
      },
      {
        kind: 'puzzle',
        fen: NB1_POSITION,
          before: NB1_POSITION_LAST,
        text: l('Protect your advanced pawn with a quiet bishop move.', 'Protege tu peón avanzado con una jugada tranquila de alfil.'),
        moves: uci(NB1_POSITION, 'Ba6'),
        why: l(
          '…Ba6! guards c4 along the long diagonal. Now Bxc4 simply loses the bishop to …Bxc4, so White must spend even more time untangling.',
          '¡…Aa6! defiende c4 en la gran diagonal. Ahora Axc4 simplemente pierde el alfil tras …Axc4, así que las blancas deben gastar aún más tiempo en desenredarse.',
        ),
        arrows: arrows('key', 'c8a6 a6c4'),
        marks: marks('key', 'a6 c4'),
      },
      {
        kind: 'puzzle',
        fen: GREEDY_BXC4,
          before: GREEDY_BXC4_LAST,
        text: l('White grabbed anyway — show why the distant guard mattered.', 'Las blancas robaron igualmente: muestra por qué importaba el guardián lejano.'),
        moves: uci(GREEDY_BXC4, 'Bxc4'),
        why: l(
          '…Bxc4 wins the bishop. The pawn was bait on a long diagonal. This is how the Open Slav punishes opponents who grab first and calculate later.',
          '…Axc4 gana el alfil. El peón era cebo en una gran diagonal. Así castiga la Eslava Abierta a quienes capturan primero y calculan después.',
        ),
        arrows: arrows('key', 'a6c4'),
        marks: marks('weak', 'c4'),
      },
      {
        kind: 'puzzle',
        fen: CENTRAL_COMBO,
          before: CENTRAL_COMBO_LAST,
        text: l('Tear the centre open.', 'Desgarra el centro.'),
        moves: uci(CENTRAL_COMBO, 'Bxe4 fxe4 Nxe4 Bd2 Qxd4 Nxe4 Qxe4+'),
        why: l(
          'The sacrifice is temporary: …Bxe4, …Nxe4 and …Qxd4 strip the e4 centre; careless recapture meets …Qxe4+. Destruction and activity, not a free piece.',
          'El sacrificio es temporal: …Axe4, …Cxe4 y …Dxd4 desmantelan el centro e4; recapturar descuidado recibe …Dxe4+. Destrucción y actividad, no una pieza gratis.',
        ),
        arrows: arrows('key', 'f5e4 f6e4 d8d4'),
        marks: marks('weak', 'e4 d4 e1'),
      },
      {
        kind: 'puzzle',
        fen: EXCHANGE_QB3,
          before: EXCHANGE_QB3_LAST,
        text: l('Automatic — hit the queen again before the pressure becomes real.', 'Automático: golpea otra vez a la dama antes de que la presión sea real.'),
        moves: uci(EXCHANGE_QB3, 'Na5'),
        why: l(
          '…Na5! is the active answer: hit the queen before b7 becomes a real problem. Counterpunching early is how the Slav punishes queen raids.',
          '¡…Ca5! es la respuesta activa: golpea a la dama antes de que b7 sea un problema real. Contragolpear pronto es como la Eslava castiga las salidas de dama.',
        ),
        arrows: arrows('key', 'c6a5'),
        marks: marks('key', 'a5 c4'),
      },
      {
        kind: 'concept',
        fen: 'r2qkb1r/pp1bpppp/5n2/nB1p4/3P1B2/2N1P3/PPQ2PPP/R3K1NR b KQkq - 6 9',
        text: l(
          '…Na5 automatic: queen raids die young.',
          '…Ca5 automático: las incursiones de dama mueren jóvenes.',
        ),
        arrows: arrows('key', 'c6a5'),
        marks: marks('key', 'a5 c4'),
      },
    ],
  },
]
