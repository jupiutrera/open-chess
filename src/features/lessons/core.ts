import type { Lesson } from './lessonData'
import { arrows, marks } from './systems/build'

/** Basics, checkmates, tactics and endgames in principle-first format: Principle, Try, Land — then automatic drills. */
export const CORE_LESSONS: Lesson[] = [
  {
    id: 'hanging-pieces',
    category: 'basics',
    title: { es: 'Captura piezas indefensas', en: 'Capture undefended pieces' },
    intro: {
      es: 'Busca piezas indefensas antes de cada jugada. Capturarlas gratis gana partidas.',
      en: 'Scan for undefended pieces before every move. Free captures win games.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1',
        text: {
          es: 'Pieza indefensa: busca piezas que nada protege. Toma material gratis.',
          en: 'Undefended piece: scan for pieces nothing protects. Take free material.',
        },
        marks: marks('weak', 'd5'),
      },
      {
        kind: 'puzzle',
        fen: '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1',
        text: { es: 'Toma la dama gratis.', en: 'Take the free queen.' },
        moves: ['d1d5'],
        why: {
          es: 'Nada defiende d5: la torre captura la dama gratis. Busca primero piezas indefensas.',
          en: 'Nothing defends d5, so rook captures queen for nothing. Scan undefended pieces first.',
        },
        arrows: arrows('key', 'd1d5'),
      },
      {
        kind: 'concept',
        fen: '8/4k3/8/8/8/3R4/8/4K3 b - - 2 2',
        text: {
          es: 'Dama perdida: la torre queda y gana material gratis.',
          en: 'Queen gone, rook kept. Free piece wins material outright.',
        },
        marks: marks('key', 'd3'),
      },
    ],
  },
  {
    id: 'mate-in-one',
    category: 'checkmates',
    title: { es: 'Mates en una jugada', en: 'Mate in one' },
    intro: {
      es: 'Rey atacado sin escape, bloqueo ni captura: mate. Encuentra mates en una.',
      en: 'King attacked, no escape, block, or capture: checkmate. Find mates in one.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
        text: {
          es: 'Rey encerrado tras sus peones: mate de pasillo con un jaque.',
          en: 'Trapped king behind own pawns: back-rank mate needs one check.',
        },
        marks: marks('weak', 'g8'),
      },
      {
        kind: 'puzzle',
        fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
        text: { es: 'Mate en una. Encuentra el jaque.', en: 'Mate in one. Find the check.' },
        moves: ['a1a8'],
        why: {
          es: 'Ra8 da mate: sus peones encierran al rey y la torre cubre la octava. Sin escape.',
          en: 'Ra8 mates: own pawns trap king, rook covers eighth rank, no escape.',
        },
        arrows: arrows('key', 'a1a8'),
      },
      {
        kind: 'concept',
        fen: 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 1 1',
        text: {
          es: 'Mate: rey encerrado, torre en la octava, sin salida.',
          en: 'Mate: trapped king, rook on eighth, nowhere to run.',
        },
        marks: marks('weak', 'g8'),
      },
    ],
  },
  {
    id: 'smothered-mate',
    category: 'checkmates',
    title: { es: 'Mate de la coz', en: 'Smothered mate' },
    intro: {
      es: 'Sus propias piezas encierran al rey, así que un caballo solo da mate.',
      en: 'Own pieces cage the king, so one knight mates alone.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
        text: {
          es: 'Rey asfixiado por sus piezas: un caballo solo da mate.',
          en: 'King smothered by own pieces: lone knight mates alone.',
        },
        marks: marks('weak', 'g8'),
      },
      {
        kind: 'puzzle',
        fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
        text: { es: 'El caballo da mate solo. Busca el salto.', en: 'Knight mates alone. Find jump.' },
        moves: ['g5f7'],
        why: {
          es: 'Cf7 da jaque a un rey cuyas piezas bloquean todas las salidas. Asfixia.',
          en: 'Nf7 checks king whose own rook and pawns block every escape. Smothered.',
        },
        arrows: arrows('key', 'g5f7'),
      },
      {
        kind: 'concept',
        fen: '6rk/5Npp/8/8/8/8/8/6K1 b - - 1 1',
        text: {
          es: 'Mate: sus piezas asfixian al rey; el caballo no necesita ayuda.',
          en: 'Mate: own pieces smother king; knight needs no help.',
        },
        marks: marks('weak', 'g8'),
      },
    ],
  },
  {
    id: 'arabian-mate',
    category: 'checkmates',
    title: { es: 'Mate árabe', en: 'Arabian mate' },
    intro: {
      es: 'El caballo protege la torre y cubre salidas: la torre da mate en la esquina.',
      en: 'Knight guards rook and covers escapes: rook mates in corner.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1',
        text: {
          es: 'Torre y caballo acorralan al rey: el caballo protege la torre, cubre escapes.',
          en: 'Rook plus knight corner king: knight guards rook, covers escapes.',
        },
        marks: [...marks('weak', 'h8'), ...marks('key', 'f6')],
      },
      {
        kind: 'puzzle',
        fen: '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1',
        text: { es: 'La torre da mate al rey acorralado. Remata.', en: 'Rook mates cornered king. Finish it.' },
        moves: ['a7h7'],
        why: {
          es: 'Th7 es mate: el caballo protege la torre y cubre g8. Rey de esquina atrapado.',
          en: 'Rh7 mates: knight guards rook and covers g8. Corner king trapped.',
        },
        arrows: arrows('key', 'a7h7'),
      },
      {
        kind: 'concept',
        fen: '7k/7R/5N2/8/8/8/8/6K1 b - - 1 1',
        text: {
          es: 'Mate: torre protegida por el caballo, rey de esquina atrapado.',
          en: 'Mate: rook guarded by knight, cornered king trapped.',
        },
        marks: marks('weak', 'h8'),
      },
    ],
  },
  {
    id: 'forks',
    category: 'tactics',
    title: { es: 'Ataque doble', en: 'Forks' },
    intro: {
      es: 'Una pieza ataca dos objetivos; el rival solo salva uno.',
      en: 'One piece attacks two targets; opponent saves only one.',
    },
    steps: [
      {
        kind: 'concept',
        fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
        text: {
          es: 'Ataque doble: un jaque de caballo ataca rey y otra pieza.',
          en: 'Fork: one knight check attacks king and second piece.',
        },
        marks: marks('weak', 'a8 e8'),
      },
      {
        kind: 'puzzle',
        fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
        text: { es: 'Ataca rey y torre. Salta.', en: 'Fork king and rook. Jump.' },
        moves: ['b5c7', 'e8d7', 'c7a8'],
        why: {
          es: 'Cc7+ ataca rey y torre; el rey se mueve y el caballo toma la torre.',
          en: 'Nc7 forks king and rook; king moves, knight takes rook.',
        },
        arrows: arrows('key', 'b5c7'),
      },
      {
        kind: 'concept',
        fen: 'N7/3k4/8/8/8/8/8/4K3 b - - 0 2',
        text: {
          es: 'El caballo tomó la torre: el ataque doble obligó al rey a apartarse.',
          en: 'Knight took rook: fork forced king away from it.',
        },
        marks: marks('key', 'a8'),
      },
    ],
  },
  {
    id: 'pin',
    category: 'tactics',
    title: { es: 'Clavada', en: 'Pin' },
    intro: {
      es: 'Una pieza clavada no puede dejar su línea sin exponer al rey o pieza mayor.',
      en: 'Pinned piece cannot leave its line without exposing king or bigger piece.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '4k3/5ppp/8/4q3/8/N7/5PPP/R4K2 w - - 0 1',
        text: {
          es: 'Clavada: pieza atrapada en línea entre atacante y rey.',
          en: 'Pin: piece stuck on line between attacker and king.',
        },
        marks: [...marks('weak', 'e5'), ...marks('key', 'e8')],
      },
      {
        kind: 'puzzle',
        fen: '4k3/5ppp/8/4q3/8/N7/5PPP/R4K2 w - - 0 1',
        text: { es: 'Clava la dama al rey. Ataca.', en: 'Pin queen to king. Strike.' },
        moves: ['a1e1', 'e5e1', 'f1e1'],
        why: {
          es: 'Te1 clava la dama contra el rey; debe capturar y tu rey recaptura ganando dama.',
          en: 'Re1 pins queen against king; she must capture, king recaptures winning queen.',
        },
        arrows: arrows('key', 'a1e1'),
      },
      {
        kind: 'concept',
        fen: '8/4kppp/8/8/8/N7/4KPPP/8 b - - 2 3',
        text: {
          es: 'Dama clavada y perdida: el rey recapturó tras captura forzada.',
          en: 'Queen pinned and lost: king recaptured after forced capture.',
        },
        marks: marks('key', 'e2'),
      },
    ],
  },
  {
    id: 'skewer',
    category: 'tactics',
    title: { es: 'Enfilada', en: 'Skewer' },
    intro: {
      es: 'Ataca primero la pieza valiosa; al apartarse, expone la de detrás.',
      en: 'Hit valuable piece first; it moves, exposing piece behind.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '4q3/8/8/8/4k3/8/8/R5K1 w - - 0 1',
        text: {
          es: 'Enfilada: la pieza valiosa de delante se aparta, exponiendo la de detrás.',
          en: 'Skewer: valuable front piece moves, exposing piece behind.',
        },
        marks: marks('weak', 'e4 e8'),
      },
      {
        kind: 'puzzle',
        fen: '4q3/8/8/8/4k3/8/8/R5K1 w - - 0 1',
        text: { es: 'Enfila al rey, expone la dama. Jaque.', en: 'Skewer king, expose queen. Check.' },
        moves: ['a1e1', 'e4d5', 'e1e8'],
        why: {
          es: 'Te1+ obliga al rey a dejar la columna, exponiendo la dama. TxD gana dama.',
          en: 'Re1 forces king off e-file, exposing queen behind. Rxe8 wins queen.',
        },
        arrows: arrows('key', 'a1e1'),
      },
      {
        kind: 'concept',
        fen: '4R3/8/8/2k5/8/8/5K2/8 b - - 2 3',
        text: {
          es: 'El rey se apartó, la dama cayó: la enfilada ataca a través de pieza valiosa.',
          en: 'King moved, queen fell: skewer attacks through valuable piece.',
        },
        marks: marks('key', 'e8'),
      },
    ],
  },
  {
    id: 'discovered-attack',
    category: 'tactics',
    title: { es: 'Ataque a la descubierta', en: 'Discovered attack' },
    intro: {
      es: 'Mueve el bloqueo, abre la línea de atrás y crea dos amenazas a la vez.',
      en: 'Move blocker, uncover line behind, create two threats at once.',
    },
    steps: [
      {
        kind: 'concept',
        fen: 'q3k3/8/8/8/4B3/8/8/4R1K1 w - - 0 1',
        text: {
          es: 'Descubierta: mueve el bloqueo, descubre jaque de torre, ataca dama.',
          en: 'Discovered attack: move blocker, uncover rook check, hit queen.',
        },
        marks: [...marks('weak', 'a8'), ...marks('key', 'e4')],
      },
      {
        kind: 'puzzle',
        fen: 'q3k3/8/8/8/4B3/8/8/4R1K1 w - - 0 1',
        text: { es: 'Descubre el jaque de torre. Gana la dama.', en: 'Uncover rook check. Win queen.' },
        moves: ['e4a8'],
        why: {
          es: 'Aa8 mueve el bloqueo y captura la dama; la torre descubierta da jaque detrás.',
          en: 'Ba8 moves blocker and captures queen; rook check behind wins tempo.',
        },
        arrows: arrows('key', 'e4a8'),
      },
      {
        kind: 'concept',
        fen: 'B7/3k4/8/4R3/8/8/8/6K1 b - - 2 2',
        text: {
          es: 'Dama capturada, jaque descubierto: dos amenazas, una respuesta.',
          en: 'Queen captured, rook check uncovered: two threats, one answer.',
        },
        marks: marks('key', 'a8'),
      },
    ],
  },
  // endgames: principle first, then the learner executes the whole method against the engine (practice)
  {
    id: 'kq-vs-k',
    category: 'endgames',
    drill: 'kqk',
    title: { es: 'Rey y dama contra rey', en: 'King and queen vs king' },
    intro: {
      es: 'La dama encierra al rey en una caja que se encoge sin jaques; luego tu rey ayuda y da mate.',
      en: 'Queen walls king in shrinking box, no checks, then mates with king help.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '8/8/2Q5/4k3/8/8/8/4K3 b - - 1 1',
        before: ['h1', 'c6'],
        text: {
          es: 'Encoge la caja de la dama sin jaques; tu rey se une para dar mate.',
          en: 'Shrink queen’s box without checks; your king joins to mate.',
        },
        arrows: arrows('plan', 'c6c1 c6h6'),
        marks: marks('weak', 'e5'),
      },
      {
        kind: 'practice',
        fen: '8/8/8/4k3/8/8/8/4K2Q w - - 0 1',
        text: {
          es: 'Encierra al rey, encoge sin jaques, da mate.',
          en: 'Box king, shrink without checks, mate.',
        },
        goal: 'win',
      },
      {
        kind: 'concept',
        fen: '8/8/8/8/8/5KQk/8/8 b - - 1 1',
        text: {
          es: 'Mate: rey en caja, la dama cubre el borde, tu rey vigila.',
          en: 'Mate: boxed king, queen covers edge, your king guards.',
        },
        marks: marks('weak', 'h3'),
      },
    ],
  },
  {
    id: 'kr-vs-k',
    category: 'endgames',
    drill: 'krk',
    title: { es: 'Rey y torre contra rey', en: 'King and rook vs king' },
    intro: {
      es: 'La torre corta al rey con jaque; tu rey avanza desde la primera jugada y remata en el borde.',
      en: 'Rook cuts king off with check; your king marches up and mates on edge.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '8/8/8/R3k3/8/8/8/4K3 b - - 1 1',
        before: ['a1', 'a5'],
        text: {
          es: 'La torre corta al rey con jaque; tu rey avanza a ayudar.',
          en: 'Rook cuts king off with check; your king marches up to mate.',
        },
        arrows: [...arrows('plan', 'a5h5'), ...arrows('route', 'e1e3')],
      },
      {
        kind: 'practice',
        fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1',
        text: {
          es: 'Corta al rey, avanza tu rey, da mate.',
          en: 'Cut king off, march king, mate.',
        },
        goal: 'win',
      },
      {
        kind: 'concept',
        fen: '8/8/8/8/8/R7/2K5/k7 b - - 1 1',
        text: {
          es: 'Mate: torre en columna del borde, tu rey cubre las salidas.',
          en: 'Mate: rook on edge file, your king covers escapes.',
        },
        marks: marks('weak', 'a1'),
      },
    ],
  },
  {
    id: 'two-rooks',
    category: 'endgames',
    title: { es: 'Mate de la escalera', en: 'Ladder mate' },
    intro: {
      es: 'Dos torres se alternan jaques, subiendo peldaño a peldaño hasta el borde.',
      en: 'Two rooks alternate checks, climbing ladder rank by rank to edge mate.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '8/8/8/3k4/8/8/8/R3K2R w - - 0 1',
        text: {
          es: 'Dos torres alternan jaques, subiendo fila a fila hasta dar mate.',
          en: 'Two rooks alternate checks, climbing rank by rank to mate.',
        },
        arrows: arrows('plan', 'a1a5 h1h6'),
      },
      {
        kind: 'practice',
        fen: '8/8/8/3k4/8/8/8/R3K2R w - - 0 1',
        text: {
          es: 'Alterna jaques de torre subiendo la escalera. Da mate.',
          en: 'Alternate rook checks up ladder. Mate.',
        },
        goal: 'win',
      },
      {
        kind: 'concept',
        fen: 'k6R/6R1/8/8/8/8/8/4K3 b - - 9 5',
        text: {
          es: 'Mate: las torres subieron al borde y el rey quedó atrapado.',
          en: 'Mate: rooks climbed ladder to edge, king trapped.',
        },
        marks: marks('weak', 'a8'),
      },
    ],
  },
  {
    id: 'promote-pawn',
    category: 'endgames',
    title: { es: 'Corona el peón', en: 'Promote the pawn' },
    intro: {
      es: 'Con tu rey en sexta delante del peón siempre ganas: el rey guía, el peón corona.',
      en: 'King on sixth in front of pawn always wins: king leads, pawn queens.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
        text: {
          es: 'Rey en sexta delante del peón: el rey abre camino, el peón sigue.',
          en: 'King on sixth, in front of pawn: king leads, pawn follows, always wins.',
        },
        arrows: [...arrows('route', 'e6d6'), ...arrows('plan', 'e5e8')],
        marks: marks('key', 'd7 e7 f7'),
      },
      {
        kind: 'practice',
        fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
        text: {
          es: 'Rey primero, peón después. Corona seguro.',
          en: 'King first, pawn follows. Promote safely.',
        },
        goal: 'win',
      },
      {
        kind: 'concept',
        fen: '4Q3/3K4/5k2/8/8/8/8/8 b - - 0 4',
        text: {
          es: 'Dama segura junto al rey: el rey escoltó al peón hasta coronar.',
          en: 'Queen safe beside king: king escorted pawn home.',
        },
        marks: marks('key', 'e8'),
      },
    ],
  },
  {
    id: 'opposition',
    category: 'endgames',
    title: { es: 'La oposición', en: 'The opposition' },
    intro: {
      es: 'Reyes frente a frente con una casilla en medio: quien mueve debe ceder el paso.',
      en: 'Kings face off one square apart: mover must yield the doorway.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '8/8/4k3/8/4K3/4P3/8/8 w - - 0 1',
        text: {
          es: 'Oposición: reyes frente a frente, una casilla entre ellos. Quien mueve cede.',
          en: 'Opposition: kings face to face, one square between. Mover must step aside.',
        },
        marks: [...marks('weak', 'e5'), ...marks('key', 'd5 f5')],
      },
      {
        kind: 'practice',
        fen: '4k3/8/8/8/8/8/4P3/4K3 b - - 0 1',
        text: {
          es: 'Enfrenta al rey blanco, guarda la puerta. Tablas.',
          en: 'Face white king, hold doorway. Draw.',
        },
        goal: 'draw',
        hold: 12,
      },
      {
        kind: 'concept',
        fen: '8/8/4k3/8/4K3/4P3/8/8 w - - 1 2',
        text: {
          es: 'Oposición mantenida: quien debe mover se aparta, la puerta sigue cerrada.',
          en: 'Opposition held: mover must step aside, door stays shut.',
        },
        marks: marks('weak', 'e5'),
      },
    ],
  },
  {
    id: 'rule-of-the-square',
    category: 'endgames',
    title: { es: 'La regla del cuadrado', en: 'The rule of the square' },
    intro: {
      es: '¿Llega tu rey al peón a tiempo? Entra en su cuadrado y atrápalo.',
      en: 'Can your king reach the pawn in time? Enter its square to catch it.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '8/8/8/6k1/1P6/8/8/7K b - - 0 1',
        text: {
          es: 'Rey dentro del cuadrado del peón lo atrapa; fuera, el peón corona.',
          en: 'King inside pawn’s square catches it; outside, pawn queens.',
        },
        arrows: arrows('route', 'g5f5'),
      },
      {
        kind: 'practice',
        fen: '8/8/8/8/2P5/5k2/8/K7 b - - 0 1',
        text: {
          es: 'Entra en el cuadrado, persigue al peón en diagonal. Atrápalo.',
          en: 'Enter square, chase pawn diagonally. Catch it.',
        },
        goal: 'draw',
      },
      {
        kind: 'concept',
        fen: '8/8/8/8/k4K2/8/8/8 w - - 0 5',
        text: {
          es: 'Atrapado: el rey entró en el cuadrado y tomó el peón antes de coronar.',
          en: 'Caught: king entered square, took pawn before promotion.',
        },
        marks: marks('key', 'a4'),
      },
    ],
  },
  {
    id: 'lucena',
    category: 'endgames',
    title: { es: 'La posición de Lucena', en: 'The Lucena position' },
    intro: {
      es: 'Construye un puente con tu torre en la cuarta fila para bloquear jaques y coronar.',
      en: 'Build rook bridge on fourth rank to stop checks, then promote.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1',
        text: {
          es: 'Puente: aleja su rey con jaque, torre a cuarta, tu rey sale, torre bloquea.',
          en: 'Bridge: check his king away, rook to fourth, king exits, rook blocks checks.',
        },
        arrows: [...arrows('route', 'c1d1 d1d4'), ...arrows('plan', 'b8c7')],
      },
      {
        kind: 'practice',
        fen: '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1',
        text: {
          es: 'Aleja su rey con jaque, puente de torre, corona.',
          en: 'Check away, bridge rook, promote pawn.',
        },
        goal: 'promote',
      },
      {
        kind: 'concept',
        fen: '4Q3/1k6/8/4K3/4R3/8/8/3r4 b - - 0 2',
        text: {
          es: 'El puente bloqueó los jaques: el peón corona seguro tras la torre.',
          en: 'Bridge blocked checks: pawn queens safely behind rook.',
        },
        marks: marks('key', 'e8'),
      },
    ],
  },
  {
    id: 'philidor',
    category: 'endgames',
    title: { es: 'La defensa de Philidor', en: 'The Philidor defence' },
    intro: {
      es: 'Tu torre bloquea la sexta fila; cuando el peón avance, jaquea desde atrás.',
      en: 'Rook bars sixth rank, then switch to rook checks from behind.',
    },
    steps: [
      {
        kind: 'concept',
        fen: '4k3/R7/1r6/3KP3/8/8/8/8 w - - 1 2',
        before: ['b1', 'b6'],
        text: {
          es: 'Torre en sexta fila bloquea al rey; al avanzar el peón, jaques desde atrás.',
          en: 'Rook on sixth rank bars king; pawn advance switch to back checks.',
        },
        arrows: arrows('plan', 'b6h6'),
        marks: marks('key', 'd6 e6'),
      },
      {
        kind: 'practice',
        fen: '4k3/R7/8/3KP3/8/8/8/1r6 b - - 0 1',
        text: {
          es: 'Bloquea la sexta fila, luego jaquea desde atrás. Aguanta.',
          en: 'Bar sixth rank, then back-rank checks. Hold.',
        },
        goal: 'draw',
        hold: 12,
      },
      {
        kind: 'concept',
        fen: '4k3/R7/4P3/4K3/8/8/8/4r3 w - - 3 3',
        text: {
          es: 'Jaques desde atrás continúan: el rey blanco no tiene refugio.',
          en: 'Behind checks continue: white king has no shelter.',
        },
        marks: marks('key', 'e1'),
      },
    ],
  },
]
