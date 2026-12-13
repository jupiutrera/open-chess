import type { Lesson } from '../lessonData'
import type { SystemInfo } from './index'
import { after, lastMoveOf, arrows, l, marks, uci } from './build'

// Sources studied: Kiril Georgiev, Fighting the London System (primary); GothamChess
// "A Weapon Against the London System" and London-system videos for White's plans. Text is original.

export const ANTI_LONDON_INFO: SystemInfo = {
  id: 'anti-london',
  side: 'b',
  family: 'beat',
  counters: 'london',
  name: { en: 'Fighting the London', es: 'Contra el sistema Londres' },
  tagline: { en: 'Hit b2 and d4, hunt the bishop, keep …e5 alive', es: 'Presiona b2 y d4, caza el alfil y guarda …e5' },
}

const C4TRICK = after('d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2')
const C4TRICK_LAST = lastMoveOf('d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2')
const BD3_TRAP = after('d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6 Nbd2 Be7 Nh4 Be4 f3')
const BD3_TRAP_LAST = lastMoveOf('d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6 Nbd2 Be7 Nh4 Be4 f3')
const LAZY_E5 = after('d4 d5 Bf4 c5 e3 cxd4 exd4 Nc6 c3 f6 Nd2')
const LAZY_E5_LAST = lastMoveOf('d4 d5 Bf4 c5 e3 cxd4 exd4 Nc6 c3 f6 Nd2')
const GREEDY_B4 = after('d4 d5 Nf3 Nf6 Bf4 c5 dxc5 Nc6 b4')
const GREEDY_B4_LAST = lastMoveOf('d4 d5 Nf3 Nf6 Bf4 c5 dxc5 Nc6 b4')
const ALBIN_E4 = after('d4 d5 Bf4 c5 e4')
const ALBIN_E4_LAST = lastMoveOf('d4 d5 Bf4 c5 e4')
const QUEEN_GREED = after('d4 d5 Bf4 c5 e3 Nc6 c3 Nf6 Nd2 Bf5 Ngf3 e6 Qa4 Nd7 Bb5 Rc8 Bxc6 Rxc6 Qxa7')
const QUEEN_GREED_LAST = lastMoveOf('d4 d5 Bf4 c5 e3 Nc6 c3 Nf6 Nd2 Bf5 Ngf3 e6 Qa4 Nd7 Bb5 Rc8 Bxc6 Rxc6 Qxa7')

