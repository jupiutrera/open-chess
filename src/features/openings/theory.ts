/**
 * Strategic theory for the starter packs: what the system is trying to achieve, the plans each
 * side pursues, and the mistakes that ruin it — the missing layer between memorized lines and
 * actual understanding. Authored in Spanish and English next to the data; other languages fall
 * back to English through the content overlay mechanism (localize/localizeList).
 *
 * Writing rules: one idea per bullet, concrete squares and files over abstraction, active voice,
 * no sentences a club player would need a dictionary for.
 */

export interface PackTheory {
  packId: string
  /** what this system is trying to achieve — the one-paragraph answer to "why am I playing this" */
  goal: { es: string; en: string }
  /** your typical plans, in rough order of how often they decide games */
  plans: { es: string[]; en: string[] }
  /** what the opponent will try against you — so nothing in the first fifteen moves is a surprise */
  opponent: { es: string[]; en: string[] }
  /** the typical ways players ruin this system — knowing them is half the value */
  mistakes: { es: string[]; en: string[] }
  /** ply count into the pack's first line where the system's signature position appears */
  signaturePly: number
}

export const PACK_THEORY: PackTheory[] = [
  {
    packId: 'italian-white',
    signaturePly: 6,
    goal: {
      en: 'Build a perfect centre and keep a permanent target on f7. The Italian is a long game: you develop fast, castle early, and only then strike with d4. You are not trying to win in ten moves — you are trying to reach move fifteen with better pieces, a stronger centre, and a weakness in Black\u2019s camp that never goes away.',
      es: 'Construye un centro perfecto y mantén un objetivo permanente en f7. La italiana es una partida larga: desarrollas rápido, te enrocas pronto y solo entonces golpeas con d4. No intentas ganar en diez jugadas — intentas llegar a la jugada quince con mejores piezas, un centro más fuerte y una debilidad en el bando negro que nunca desaparece.',
    },
    plans: {
      en: [
        'c3 then d4 — the central break. Prepare it quietly; when the centre opens, your pieces should already be pointing at it.',
        'Re1 and pressure down the e-file — once the centre moves, the half-open file is a road into Black\u2019s position.',
        'Ideas with Ng5 once Black has castled — f7 is defended only by the king, and a second attacker can decide the game on the spot.',
        'Slow improving moves are not wasted time — Nbd2-f1-g3, h3, a4. With the better centre you can afford to improve one square at a time.',
      ],
      es: [
        'c3 y luego d4 — la ruptura central. Prepárala en silencio; cuando el centro se abra, tus piezas ya deben apuntar hacia él.',
        'Te1 y presión por la columna e — cuando el centro se mueva, la columna semiabierta es una autopista hacia la posición negra.',
        'Ideas con Cg5 una vez que las negras se enrocan — f7 solo lo defiende el rey, y un segundo atacante puede decidir la partida en el acto.',
        'Las jugadas lentas de mejora no son tiempo perdido — Cbd2-f1-g3, h3, a4. Con mejor centro puedes permitirte mejorar casilla a casilla.',
      ],
    },
    opponent: {
      en: [
        '...d5 central strikes — Black wants to hit the centre before you do. Answer with calm development, not panic.',
        '...Bg4 pins — Black will try to make your d4 break impossible by pinning the knight on f3.',
        '...Na5 bishop hunts — your Italian bishop is the star of the show; expect Black to spend time trying to trade it off.',
        'Sharp counterplay in the Two Knights — ...Ng4 ideas and early tactics. This is where knowing the first moves actually matters.',
      ],
      es: [
        'Golpes centrales con ...d5 — las negras quieren golpear el centro antes que tú. Responde con desarrollo tranquilo, no con pánico.',
        'Clavadas con ...Ag4 — las negras intentarán imposibilitar tu ruptura d4 clavando el caballo de f3.',
        'Cacerías del alfil con ...Ca5 — tu alfil italiano es la estrella; espera que las negras gasten tiempos en cambiarlo.',
        'Contraagudos en la Defensa de los Dos Caballos — ideas con ...Cg4 y táctica temprana. Aquí es donde conocer las primeras jugadas sí importa.',
      ],
    },
    mistakes: {
      en: [
        'Playing d4 before castling — an open centre with your king still in the middle is how the Italian loses games, not how it wins them.',
        'Forgetting the queen bishop exists — it has no rush, but once the centre is fixed it belongs on g5 or e3, not c1.',
        'Memorizing moves without the reason — the whole system is one idea: centre first, f7 always. If you know why, the moves find themselves.',
      ],
      es: [
        'Jugar d4 antes de enrocar — un centro abierto con tu rey en el medio es como la italiana pierde partidas, no como las gana.',
        'Olvidar que el alfil de dama existe — no tiene prisa, pero una vez fijado el centro pertenece a g5 o e3, no a c1.',
        'Memorizar jugadas sin el porqué — todo el sistema es una idea: primero el centro, f7 siempre. Si sabes el porqué, las jugadas se encuentran solas.',
      ],
    },
  },
  {
    packId: 'london-white',
    signaturePly: 6,
    goal: {
      en: 'Build a wall that cannot be broken, then attack behind it. The London is a system, not an opening: same triangle (d4, e3, c3), same piece placement, against almost anything Black does. You trade theoretical sharpness for a position you cannot lose in the first ten moves — and then attack with pieces that never had to defend anything.',
      es: 'Construye un muro que no se puede romper y ataca detrás de él. El Londres es un sistema, no una apertura: mismo triángulo (d4, e3, c3), mismas piezas, contra casi cualquier cosa que hagan las negras. Cambias agudeza teórica por una posición que no puedes perder en las primeras diez jugadas — y luego atacas con piezas que nunca tuvieron que defender nada.',
    },
    plans: {
      en: [
        'Ne5 — the outpost of the whole system. A knight on e5 attacks, restricts, and often cannot be removed without concessions.',
        'h3 before you are asked — give the London bishop the h2 retreat square, so ...Nh5 never wins it.',
        'Bg3 against ...Bd6 — never trade your good bishop for their bad one; make them solve their problem piece themselves.',
        'Attack with pieces, not pawns — Bd3, Qf3 or Qc2, rooks to the centre. The wall stays closed; your pieces go around it.',
      ],
      es: [
        'Ce5 — el puesto avanzado de todo el sistema. Un caballo en e5 ataca, restringe y a menudo no se puede expulsar sin concesiones.',
        'h3 antes de que te lo pidan — dale al alfil de Londres la casilla de retirada h2, para que ...Ch5 nunca lo cace.',
        'Ag3 contra ...Ad6 — nunca cambies tu alfil bueno por su alfil malo; haz que resuelvan ellos su pieza problema.',
        'Ataca con piezas, no con peones — Ad3, Df3 o Dc2, torres al centro. El muro permanece cerrado; tus piezas lo rodean.',
      ],
    },
    opponent: {
      en: [
        '...Qb6 hitting b2 — the standard test of the London. Answer with Qc1 or Qb3 and keep building; do not weaken the wall to defend b2.',
        '...c5 pressure on d4 — they will chip at the base of your triangle. c3 holds; recapture calmly and continue.',
        '...Nh5 hunting your bishop — h3 and the g3/h2 retreats keep your star piece alive.',
        '...Bf5 mirroring your setup — Bb5 pins and pressure; the mirror usually turns out worse for the second player.',
      ],
      es: [
        '...Db6 golpeando b2 — la prueba clásica del Londres. Responde con Dc1 o Db3 y sigue construyendo; no debilites el muro por defender b2.',
        'Presión con ...c5 sobre d4 — picotearán la base de tu triángulo. c3 aguanta; recaptura con calma y continúa.',
        '...Ch5 cazando tu alfil — h3 y las retiradas a g3/h2 mantienen viva a tu pieza estrella.',
        '...Af5 imitando tu esquema — Ab5 clava y presiona; el espejo suele salir peor para quien copia.',
      ],
    },
    mistakes: {
      en: [
        'Playing e3 before the bishop is out — the moment e3 comes first, you are no longer playing the London; you are playing a bad opening with a locked-in bishop.',
        'Exchanging on d6 — every bishop trade solves Black\u2019s worst piece for free. Retreat instead.',
        'Falling asleep — solid does not mean automatic. After move ten you must actually attack something, or the wall becomes your own cage.',
      ],
      es: [
        'Jugar e3 antes de sacar el alfil — en cuanto e3 va primero, ya no juegas el Londres: juegas una mala apertura con un alfil encerrado.',
        'Cambiar en d6 — cada cambio de alfiles resuelve gratis la peor pieza de las negras. Retrocede en su lugar.',
        'Quedarte dormido — sólido no significa automático. Tras la jugada diez hay que atacar algo de verdad, o el muro se convierte en tu propia jaula.',
      ],
    },
  },
  {
    packId: 'caro-black',
    signaturePly: 7,
    goal: {
      en: 'Come out of the opening healthy, then win the endgame. The Caro-Kann trades space for health: no bad bishop (it develops before ...e6), no weak squares, no theoretical minefields. White gets a little more room; you get a position that cannot be tactically destroyed — and endgames your opponent will not enjoy playing.',
      es: 'Sal de la apertura sano y gana el final. La Caro-Kann cambia espacio por salud: sin alfil malo (se desarrolla antes de ...e6), sin casillas débiles, sin campos de minas teóricos. Las blancas obtienen algo más de espacio; tú obtienes una posición que no se puede destruir tácticamente — y finales que tu rival no disfrutará.',
    },
    plans: {
      en: [
        '...Bf5 before ...e6 — the bishop escapes the pawn chain first. This is the entire point of the opening; everything else is detail.',
        '...c5 or ...e5 breaks once developed — you conceded White space in the centre; now attack it.',
        'Simple development is a feature — ...Nf6, ...e6, ...Be7, castle. You are never worse out of the opening; that is the bargain working.',
        'Endgames are your reward — with no weaknesses and a healthy structure, every trade of pieces moves the game toward your comfort zone.',
      ],
      es: [
        '...Af5 antes de ...e6 — el alfil escapa primero de la cadena de peones. Esta es toda la razón de la apertura; lo demás es detalle.',
        'Rupturas con ...c5 o ...e5 una vez desarrollado — concediste espacio central a las blancas; ahora atácalo.',
        'El desarrollo simple es una virtud — ...Cf6, ...e6, ...Ae7, enroque. Nunca sales peor de la apertura; es el trato funcionando.',
        'Los finales son tu recompensa — sin debilidades y con estructura sana, cada cambio de piezas acerca la partida a tu terreno.',
      ],
    },
    opponent: {
      en: [
        'The Advance variation (e5) — White grabs space before you are ready. Hit the base of the chain with ...c5 immediately.',
        'The Exchange variation — White gives up central tension hoping for a dull draw. Develop, play chess, and let their lack of ambition show.',
        'The Panov-Botvinnik (c4) — isolated queen pawn positions. Blockade the pawn, trade pieces, and collect in the endgame.',
        'Offbeat tries like the Fantasy (f3) — White knows you cannot be tricked in the main lines, so they try weirdness. Principled central play refutes it.',
      ],
      es: [
        'La variante de Avance (e5) — las blancas ganan espacio antes de que estés listo. Golpea la base de la cadena con ...c5 de inmediato.',
        'La variante del Cambio — las blancas renuncian a la tensión central buscando unas tablas aburridas. Desarrolla, juega al ajedrez y deja que su falta de ambición se note.',
        'El Panov-Botvinnik (c4) — posiciones de peón aislado. Bloquea el peón, cambia piezas y cobra en el final.',
        'Intentos raros como la Fantasía (f3) — las blancas saben que no te pueden sorprender en las líneas principales, así que prueban rarezas. El juego central con principios las refuta.',
      ],
    },
    mistakes: {
      en: [
        'Playing ...e6 before the bishop is out — one careless move order and your best minor piece is locked in; you have reinvented the French with a tempo less.',
        'Confusing solid with passive — if you never play ...c5 or ...e5, White\u2019s space advantage slowly strangles you. Solid means safe, not asleep.',
        'Grabbing pawns early — b2-hunting queen adventures are how Caro players lose. You chose the healthy opening; play healthy chess.',
      ],
      es: [
        'Jugar ...e6 antes de sacar el alfil — un descuido en el orden y tu mejor pieza menor queda encerrada; has reinventado la francesa con un tiempo menos.',
        'Confundir sólido con pasivo — si nunca juegas ...c5 o ...e5, la ventaja de espacio blanca te estrangula despacio. Sólido significa seguro, no dormido.',
        'Capturar peones temprano — las aventuras de la dama cazando b2 son como pierden los jugadores de Caro. Elegiste la apertura sana; juega ajedrez sano.',
      ],
    },
  },
  {
    packId: 'nimzo-black',
    signaturePly: 5,
    goal: {
      en: 'Control the centre with pieces instead of pawns — then damage White\u2019s structure and attack the damage all game. The Nimzo-Indian is hypermodern: you pin the knight on c3, double White\u2019s c-pawns with ...Bxc3 when the moment is right, and prove that the big centre is a target, not a strength.',
      es: 'Controla el centro con piezas en vez de peones — luego daña la estructura blanca y ataca el daño toda la partida. La Nimzoindia es hipermoderna: clavas el caballo de c3, doblas los peones de c con ...Axc3 en el momento justo y demuestras que el gran centro es un objetivo, no una fortaleza.',
    },
    plans: {
      en: [
        '...Bxc3 at the right moment — when White cannot recapture toward the centre, take and leave permanent doubled pawns. Then attack c4 for the rest of the game.',
        '...c5 and ...d5 breaks — hit the centre while the pin ties down the knight that defends it. The Nimzo is a siege, not a race.',
        'Castle early, attack late — you are the one with the positional trumps; time works for you.',
        'Closed positions favour your knights — once the centre locks, outposts like c4 and e4 belong to you.',
      ],
      es: [
        '...Axc3 en el momento justo — cuando las blancas no pueden recapturar hacia el centro, toma y deja peones doblados permanentes. Luego ataca c4 el resto de la partida.',
        'Rupturas con ...c5 y ...d5 — golpea el centro mientras la clavada inmoviliza al caballo que lo defiende. La Nimzo es un asedio, no una carrera.',
        'Enrócate pronto, ataca tarde — los triunfos posicionales son tuyos; el tiempo juega a tu favor.',
        'Las posiciones cerradas favorecen a tus caballos — cuando el centro se cierre, puestos como c4 y e4 son tuyos.',
      ],
    },
    opponent: {
      en: [
        'Qc2 lines — White protects the knight and avoids doubled pawns entirely. Fine: develop with ...O-O, ...b6 or ...d5 and play a normal good game.',
        'Solid e3 setups — White accepts a slow game. Standard Nimzo plans apply; nothing to fear.',
        'Aggressive f3 or Bg5 ideas — White tries to blow you off the board. Calm development refutes it: their centre is overextended, not strong.',
        'Avoiding the pin altogether (Nf3 first) — no knight on c3, no Nimzo. Fight the centre the classical way with ...d5.',
      ],
      es: [
        'Líneas con Dc2 — las blancas protegen el caballo y evitan del todo los peones doblados. Bien: desarrolla con ...O-O, ...b6 o ...d5 y juega una partida normal y buena.',
        'Esquemas sólidos con e3 — las blancas aceptan una partida lenta. Valen los planes estándar de la Nimzo; nada que temer.',
        'Ideas agresivas con f3 o Ag5 — las blancas intentan barrerte del tablero. El desarrollo tranquilo lo refuta: su centro está sobreextendido, no es fuerte.',
        'Evitar la clavada por completo (Cf3 primero) — sin caballo en c3 no hay Nimzo. Lucha por el centro a la manera clásica con ...d5.',
      ],
    },
    mistakes: {
      en: [
        'Trading the bishop on reflex — ...Bxc3 is a weapon, not a habit. Use it when the damage is permanent; a bishop given away for nothing is just a bishop lost.',
        'Never hitting the centre — if you neither play ...c5 nor ...d5, White\u2019s space advantage becomes real instead of theoretical.',
        'Forgetting which pieces win — after the centre closes, knights rule. Maneuver them to outposts instead of admiring the position.',
      ],
      es: [
        'Cambiar el alfil por reflejo — ...Axc3 es un arma, no una costumbre. Úsala cuando el daño sea permanente; un alfil regalado por nada es solo un alfil perdido.',
        'No golpear nunca el centro — si no juegas ni ...c5 ni ...d5, la ventaja de espacio blanca se vuelve real en vez de teórica.',
        'Olvidar qué piezas ganan — cuando el centro se cierra, mandan los caballos. Maniobra con ellos hacia los puestos avanzados en vez de admirar la posición.',
      ],
    },
  },
]

export function packTheory(packId: string): PackTheory | null {
  return PACK_THEORY.find((p) => p.packId === packId) ?? null
}