const START = after('')
const START_LAST = lastMoveOf('')
const AL_MAIN = 'd4 Nf6 Nf3 d5 Bf4 g6 e3 Bg7 Bd3 O-O c3 c5 Nbd2 Nh5'
const AL_MAIN_NOTES = {
  1: l('Develop the knight first. You are ready for both Nf3 and the accelerated Bf4 without changing your plan.', 'Desarrolla primero el caballo. Estás listo tanto para Cf3 como para el acelerado Af4 sin cambiar tu plan.'),
  3: l('Claim d5 before White’s pyramid settles. The pawn gives your fianchetto a solid centre behind it.', 'Toma d5 antes de que la pirámide blanca se asiente. Ese peón da a tu fianchetto un centro sólido detrás.'),
  5: l('Fianchetto now. The g7 bishop will guard your king and pressure d4 after …c5.', 'Fianchetta ahora. El alfil de g7 protegerá a tu rey y presionará d4 tras …c5.'),
  7: l('The bishop completes the shield. You are not copying White; you are preparing a counterattack.', 'El alfil completa el escudo. No copias a las blancas; preparas un contraataque.'),
  9: l('Castle early. Your king must be safe before you open the centre with …c5.', 'Enroca pronto. Tu rey debe estar seguro antes de abrir el centro con …c5.'),
  11: l('Hit d4 now. The London bishop has left the queenside, so the centre pawn is no longer untouchable.', 'Golpea d4 ahora. El alfil londinense dejó el flanco de dama, así que el peón central ya no es intocable.'),
  13: l('White committed the knight to d2. Hunt the London bishop before it retreats or becomes protected.', 'Las blancas comprometieron el caballo en d2. Caza el alfil londinense antes de que retroceda o quede protegido.'),
}
const AL_MAIN_THEIR_NOTES = {
  0: l('White claims central space and prepares the London bishop, but gives you a fixed target; your …Nf6 stays flexible.', 'Las blancas toman espacio central y preparan el alfil londinense, pero te dan un objetivo fijo; tu …Cf6 sigue flexible.'),
  2: l('White develops and controls e5, but spends a tempo before the pyramid; your …d5 fixes a central target.', 'Las blancas desarrollan y controlan e5, pero gastan un tiempo antes de la pirámide; tu …d5 fija un objetivo central.'),
  4: l('White develops the bishop before e3, but abandons b2; your …g6 refuses a passive structure.', 'Las blancas sacan el alfil antes de e3, pero abandonan b2; tu …g6 rechaza una estructura pasiva.'),
  6: l('White supports d4 but narrows the bishop’s retreat; your …Bg7 finishes the kingside shell.', 'Las blancas apoyan d4 pero estrechan la retirada del alfil; tu …Ag7 completa la coraza de rey.'),
  8: l('White develops actively and aims toward h7, but does nothing for d4; your castling comes first.', 'Las blancas desarrollan activamente y apuntan a h7, pero no hacen nada por d4; tu enroque va primero.'),
  10: l('White completes the pyramid and protects d4, yet chooses a slow setup; your …c5 attacks the base.', 'Las blancas completan la pirámide y protegen d4, pero eligen una estructura lenta; tu …c5 ataca la base.'),
  12: l('White develops while backing e4 and f3, but commits before h3; your …Nh5 hunts the bishop.', 'Las blancas desarrollan apoyando e4 y f3, pero se comprometen antes de h3; tu …Ch5 caza al alfil.'),
}
const AL_ACCEL = 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 d5 c3 O-O Bd3 c5 Nbd2 Nh5'
const AL_ACCEL_NOTES = {
  1: l('Same first move. …Nf6 waits to see which London move order White chooses.', 'La misma primera jugada. …Cf6 espera ver qué orden del Londres eligen las blancas.'),
  3: l('The accelerated Bf4 does not change the recipe: fianchetto and keep the position compact.', 'El acelerado Af4 no cambia la receta: fianchetto y posición compacta.'),
  5: l('The bishop comes to g7 before …d5, so your kingside is already organised.', 'El alfil llega a g7 antes de …d5, así que tu flanco de rey ya está organizado.'),
  7: l('Now claim d5. White has spent two moves on Bf4 and e3, so your counterplay is on time.', 'Ahora toma d5. Las blancas gastaron dos tiempos en Af4 y e3, así que tu contrajuego llega a tiempo.'),
  9: l('Castle before touching the centre. Safety first, pressure second.', 'Enroca antes de tocar el centro. Primero seguridad, después presión.'),
  11: l('The same …c5 hit works here too. d4 is the London pawn you keep questioning.', 'El mismo golpe …c5 también funciona aquí. d4 es el peón londinense que sigues interrogando.'),
  13: l('Nbd2 is the signal. Your knight jumps to h5 and asks what White is doing with the bishop.', 'Cbd2 es la señal. Tu caballo salta a h5 y pregunta qué harán las blancas con el alfil.'),
}
const AL_ACCEL_THEIR_NOTES = {
  0: l('White claims central space and prepares the London bishop, but gives you a fixed target; your …Nf6 stays flexible.', 'Las blancas toman espacio central y preparan el alfil londinense, pero te dan un objetivo fijo; tu …Cf6 sigue flexible.'),
  2: l('White accelerates the bishop to stop …e5, but neglects b2 even earlier; your …g6 still builds the compact shell.', 'Las blancas aceleran el alfil para frenar …e5, pero descuidan b2 aún antes; tu …g6 igualmente construye la coraza compacta.'),
  4: l('White supports d4 but narrows the bishop’s retreat; your …Bg7 finishes the kingside shell.', 'Las blancas apoyan d4 pero estrechan la retirada del alfil; tu …Ag7 completa la coraza de rey.'),
  6: l('White develops and guards e5, but reveals the standard setup; your …d5 anchors the centre.', 'Las blancas desarrollan y vigilan e5, pero revelan la estructura estándar; tu …d5 ancla el centro.'),
  8: l('White completes the pyramid and protects d4, yet chooses a slow setup; you castle before touching it.', 'Las blancas completan la pirámide y protegen d4, pero eligen una estructura lenta; tú enrocas antes de tocarla.'),
  10: l('White aims at h7 and finishes development, but ignores queenside pressure; your …c5 questions d4.', 'Las blancas apuntan a h7 y completan el desarrollo, pero ignoran la presión lateral; tu …c5 interroga d4.'),
  12: l('White develops while backing e4 and f3, but commits before h3; your …Nh5 hunts the bishop.', 'Las blancas desarrollan apoyando e4 y f3, pero se comprometen antes de h3; tu …Ch5 caza al alfil.'),
}
const AL_H3 = 'd4 Nf6 Nf3 d5 Bf4 g6 e3 Bg7 h3 O-O Be2 c5 c3 b6 Nbd2 Bb7 O-O Nc6'
const AL_H3_NOTES = {
  1: l('Develop the knight and invite White to show the London setup.', 'Desarrolla el caballo e invita a las blancas a mostrar la estructura del Londres.'),
  3: l('Take your share of the centre with …d5.', 'Toma tu parte del centro con …d5.'),
  5: l('Choose the Grünfeld shell: the fianchetto fights the London without needing …e6.', 'Elige la coraza Grünfeld: el fianchetto combate el Londres sin necesitar …e6.'),
  7: l('The g7 bishop is your long-term defender and central spy.', 'El alfil de g7 es tu defensor a largo plazo y tu espía central.'),
  9: l('White spent a move on h3. Castle calmly; the bishop hunt is no longer urgent.', 'Las blancas gastaron un tiempo en h3. Enroca tranquilo; la caza del alfil ya no es urgente.'),
  11: l('Attack d4 with …c5 before White’s pieces coordinate around it.', 'Ataca d4 con …c5 antes de que las piezas blancas se coordinen alrededor.'),
  13: l('Use …b6 to keep c5 alive. Do not release the tension unless you gain something concrete.', 'Usa …b6 para mantener vivo c5. No sueltes la tensión sin ganar algo concreto.'),
  15: l('The second bishop joins from b7, pointing at the centre instead of sitting behind e6.', 'El segundo alfil entra desde b7, apuntando al centro en vez de quedarse detrás de e6.'),
  17: l('Finish development with …Nc6. Now d4 is under real, lasting pressure.', 'Completa el desarrollo con …Cc6. Ahora d4 sufre una presión real y duradera.'),
}
const AL_H3_THEIR_NOTES = {
  0: l('White claims central space and prepares the London bishop, but gives you a fixed target; your …Nf6 stays flexible.', 'Las blancas toman espacio central y preparan el alfil londinense, pero te dan un objetivo fijo; tu …Cf6 sigue flexible.'),
  2: l('White develops and controls e5, but spends a tempo before the pyramid; your …d5 fixes a central target.', 'Las blancas desarrollan y controlan e5, pero gastan un tiempo antes de la pirámide; tu …d5 fija un objetivo central.'),
  4: l('White develops the bishop before e3, but abandons b2; your …g6 refuses a passive structure.', 'Las blancas sacan el alfil antes de e3, pero abandonan b2; tu …g6 rechaza una estructura pasiva.'),
  6: l('White supports d4 but narrows the bishop’s retreat; your …Bg7 finishes the kingside shell.', 'Las blancas apoyan d4 pero estrechan la retirada del alfil; tu …Ag7 completa la coraza de rey.'),
  8: l('White spends a tempo preventing …Nh5 and preserving Bf4, but delays development; you castle calmly.', 'Las blancas gastan un tiempo evitando …Ch5 y conservando Af4, pero retrasan el desarrollo; tú enrocas tranquilo.'),
  10: l('White develops the bishop and prepares castling, but poses no immediate threat; your …c5 hits d4.', 'Las blancas desarrollan el alfil y preparan el enroque, pero no amenazan de inmediato; tu …c5 golpea d4.'),
  12: l('White reinforces the pyramid yet blocks the queen knight; your …b6 supports c5 without releasing tension.', 'Las blancas refuerzan la pirámide pero bloquean al caballo de dama; tu …b6 apoya c5 sin soltar tensión.'),
  14: l('White finally develops toward e4 and c4, but is a tempo slow; your …Bb7 joins the central pressure.', 'Las blancas por fin desarrollan hacia e4 y c4, pero van un tiempo lentas; tu …Ab7 se une a la presión central.'),
  16: l('White secures the king and connects rooks, but has not resolved the centre; your …Nc6 finishes development with pressure.', 'Las blancas aseguran al rey y conectan torres, pero no resuelven el centro; tu …Cc6 completa el desarrollo presionando.'),
}
const AL_QB6 = 'd4 Nf6 Nf3 d5 Bf4 g6 e3 Bg7 Be2 O-O O-O c5 c3 Nc6 Ne5 Qb6 Qb3 c4'
const AL_QB6_NOTES = {
  1: l('Start with the knight. You still aim for the same compact Grünfeld shell.', 'Empieza con el caballo. Sigues apuntando a la misma coraza compacta Grünfeld.'),
  3: l('Build the d5 point first. Every later hit depends on this central anchor.', 'Construye primero el punto d5. Cada golpe posterior depende de este ancla central.'),
  5: l('The fianchetto keeps your king safe and avoids giving White a fixed target.', 'El fianchetto mantiene seguro a tu rey y evita dar a las blancas un objetivo fijo.'),
  7: l('The bishop belongs on g7 in this system, even when White chooses Be2.', 'El alfil pertenece a g7 en este sistema, aunque las blancas elijan Ae2.'),
  9: l('Castle before starting the counterplay. Never let the centre open with your king at home.', 'Enroca antes del contrajuego. Nunca dejes que el centro se abra con tu rey en casa.'),
  11: l('Challenge d4 immediately. White must now decide how to defend the centre.', 'Desafía d4 de inmediato. Las blancas deben decidir cómo defender el centro.'),
  13: l('Develop with pressure. …Nc6 attacks d4 and prepares the queen sortie.', 'Desarrolla con presión. …Cc6 ataca d4 y prepara la salida de dama.'),
  15: l('White still has no knight on d2. Hit b2 with …Qb6 before the defence is organised.', 'Las blancas aún no tienen caballo en d2. Golpea b2 con …Db6 antes de que organicen la defensa.'),
  17: l('When Qb3 appears, …c4 kicks the queen and wins space with tempo.', 'Cuando aparece Db3, …c4 expulsa a la dama y gana espacio con tempo.'),
}
const AL_QB6_THEIR_NOTES = {
  0: l('White claims central space and prepares the London bishop, but gives you a fixed target; your …Nf6 stays flexible.', 'Las blancas toman espacio central y preparan el alfil londinense, pero te dan un objetivo fijo; tu …Cf6 sigue flexible.'),
  2: l('White develops and controls e5, but spends a tempo before the pyramid; your …d5 fixes a central target.', 'Las blancas desarrollan y controlan e5, pero gastan un tiempo antes de la pirámide; tu …d5 fija un objetivo central.'),
  4: l('White develops the bishop before e3, but abandons b2; your …g6 refuses a passive structure.', 'Las blancas sacan el alfil antes de e3, pero abandonan b2; tu …g6 rechaza una estructura pasiva.'),
  6: l('White supports d4 but narrows the bishop’s retreat; your …Bg7 finishes the kingside shell.', 'Las blancas apoyan d4 pero estrechan la retirada del alfil; tu …Ag7 completa la coraza de rey.'),
  8: l('White develops the bishop and prepares castling, but poses no immediate threat; your castling comes first.', 'Las blancas desarrollan el alfil y preparan el enroque, pero no amenazan de inmediato; tu enroque va primero.'),
  10: l('White castles and completes the setup before defending b2; your …c5 starts the queenside questions.', 'Las blancas enrocan y completan la estructura antes de defender b2; tu …c5 inicia las preguntas laterales.'),
  12: l('White props up d4 but leaves the queen knight at home; your …Nc6 attacks the centre again.', 'Las blancas apuntalan d4 pero dejan en casa al caballo de dama; tu …Cc6 ataca otra vez el centro.'),
  14: l('White seizes the outpost before you can free yourself, but neglects b2; your …Qb6 strikes there.', 'Las blancas toman el puesto antes de que te liberes, pero descuidan b2; tu …Db6 golpea ahí.'),
  16: l('White covers b2, offering a trade but exposing the queen; …c4 kicks it with tempo.', 'Las blancas cubren b2 ofreciendo cambio, pero exponen a su dama; …c4 la expulsa con tiempo.'),
}
const AL_JOBAVA = 'd4 Nf6 Nc3 d5 Bf4 g6 e3 Bg7 Qd2 O-O O-O-O c5'
const AL_JOBAVA_NOTES = {
  1: l('The knight move is flexible. Against Nc3 you can still use the same central idea.', 'La jugada de caballo es flexible. Contra Cc3 aún puedes usar la misma idea central.'),
  3: l('Meet the Jobava knight with …d5. Do not let e4 arrive unchallenged.', 'Responde al caballo Jobava con …d5. No permitas que e4 llegue sin oposición.'),
  5: l('Fianchetto anyway. You need fast development because White is preparing a direct attack.', 'Fianchetta igualmente. Necesitas desarrollo rápido porque las blancas preparan un ataque directo.'),
  7: l('The bishop is a defender first here: White’s queen and bishop will aim at h6.', 'Aquí el alfil es primero un defensor: la dama y el alfil blancos apuntarán a h6.'),
  9: l('Castle at once. You cannot waste time when White is clearly going long.', 'Enroca de inmediato. No puedes perder tiempo cuando las blancas irán largo.'),
  11: l('Strike back with …c5 before the h-pawn starts running. Counterplay must come first.', 'Contraataca con …c5 antes de que el peón h empiece a correr. El contrajuego debe llegar primero.'),
}
const AL_JOBAVA_THEIR_NOTES = {
  0: l('White claims central space and prepares the London bishop, but gives you a fixed target; your …Nf6 stays flexible.', 'Las blancas toman espacio central y preparan el alfil londinense, pero te dan un objetivo fijo; tu …Cf6 sigue flexible.'),
  2: l('White chooses the Jobava knight and prepares e4, but blocks the c-pawn; your …d5 stops the centre rolling.', 'Las blancas eligen el caballo Jobava y preparan e4, pero bloquean el peón c; tu …d5 impide que el centro ruede.'),
  4: l('White develops the bishop before e3, but abandons b2; your …g6 refuses a passive structure.', 'Las blancas sacan el alfil antes de e3, pero abandonan b2; tu …g6 rechaza una estructura pasiva.'),
  6: l('White supports the centre before committing the queen, but spends another move inside; your …Bg7 races to safety.', 'Las blancas apoyan el centro antes de comprometer la dama, pero gastan otra jugada dentro; tu …Ag7 corre a seguridad.'),
  8: l('White connects queen and bishop for Bh6, but commits the queen early; your castling cannot wait.', 'Las blancas conectan dama y alfil para Ah6, pero comprometen pronto la dama; tu enroque no puede esperar.'),
  10: l('White declares a kingside pawn storm and invites a race; your …c5 counterpunches before h4 starts.', 'Las blancas anuncian una avalancha contra el rey e invitan a la carrera; tu …c5 contragolpea antes de h4.'),
}

const ANTI_LONDON_SETUP: Lesson = {
  id: 'anti-london-setup',
  category: 'systems',
  system: 'anti-london',
  level: 1,
  side: 'b',
  title: l('Build the anti-London from move one', 'Construye el anti-Londres desde la primera jugada'),
  intro: l(
    'Do not just recognise the anti-London — play it. Build the Grünfeld shell by hand, then repeat it against the move orders London players actually choose.',
    'No reconozcas solo el anti-Londres: juégalo. Construye la coraza Grünfeld con tus manos y repítela contra los órdenes que realmente eligen los jugadores del Londres.',
  ),
  steps: [
    {
      kind: 'concept',
      fen: after(AL_MAIN),
          before: lastMoveOf(AL_MAIN),
      text: l(
        'The shell: …Nf6, …d5, …g6, …Bg7, castled, …c5 hits d4.',
        'La coraza: …Cf6, …d5, …g6, …Ag7, enroque y …c5 golpea d4.',
      ),
      arrows: [...arrows('plan', 'c7c5 f6h5'), ...arrows('route', 'f8g7')],
      marks: [marks('key', 'd4')[0], marks('key', 'f4')[0]],
    },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: AL_MAIN, notes: AL_MAIN_NOTES, theirNotes: AL_MAIN_THEIR_NOTES, text: l('Play the whole anti-London vs the standard setup.', 'Juega todo el anti-Londres contra la estructura estándar.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_MAIN, notes: AL_MAIN_NOTES, theirNotes: AL_MAIN_THEIR_NOTES, text: l('Now from memory. Same shell, same timing, no arrows.', 'Ahora de memoria. Misma coraza, misma sincronización, sin flechas.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'guided', line: AL_ACCEL, notes: AL_ACCEL_NOTES, theirNotes: AL_ACCEL_THEIR_NOTES, text: l('White accelerates with 2.Bf4. Same recipe, follow arrows.', 'Las blancas aceleran con 2.Af4. La misma receta, sigue las flechas.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_ACCEL, notes: AL_ACCEL_NOTES, theirNotes: AL_ACCEL_THEIR_NOTES, text: l('The accelerated London from memory. Same shell, different order.', 'El Londres acelerado de memoria. Misma coraza, orden distinto.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_H3, notes: AL_H3_NOTES, theirNotes: AL_H3_THEIR_NOTES, text: l('White spends h3. Memory: keep c5 alive with …b6.', 'Las blancas gastan h3. De memoria: mantén vivo c5 con …b6.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_QB6, notes: AL_QB6_NOTES, theirNotes: AL_QB6_THEIR_NOTES, text: l('White delays Nbd2. Memory: …Qb6 timing, then …c4.', 'Las blancas retrasan Cbd2. De memoria: …Db6 y luego …c4.') },
    { kind: 'walk', fen: START,
          before: START_LAST, side: 'b', mode: 'recall', line: AL_JOBAVA, notes: AL_JOBAVA_NOTES, theirNotes: AL_JOBAVA_THEIR_NOTES, text: l('The Jobava knight. Memory: develop fast, castle, …c5.', 'El caballo Jobava. De memoria: desarrolla rápido, enroca y …c5.') },
    {
      kind: 'concept',
      fen: after(AL_MAIN),
          before: lastMoveOf(AL_MAIN),
      text: l(
        'Timing rules: …Nh5 when White commits, …Qb6 when d2 is empty.',
        'La sincronización manda: …Ch5 si se comprometen, …Db6 si d2 está vacía.',
      ),
      marks: [marks('key', 'g7')[0], marks('key', 'c5')[0], marks('key', 'd5')[0]],
      arrows: arrows('plan', 'f6h5 d8b6 b7b6'),
    },
  ],
}

export const ANTI_LONDON: Lesson[] = [
  ANTI_LONDON_SETUP,
  {
    id: 'anti-london-1',
    category: 'systems',
    system: 'anti-london',
    level: 2,
    side: 'b',
    title: l('Hit the London center', 'Golpea el centro del Londres'),
    intro: l(
      'The London wants a quiet pyramid. Do not admire it: attack d4 with …c5, attack loose b2 with …Qb6, and keep a central break ready.',
      'El Londres quiere una pirámide tranquila. No la admires: ataca d4 con …c5, presiona el vulnerable b2 con …Db6 y guarda una ruptura central.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('d4 d5 Bf4 c5'),
          before: lastMoveOf('d4 d5 Bf4 c5'),
        text: l(
          'Meet Bf4 with …c5 at once: d4 is no longer a safe rock.',
          'Responde a Af4 con …c5 enseguida: d4 ya no es una roca segura.',
        ),
        arrows: [...arrows('plan', 'c7c5'), ...arrows('threat', 'c5d4')],
        marks: marks('key', 'd4'),
      },
      {
        kind: 'puzzle',
        fen: C4TRICK,
          before: C4TRICK_LAST,
        text: l('The bishop only works guarded — develop it, then hunt theirs.', 'El alfil solo funciona guardado: desarróllalo y luego caza el suyo.'),
        moves: uci(C4TRICK, 'Bf5 Qc1 Nh5'),
        why: l(
          '…Bf5! works because Qxd5 meets …Nxd5. After the retreat, …Nh5 hunts Bf4 — the bishop falls or flees.',
          '¡…Af5! funciona porque Dxd5 recibe …Cxd5. Tras la retirada, …Ch5 caza Af4: el alfil cae o huye.',
        ),
        arrows: arrows('route', 'f6h5 f5e4'),
        marks: marks('key', 'f4'),
      },
      {
        kind: 'concept',
        fen: 'r3kb1r/pp2pp1p/1qn3p1/3p1b1n/2pP4/2P1PNB1/PP2BPPP/RNQ1K2R b KQkq - 1 10',
        text: l('…Bf5, then …Nh5: White’s favourite bishop is hunted out.', '…Af5 y luego …Ch5: el alfil favorito blanco es cazado.'),
        arrows: arrows('route', 'f6h5 f5e4'),
        marks: marks('key', 'f4'),
      },
    ],
  },
  {
    id: 'anti-london-2',
    category: 'systems',
    system: 'anti-london',
    level: 3,
    side: 'b',
    title: l('Pressure, tension, counterplay', 'Presión, tensión y contrajuego'),
    intro: l(
      'Now turn the opening hits into middlegame plans: when to use …Qb6, when to choose …Qd7, how the …c4 clamp works, and how to answer White’s central breaks.',
      'Ahora convierte los golpes de apertura en planes de medio juego: cuándo usar …Db6, cuándo elegir …Dd7, cómo funciona la pinza de …c4 y cómo responder a las rupturas blancas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: after('d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6 Nbd2 Be7 Be2 O-O h3 Rfc8'),
          before: lastMoveOf('d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6 Nbd2 Be7 Be2 O-O h3 Rfc8'),
        text: l(
          'Classical shell first: queen safe, bishops out, rook c8, then …Bd6.',
          'Primero la coraza clásica: dama segura, alfiles fuera, torre c8 y luego …Ad6.',
        ),
        arrows: [...arrows('plan', 'b6d8 f8d6 b7b5'), ...arrows('route', 'f8c8')],
        marks: marks('key', 'c4'),
      },
      {
        kind: 'puzzle',
        fen: after('d4 d5 Bf4 Nf6 e3 e6 Nd2 Bd6 Bg3 O-O Ngf3 c5 c3 Nc6 Ne5 Qc7 f4 cxd4 exd4 g6 Bd3'),
          before: lastMoveOf('d4 d5 Bf4 Nf6 e3 e6 Nd2 Bd6 Bg3 O-O Ngf3 c5 c3 Nc6 Ne5 Qc7 f4 cxd4 exd4 g6 Bd3'),
        text: l('White rushed Ne5. Attack knight and bishop together.', 'Las blancas se precipitaron con Ce5. Ataca caballo y alfil a la vez.'),
        moves: uci(after('d4 d5 Bf4 Nf6 e3 e6 Nd2 Bd6 Bg3 O-O Ngf3 c5 c3 Nc6 Ne5 Qc7 f4 cxd4 exd4 g6 Bd3'), 'Nh5 Qf3 f6'),
        why: l(
          '…Nh5! attacks the London bishop, and …f6 kicks the knight from e5. White’s “strong” outpost was only strong if Black slept. Undermine it before it becomes permanent.',
          '¡…Ch5! ataca el alfil del Londres y …f6 expulsa al caballo de e5. El puesto “fuerte” blanco solo lo era si las negras dormían. Socávalo antes de que sea permanente.',
        ),
        arrows: [...arrows('threat', 'h5g3 f7f6'), ...arrows('plan', 'e6e5')],
        marks: marks('key', 'e5'),
      },
      {
        kind: 'puzzle',
        fen: after('d4 Nf6 Nf3 d5 Bf4 g6 e3 Bg7 Be2 O-O O-O c5 c3 Nc6 Ne5'),
          before: lastMoveOf('d4 Nf6 Nf3 d5 Bf4 g6 e3 Bg7 Be2 O-O O-O c5 c3 Nc6 Ne5'),
        text: l('No knight guards d2. Hit b2, then kick the queen.', 'Ningún caballo defiende d2. Golpea b2 y expulsa a la dama.'),
        moves: uci(after('d4 Nf6 Nf3 d5 Bf4 g6 e3 Bg7 Be2 O-O O-O c5 c3 Nc6 Ne5'), 'Qb6 Qb3 c4'),
        why: l(
          '…Qb6 hits b2 while Nb1-d2 is unavailable. After Qb3, …c4 gains space with tempo.',
          '…Db6 golpea b2 mientras Cb1-d2 no está disponible. Tras Db3, …c4 gana espacio con tempo.',
        ),
        arrows: [...arrows('threat', 'b6b2'), ...arrows('plan', 'c5c4')],
        marks: marks('weak', 'b2'),
      },
      {
        kind: 'concept',
        fen: 'r1b2rk1/1p2ppbp/1pn2np1/3pN3/2pP1B2/2P1PN1P/PP1NBPPP/R4RK1 b - - 1 11',
        text: l('…Qb6 at the perfect moment — …c4 kicks the queen with tempo.', '…Db6 en el momento perfecto: …c4 expulsa a la dama con tempo.'),
        arrows: [...arrows('threat', 'b6b2'), ...arrows('plan', 'c5c4')],
        marks: marks('weak', 'b2'),
      },
    ],
  },
  {
    id: 'anti-london-3',
    category: 'systems',
    system: 'anti-london',
    level: 4,
    side: 'b',
    title: l('Punish London autopilot', 'Castiga el piloto automático'),
    intro: l(
      'London players often repeat moves without reading the board. These traps punish greedy pawns, premature queen hunts and move-order laziness.',
      'Los jugadores del Londres repiten jugadas sin leer el tablero. Estas trampas castigan peones codiciosos, cazas prematuras y pereza en el orden de jugadas.',
    ),
    steps: [
      {
        kind: 'concept',
        fen: C4TRICK,
          before: C4TRICK_LAST,
        text: l(
          '…Bf5 needs Nf6 guarding d5 first — without it, Qxf5 wins.',
          '…Af5 necesita primero Cf6 defendiendo d5; sin eso, Dxf5 gana.',
        ),
        arrows: [...arrows('key', 'f6d5'), ...arrows('threat', 'c2f5 f5d5')],
        marks: marks('key', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: BD3_TRAP,
          before: BD3_TRAP_LAST,
        text: l('The knight is trapped near the corner — deflect its guard with the bishop.', 'El caballo está atrapado junto a la esquina: desvía a su guardián con el alfil.'),
        moves: uci(BD3_TRAP, 'Bd3 Bxd3 cxd3'),
        why: l(
          '…Bd3! is a deflection. After Bxd3, …cxd3 buries a pawn in White’s camp while the h4 knight is trapped in a shoebox: f3 stole its retreat and …g5 is coming.',
          '¡…Ad3! es una desviación. Tras Axd3, …cxd3 entierra un peón en el campo blanco mientras el caballo de h4 queda atrapado: f3 le robó la retirada y viene …g5.',
        ),
        arrows: [...arrows('key', 'e4d3'), ...arrows('threat', 'c4d3')],
        marks: marks('weak', 'h4'),
      },
      {
        kind: 'puzzle',
        fen: LAZY_E5,
          before: LAZY_E5_LAST,
        text: l('Robot c3 and Nd2? Take the centre, start the roller.', '¿c3 y Cd2 robóticos? Toma el centro y arranca la avalancha.'),
        moves: uci(LAZY_E5, 'e5 Bg3 h5'),
        why: l(
          '…e5! is guarded by Nc6, so Bxe5 fails. Then …h5 threatens …g5 — pawns hunt the bishop.',
          '¡…e5! está protegida por Cc6, así que Axe5 falla. Luego …h5 amenaza …g5: los peones cazan al alfil.',
        ),
        arrows: [...arrows('plan', 'e7e5 h7h5 g7g5'), ...arrows('key', 'c6e5')],
        marks: marks('key', 'e5'),
      },
      {
        kind: 'puzzle',
        fen: GREEDY_B4,
          before: GREEDY_B4_LAST,
        text: l('White overextended on the queenside — punish the loose pawn.', 'Las blancas se extendieron de más en la dama: castiga al peón suelto.'),
        moves: uci(GREEDY_B4, 'Nb4'),
        why: l(
          '…Nb4! exploits the holes behind b4. The knight eyes c2 and d5, and chasing it with a3 can walk into a fork. Greed created dark-square holes before White developed.',
          '¡…Cb4! explota los huecos detrás de b4. El caballo apunta a c2 y d5, y expulsarlo con a3 puede caer en una horquilla. La codicia creó huecos de casillas negras antes del desarrollo.',
        ),
        arrows: [...arrows('key', 'c6b4'), ...arrows('threat', 'b4c2 b4d5')],
        marks: [marks('weak', 'b4')[0], marks('key', 'c2')[0]],
      },
      {
        kind: 'puzzle',
        fen: ALBIN_E4,
          before: ALBIN_E4_LAST,
        text: l('White copied the counter-gambit in the centre — accept and develop.', 'Las blancas copiaron el contra-gambito en el centro: acepta y desarróllate.'),
        moves: uci(ALBIN_E4, 'dxe4 d5 Nf6'),
        why: l(
          '…dxe4! takes the pawn without fear. After d5, …Nf6 develops while attacking the advanced pawn. White has space, but also a target; Black has not fallen behind in development.',
          '¡…dxe4! toma el peón sin miedo. Tras d5, …Cf6 desarrolla atacando el peón avanzado. Las blancas tienen espacio, pero también un objetivo; las negras no van atrasadas en desarrollo.',
        ),
        arrows: [...arrows('key', 'd5e4'), ...arrows('threat', 'f6d5')],
        marks: marks('weak', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: QUEEN_GREED,
          before: QUEEN_GREED_LAST,
        text: l('Queen ate a7, king still central. Punish the raid now.', 'La dama comió a7 con el rey central. Castiga la incursión ya.'),
        moves: uci(QUEEN_GREED, 'Bd3'),
        why: l(
          '…Bd3! plants the bishop centrally. The king cannot castle; the queen must waste time escaping.',
          '¡…Ad3! planta el alfil en el centro. El rey no puede enrocar y la dama pierde tiempo escapando.',
        ),
        arrows: [...arrows('key', 'f5d3'), ...arrows('threat', 'd8a8 c6c8')],
        marks: marks('weak', 'a7'),
      },
      {
        kind: 'concept',
        fen: '3qkb1r/Qp1n1ppp/b1r1p3/2ppN3/3P1B2/1NP1P3/PP3PPP/R3K2R b KQk - 4 12',
        text: l('…Bd3 in the centre: White’s king stays stuck, queen exiled.', '…Ad3 en el centro: el rey blanco queda clavado y la dama exiliada.'),
        arrows: [...arrows('key', 'f5d3'), ...arrows('threat', 'd8a8 c6c8')],
        marks: marks('weak', 'a7'),
      },
    ],
  },
]
