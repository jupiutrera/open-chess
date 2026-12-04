import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowCounterClockwise, Flag, Handshake, Lightbulb, SlidersHorizontal, X } from '@phosphor-icons/react'
import { BoardLayout } from '../../board/BoardLayout'
import { EvalBar, EvalStrip } from '../../board/EvalBar'
import { PlayerBar, SideAvatar, sideBar } from '../../board/PlayerBar'
import { useBoardKeys } from '../../board/useBoardKeys'
import { GameAnnouncer } from '../../board/GameAnnouncer'
import { play } from '../../chess/sounds'
import type { EndReason, GameEnd, Side } from '../../chess/types'
import { useClock } from '../../chess/useClock'
import { isUciMove, parseUci } from '../../chess/util'
import { db, type GameRow } from '../../db/db'
import { saveGame } from '../../db/games'
import { localize } from '../../i18n/content'
import { BoardScreenSkeleton, ConfirmSheet, Sheet, toast } from '../../ui/kit'
import { NotFound } from '../../ui/NotFound'
import { useSettings, type AssistSettings } from '../../settings'
import { botAcceptsDraw, botName } from '../play/bots'
import { AssistToggles } from '../play/AssistToggles'
import { BotAvatar, type Mood } from '../play/BotAvatar'
import { ActionButton, ActionRow, BotCard, BotFailedAlert, BotTitle, EndActions, GameHeading, GameMoves, GameNav, GameSidePanel, ResignSidesSheet } from '../play/game/GamePanel'
import { botMood, userOutcome } from '../play/game/result'
import { useBotChat } from '../play/game/useBotChat'
import { useBotTurn } from '../play/game/useBotTurn'
import { useGameEnd } from '../play/game/useGameEnd'
import { useLiveGameAutosave } from '../play/game/useLiveGameAutosave'
import { gradeBadge } from '../play/game/gradeBadge'
import { GameOverDialog, endAnnouncement, endTitle } from '../play/GameOver'
import { clearLiveGame, loadLiveGame } from '../play/liveGame'
import { PLAYER, playerName } from '../play/playerName'
import { timeControl } from '../play/timeControl'
import { winPercent } from '../review/classify'
import { strengthFor, variantById, type Variant } from './catalog'
import { FairyEngine } from './fairyEngine'
import { capturedPieces, materialDiff, parsePosition, type Position, type VariantMove } from './fen'
import { variantGameUrl, variantReplayUrl } from './links'
import { pgnHeader } from './pgn'
import { rivalById } from './rival'
import { loadRules, type Rules } from './rules'
import { useVariantAssist } from './useVariantAssist'
import { useVariantGame } from './useVariantGame'
import { VariantBoard, iconLetter } from './VariantBoard'

/** The variant from the URL, once the rules library has loaded; with ?game=<id>, a saved game to step through. */
export default function VariantPlay() {
  const { t } = useTranslation()
  const { id } = useParams()
  const [params] = useSearchParams()
  const savedGame = params.get('game')
  const variant = variantById(id)
  const [rules, setRules] = useState<Rules | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    setFailed(false)
    loadRules().then(
      (r) => live && setRules(r),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [attempt])

  if (!variant) return <NotFound />
  if (failed)
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p className="text-fg-2">{t('variants.loadFailed')}</p>
        <button className="btn" onClick={() => setAttempt((n) => n + 1)}>
          {t('common.retry')}
        </button>
      </div>
    )
  if (!rules) return <BoardScreenSkeleton />
  if (savedGame) return <SavedGame key={savedGame} id={savedGame} rules={rules} />
  return <Game key={variant.id} variant={variant} rules={rules} />
}

const NO_MOVES: VariantMove[] = []
const NO_SQUARES: string[] = []
const VARIANT_NO_ASSIST: (keyof AssistSettings)[] = ['threats', 'engine']
const other = (s: Side): Side => (s === 'w' ? 'b' : 'w')

/** The pieces each side has taken and who is ahead, at the viewed position. */
function useMaterial(variant: Variant, position: Position | null) {
  const start = useMemo(() => parsePosition(variant.fen), [variant])
  return useMemo(() => {
    // where losing pieces is the aim there is nothing to show off
    if (!position || variant.noMaterial) return { byWhite: [] as string[], byBlack: [] as string[], diff: 0 }
    const c = capturedPieces(start, position, variant.fairy)
    return {
      byWhite: c.byWhite.map((l) => iconLetter(l, variant.fairy)),
      byBlack: c.byBlack.map((l) => iconLetter(l, variant.fairy)),
      // who has gained material since the start: the armies of some variants are uneven from move one
      diff: materialDiff(position, variant.fairy) - materialDiff(start, variant.fairy),
    }
  }, [position, start, variant])
}

/** SAN without the check, mate and annotation marks, castling written with letters. */
const bareSan = (s: string) => {
  const t = s.trim().replace(/[+#!?]+$/, '')
  return /^0-0(-0)?$/.test(t) ? t.replace(/0/g, 'O') : t
}

/** The legal move a typed text names: SAN as the game records it ("b3", "Nf3", "O-O"), or UCI ("b2b3"). */
function typedMove(text: string, legal: VariantMove[], g: { san(uci: string): string } | null): VariantMove | null {
  const raw = text.trim()
  if (!raw) return null
  const byUci = legal.find((x) => x.uci === raw.toLowerCase())
  if (byUci || !g) return byUci ?? null
  const typed = bareSan(raw)
  const sans = legal.map((x) => ({ move: x, san: bareSan(g.san(x.uci)) }))
  const exact = sans.find((x) => x.san === typed)
  if (exact) return exact.move
  // "nf3" for "Nf3": only when the letters name a single move ("b" is a file as well as a bishop)
  const loose = sans.filter((x) => x.san.toLowerCase() === typed.toLowerCase())
  return loose.length === 1 ? loose[0].move : null
}

/** Move numbers from the start position: its move number and whether Black moves first. */
function numberingOf(startFen: string) {
  const f = startFen.trim().split(/\s+/)
  return { startNumber: Number(f[f.length - 1]) || 1, blackFirst: f[1] === 'b' }
}

/** The variant's name and its rule, at the top of the panel; first on phones, right under the board. */
function VariantHeading({ variant, aside, children }: { variant: Variant; aside?: ReactNode; children?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <GameHeading title={t(`variants.v.${variant.id}.name`)} aside={aside}>
      {children}
      {/* the rule is what the game is about: it wraps instead of being cut off */}
      <p className="mt-0.5 text-sm text-fg-2 text-pretty">{t(`variants.v.${variant.id}.rule`)}</p>
    </GameHeading>
  )
}

function Game({ variant, rules }: { variant: Variant; rules: Rules }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const twoPlayers = params.get('vs') === 'human'
  const autoFlip = twoPlayers && params.get('flip') === '1'
  const lang = useSettings((s) => s.lang)
  const assist = useSettings((s) => s.assist)
  const [assistOpen, setAssistOpen] = useState(false)
  const bot = rivalById(params.get('bot'))
  const tc = timeControl(params.get('tc'))
  const rivalName = botName(bot, lang)

  // the saved game in progress, when coming from "Continue" or reloading: same variant, same seats
  const [resumed] = useState(() => {
    const g = params.get('resume') ? loadLiveGame('variant') : null
    return g && g.variantId === variant.id && !!g.twoPlayers === twoPlayers && (twoPlayers || g.botId === bot.id) ? g : null
  })
  const pickColor = (): Side => {
    // two players at one screen have no colour to draw: the board starts from White's side
    if (twoPlayers) return 'w'
    const c = params.get('color')
    return c === 'w' || c === 'b' ? c : Math.random() < 0.5 ? 'w' : 'b'
  }
  const [userColor, setUserColor] = useState<Side>(() => resumed?.userColor ?? pickColor())
  const botSide = other(userColor)
  const [flipped, setFlipped] = useState(false)
  const game = useVariantGame(rules, variant, resumed?.moves)
  const [confirm, setConfirm] = useState<'resign' | 'draw' | null>(null)
  const [offering, setOffering] = useState(false)
  const [hint, setHint] = useState<{ from: string; to: string } | null>(null)
  const botChat = useBotChat(bot, lang)
  const { chat, say } = botChat
  const engine = useRef<FairyEngine | null>(null)
  const fairy = () => (engine.current ??= new FairyEngine())
  // aborted games aren't saved, not even as a game in progress
  const aborted = useRef(false)
  const tcText = tc.base ? `${tc.base}+${tc.inc}` : '-'

  const { end, endRef, finish, savedId, dialog, setDialog, reset: resetEnd } = useGameEnd<GameEnd>({
    // two players at one screen: nobody to cheer for
    sound: (e) => {
      if (twoPlayers) return 'end'
      const outcome = userOutcome(e.result, userColor)
      return outcome === 'loss' ? 'lose' : outcome
    },
    onEnd: (e) => {
      clock.stop()
      engine.current?.cancel()
      // a question left open (resign?) is about a game that no longer goes on
      setConfirm(null)
      if (twoPlayers) return
      const outcome = userOutcome(e.result, userColor)
      say(outcome === 'draw' ? 'draw' : outcome === 'win' ? 'lose' : 'win')
    },
    save: (e) => {
      const g = game.current()
      if (!g) return Promise.reject(new Error('no game'))
      const variantRecord = { id: variant.id, name: variant.engine, startFen: g.startFen, moves: [...g.moves], sans: [...g.sans] }
      const common = { variant: variantRecord, result: e.result, timeControl: tcText, termination: e.reason }
      if (twoPlayers) return saveGame({ ...common, source: 'local', white: PLAYER.white, black: PLAYER.black })
      return saveGame({
        ...common,
        source: 'bot',
        white: userColor === 'w' ? PLAYER.you : rivalName,
        black: userColor === 'b' ? PLAYER.you : rivalName,
        whiteElo: userColor === 'w' ? undefined : bot.elo,
        blackElo: userColor === 'b' ? undefined : bot.elo,
        userColor,
        botId: bot.id,
      })
    },
    // until it's in the DB the game stays resumable
    liveKind: 'variant',
    dialogDelay: twoPlayers ? 400 : 450,
  })

  // without a draw by insufficient material in every variant's rules, running out of time loses
  const clock = useClock(tc.base, tc.inc, (side) => void finish({ result: side === 'w' ? '0-1' : '1-0', reason: 'timeout' }))

  // a resumed game gets its clock back once its moves are on the board
  const restored = useRef(false)
  useEffect(() => {
    if (!game.ready || restored.current) return
    restored.current = true
    if (resumed?.clock) clock.restore(resumed.clock, game.turn)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.ready])

  useEffect(() => {
    play('start')
    const greet = twoPlayers ? undefined : setTimeout(() => say('greet'), 500)
    return () => clearTimeout(greet)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => () => engine.current?.destroy(), [])

  // the bot reacts to captures and checks, without talking on every move
  const moveCount = game.moves.length
  const seen = useRef(moveCount)
  // the moves of a resumed game coming back are not moves to comment on; only once, a rematch clears it
  const resuming = useRef(!!resumed && moveCount === 0)
  useEffect(() => {
    const before = seen.current
    seen.current = moveCount
    if (resuming.current && before === 0 && moveCount > 0) {
      resuming.current = false
      return
    }
    // a takeback or a rematch is not a move to comment on either
    if (twoPlayers || moveCount !== before + 1 || endRef.current) return
    const i = moveCount - 1
    const uci = game.moves[i]
    const taken = isUciMove(uci) ? parsePosition(game.fens[i]).pieces.get(parseUci(uci).to) : undefined
    botChat.react({ san: game.sans[i], byBot: game.colorAt(i) === botSide, captured: taken?.letter }, moveCount)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moveCount])

  // before both sides have moved, the game can be dropped without a result
  const canAbort = moveCount < 2

  // autosave after every move, and when the page is hidden or left (clock times)
  const autosave = useLiveGameAutosave('variant', {
    position: game.liveFen,
    skip: () => !!endRef.current || aborted.current,
    snapshot: () => {
      const g = game.current()
      if (!g?.moves.length) return null
      return {
        kind: 'variant',
        variantId: variant.id,
        twoPlayers: twoPlayers || undefined,
        botId: twoPlayers ? undefined : bot.id,
        userColor: twoPlayers ? undefined : userColor,
        autoFlip: autoFlip || undefined,
        tc: tc.id,
        sans: [...g.sans],
        moves: [...g.moves],
        clock: clock.enabled ? { w: clock.left('w'), b: clock.left('b') } : undefined,
      }
    },
    onLeave: () => {
      if (!endRef.current && !aborted.current && game.current()?.moves.length) toast(t('variants.saved'))
    },
  })
  // once there is a saved game, mark the URL so a reload picks it up instead of starting over it
  const hasMoves = moveCount > 0
  useEffect(() => {
    if (!hasMoves || endRef.current || (params.get('resume') && (twoPlayers || params.get('color') === userColor))) return
    setParams(
      (p) => {
        p.set('resume', '1')
        if (!twoPlayers) p.set('color', userColor)
        return p
      },
      { replace: true },
    )
  }, [hasMoves, userColor, params, setParams, endRef, twoPlayers])

  // the variant's rules say when it is over
  useEffect(() => {
    if (game.over) void finish(game.over)
  }, [game.over, finish])

  // the bot to move
  const botTurn = useBotTurn({
    position: game.liveFen,
    side: botSide,
    toMove: () => !twoPlayers && game.ready && !endRef.current && !game.over && game.turn === botSide,
    isOver: () => !!endRef.current,
    tempo: bot.tempo,
    clockLeft: () => (clock.enabled ? clock.left(botSide) : undefined),
    think: async () => {
      const g = game.current()
      if (!g) return null
      const strength = strengthFor(bot.elo)
      // the weakest bots are below what the engine's limiter reaches: now and then they play any move
      if (strength.random && Math.random() < strength.random) {
        const legal = g.legalMoves()
        if (legal.length) return legal[Math.floor(Math.random() * legal.length)].uci
      }
      // on a clock the engine never spends more than a fortieth of what is left
      const left = clock.enabled ? clock.left(botSide) : undefined
      const movetime = left !== undefined ? Math.max(100, Math.min(strength.movetime, left / 40)) : strength.movetime
      return fairy().bestMove(variant, g.startFen, [...g.moves], { ...strength, movetime })
    },
    onMove: (uci) => {
      if (game.push(uci)) clock.press(botSide)
    },
  })
  const { thinking } = botTurn

  const flip = () => setFlipped((f) => !f)
  useBoardKeys({ ply: game.ply, total: moveCount, goto: game.goto, flip })

  const userTurn = !end && game.atLive && (twoPlayers || game.turn === userColor)
  const userMoves = userTurn ? game.legal : NO_MOVES

  // the helps, against the bot only: two players at one screen have nobody to be helped against
  const help = useVariantAssist({
    assist,
    on: !twoPlayers,
    variant,
    rules,
    startFen: game.startFen,
    moves: game.moves,
    fens: game.fens,
    sans: game.sans,
    ply: game.ply,
    over: game.over,
    rate: userColor,
    paused: thinking,
  })
  // the clock re-renders this screen every 100ms: the board's props stay the same objects between moves
  const suggested = assist.suggest && userTurn && !twoPlayers ? help.lines[0]?.pv[0] : undefined
  const suggestion = useMemo(() => (suggested && isUciMove(suggested) ? parseUci(suggested) : null), [suggested])
  const shownGrade = gradeBadge(
    game.ply,
    (p) => {
      const uci = game.moves[p - 1]
      const q = assist.feedback ? help.quality(p) : undefined
      return uci && q && isUciMove(uci) ? { square: parseUci(uci).to, quality: q } : null
    },
    (p) => {
      const uci = game.moves[p - 1]
      return isUciMove(uci) && game.position?.pieces.get(parseUci(uci).to)?.color === game.colorAt(p - 1)
    },
  )
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const badge = useMemo(() => shownGrade, [shownGrade?.square, shownGrade?.quality])
  const qualityList = game.moves.map((_, i) => help.quality(i + 1))
  const qualityKey = qualityList.join()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const qualities = useMemo(() => qualityList, [game.moves, qualityKey])
  // the bot notices a blunder, as in standard chess
  const lastFeedback = help.quality(moveCount)
  useEffect(() => {
    if (lastFeedback === 'blunder' && !endRef.current) botChat.remark('blunder', 0.7, moveCount)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastFeedback])
  const onUserMove = (m: VariantMove) => {
    if (endRef.current || !game.atLive || game.over) return
    const mover = game.turn
    if (!game.push(m.uci)) return
    setHint(null)
    clock.press(mover)
  }

  const showHint = async () => {
    if (twoPlayers || game.turn !== userColor || endRef.current) return
    const g = game.current()
    if (!g) return
    const fen = g.fen
    // full strength: the hint is the engine's own best move
    const r = await fairy()
      .search(variant, g.startFen, [...g.moves], { movetime: 1000, random: 0 })
      .catch(() => null)
    // read the live game, not this render's state: the position may have moved on meanwhile
    if (!r?.move || !isUciMove(r.move) || endRef.current || game.current()?.fen !== fen) return
    const { from, to } = parseUci(r.move)
    setHint({ from, to })
  }

  // back to the user's own last move: both plies when the bot has already answered
  const undoPlies = twoPlayers ? 1 : game.turn === userColor ? 2 : 1
  const takeback = () => {
    if (endRef.current || moveCount < undoPlies) return
    // the bot's search is stopped here; its turn is cancelled by the position change
    engine.current?.cancel()
    for (let i = moveCount - undoPlies; i < moveCount; i++) clock.unpress(game.colorAt(i))
    game.undo(undoPlies)
    clock.setTurn(game.colorAt(moveCount - undoPlies))
    setHint(null)
    botTurn.dismiss()
  }

  const offerDraw = async () => {
    if (endRef.current || canAbort) return
    if (twoPlayers) return setConfirm('draw')
    if (thinking || offering) return
    const g = game.current()
    if (!g) return
    const fen = g.fen
    setOffering(true)
    let r: Awaited<ReturnType<FairyEngine['search']>> = null
    try {
      r = await fairy().search(variant, g.startFen, [...g.moves], { movetime: 800, random: 0 }, g.turn)
    } catch {
      r = null
    } finally {
      setOffering(false)
    }
    // the position moved on (a move or takeback) or the game ended: the offer lapses unanswered
    const now = game.current()
    if (!r?.score || endRef.current || !now || now.fen !== fen) return
    if (now.moves.length >= 20 && botAcceptsDraw(winPercent(r.score), botSide)) {
      toast(t('play.drawAccepted'))
      void finish({ result: '1/2-1/2', reason: 'agreement' })
    } else toast(t('play.drawDeclined', { name: rivalName }))
  }

  // with two players either side may give up; against the bot, the user
  const resign = (loser: Side) => {
    setConfirm(null)
    if (!endRef.current) void finish({ result: loser === 'w' ? '0-1' : '1-0', reason: 'resign' })
  }
  const decide = () => {
    const kind = confirm
    setConfirm(null)
    if (endRef.current) return
    if (kind === 'resign') resign(userColor)
    else if (kind === 'draw') void finish({ result: '1/2-1/2', reason: 'agreement' })
  }

  const setup = `/variants/${variant.id}`
  const abort = () => {
    aborted.current = true
    clock.stop()
    engine.current?.cancel()
    clearLiveGame('variant')
    toast(t('play.aborted'))
    nav(setup)
  }

  const restart = () => {
    // against the bot the colours swap; two players at one screen keep their seats
    const c = twoPlayers ? userColor : other(userColor)
    engine.current?.cancel()
    resuming.current = false
    resetEnd()
    autosave.forget()
    botTurn.reset()
    botChat.reset()
    setHint(null)
    clearLiveGame('variant')
    if (!twoPlayers) setTimeout(() => say('greet'), 500)
    game.reset()
    clock.reset()
    setUserColor(c)
    setFlipped(false)
    // the URL must name the new colour, or a reload before the first move would restart with the old one
    setParams(
      (p) => {
        if (!twoPlayers) p.set('color', c)
        p.delete('resume')
        return p
      },
      { replace: true },
    )
    play('start')
  }

  const material = useMaterial(variant, game.position)
  const numbering = useMemo(() => numberingOf(game.startFen), [game.startFen])
  const { sans, colorAt } = game
  const spoken = useMemo(() => sans.map((san, i) => ({ san, color: colorAt(i) })), [sans, colorAt])

  if (!game.ready || !game.position) return <BoardScreenSkeleton />
  const position = game.position

  const botEdge = userColor === 'w' ? -material.diff : material.diff
  // the bot's face follows the game, as in standard chess
  const mood: Mood = twoPlayers ? 'neutral' : botMood(end, userColor, botEdge)
  const sideName = (c: Side) => t(c === 'w' ? 'common.white' : 'common.black')
  const bar = (c: Side) => {
    const isBot = !twoPlayers && c !== userColor
    // three-check: each bar counts the checks its side has given
    const tags = [isBot ? bot.elo : null, position.checksLeft ? t('variants.checksGiven', { n: 3 - position.checksLeft[other(c)] }) : null].filter((x) => x !== null)
    return (
      <PlayerBar
        name={twoPlayers ? sideName(c) : isBot ? rivalName : t('common.you')}
        rating={tags.length ? tags.join(' · ') : undefined}
        {...sideBar(c, material, clock)}
        thinking={isBot && thinking ? t('play.thinking') : undefined}
        // two players at one screen: nothing else says whose turn it is when there is no clock
        turn={twoPlayers && !end && game.atLive && game.turn === c ? t('play.toMove') : undefined}
        avatar={isBot ? <BotAvatar bot={bot} mood={mood} size={40} /> : twoPlayers ? <SideAvatar side={c} /> : undefined}
        bubble={isBot ? (chat ?? undefined) : undefined}
      />
    )
  }
  // two players may have the board turn to the side to move
  const base: Side = twoPlayers ? (autoFlip ? game.turn : 'w') : userColor
  const orientation = flipped ? other(base) : base
  const typing = !end
    ? {
        parse: (text: string) => {
          const m = typedMove(text, userMoves, game.current())
          return m ? { from: m.from, to: m.to, promotion: m.promotion } : null
        },
        disabled: !userMoves.length,
        onMove: (from: string, to: string, promotion?: string) => {
          const m = userMoves.find((x) => x.from === from && x.to === to && (x.promotion ?? undefined) === promotion)
          if (m) onUserMove(m)
        },
      }
    : undefined
  const toReplay = (id: string) => nav(variantReplayUrl({ id, variant: variant.id }))
  const showEval = assist.eval && !twoPlayers

  return (
    <>
      <GameAnnouncer moves={spoken} result={end ? endAnnouncement(end, twoPlayers ? undefined : userColor, t) : null} />
      <BoardLayout
        above={showEval ? <EvalStrip score={help.score} orientation={orientation} /> : undefined}
        top={bar(other(orientation))}
        bottom={bar(orientation)}
        evalBar={showEval ? <EvalBar score={help.score} orientation={orientation} /> : undefined}
        board={
          <VariantBoard
            position={position}
            fairy={variant.fairy}
            orientation={orientation}
            moves={userMoves}
            lastMove={game.lastMove}
            slide={game.slide}
            checked={game.atLive ? game.checked : NO_SQUARES}
            marks={variant.marks}
            onMove={onUserMove}
            outcome={end && game.atLive ? end : null}
            premoves={!twoPlayers && !end && game.atLive ? userColor : undefined}
            hint={game.atLive ? (hint ?? suggestion) : null}
            badge={badge}
          />
        }
        side={
          <GameSidePanel
            heading={<VariantHeading variant={variant} aside={tc.base > 0 && <span className="tabular shrink-0 text-sm text-fg-3">{tc.label}</span>} />}
            card={
              !twoPlayers && (
                <BotCard
                  bot={bot}
                  mood={mood}
                  aside={
                    <button className="btn btn-ghost btn-icon -mr-1 shrink-0" onClick={() => setAssistOpen(true)} aria-label={t('play.assist')} title={t('play.assist')}>
                      <SlidersHorizontal size={20} weight="bold" />
                    </button>
                  }
                >
                  <BotTitle name={rivalName} elo={bot.elo} />
                  {/* the bot's lines are in its bubble over the board; here its story */}
                  <p className="truncate text-sm text-fg-2">{localize(bot.bio, lang, `bots.${bot.id}.bio`)}</p>
                </BotCard>
              )
            }
            moves={<GameMoves sans={game.sans} ply={game.ply} onSelect={game.goto} qualities={assist.feedback && !twoPlayers ? qualities : undefined} {...numbering} ordered />}
            nav={<GameNav ply={game.ply} goto={game.goto} flip={flip} ordered typing={typing} />}
            alert={botTurn.failed && !end && <BotFailedAlert onRetry={botTurn.retry} />}
            actions={
              <ActionRow cols={twoPlayers ? 3 : 4} ordered note={!end && canAbort ? t('play.abortNote') : undefined}>
                {end ? (
                  <EndActions savedId={savedId} onReview={toReplay} onRematch={restart} onNew={() => nav(setup)} />
                ) : (
                  <>
                    {!twoPlayers && (
                      <ActionButton
                        icon={<Lightbulb size={22} weight="bold" />}
                        label={t('play.hint')}
                        onClick={showHint}
                        disabled={game.turn !== userColor || !game.atLive}
                        reason={t('play.reasonHint')}
                      />
                    )}
                    <ActionButton
                      icon={<ArrowCounterClockwise size={22} weight="bold" />}
                      label={t('play.undo')}
                      onClick={takeback}
                      disabled={moveCount < undoPlies}
                      reason={t('play.reasonUndo')}
                    />
                    <ActionButton
                      icon={<Handshake size={22} weight="bold" />}
                      label={t('play.draw')}
                      onClick={offerDraw}
                      disabled={thinking || offering || canAbort}
                      reason={canAbort ? t('play.reasonDraw') : t('play.reasonWait', { name: rivalName })}
                    />
                    {canAbort ? (
                      <ActionButton icon={<X size={22} weight="bold" />} label={t('play.abort')} onClick={abort} />
                    ) : (
                      <ActionButton icon={<Flag size={22} weight="bold" />} label={t('play.resign')} onClick={() => setConfirm('resign')} />
                    )}
                  </>
                )}
              </ActionRow>
            }
          />
        }
      />
      {end && (
        <GameOverDialog
          end={end}
          userColor={twoPlayers ? undefined : userColor}
          open={dialog}
          onClose={() => setDialog(false)}
          // the review of a variant game is its replay: the moves on its own board (Stockfish can't evaluate it)
          onReview={() => savedId && toReplay(savedId)}
          reviewReady={!!savedId}
          onRematch={restart}
          onNew={() => nav(setup)}
        />
      )}
      {!twoPlayers && (
        <Sheet open={assistOpen} onClose={() => setAssistOpen(false)} title={t('play.assist')}>
          {/* Fairy-Stockfish gives no threats or lines here: only the helps it can give */}
          <AssistToggles hide={VARIANT_NO_ASSIST} />
        </Sheet>
      )}
      {twoPlayers && <ResignSidesSheet open={confirm === 'resign'} onResign={resign} onCancel={() => setConfirm(null)} />}
      <ConfirmSheet
        open={confirm === 'draw' || (!twoPlayers && confirm === 'resign')}
        title={confirm === 'draw' ? t('play.draw') : t('play.resign')}
        body={confirm === 'draw' ? t('play.confirmDraw') : t('play.confirmResign')}
        confirmLabel={confirm === 'draw' ? t('play.acceptDraw') : t('play.resign')}
        danger={confirm !== 'draw'}
        onConfirm={decide}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}

const END_REASONS: EndReason[] = ['checkmate', 'stalemate', 'insufficient', 'repetition', 'fifty', 'resign', 'timeout', 'agreement', 'timeoutVsInsufficient', 'goal']

/** The clock a saved game was played on ("300+2" in seconds), as a time control id ("5+2"). */
function tcOf(stored: string | undefined): string {
  const m = /^(\d+)\+(\d+)$/.exec(stored ?? '')
  return m && Number(m[1]) >= 60 ? timeControl(`${Math.round(Number(m[1]) / 60)}+${m[2]}`).id : 'none'
}

/** A finished variant game from the history, loaded by id. */
function SavedGame({ id, rules }: { id: string; rules: Rules }) {
  const { t } = useTranslation()
  const row = useLiveQuery(async () => (await db.games.get(id)) ?? null, [id])
  if (row === undefined) return <BoardScreenSkeleton />
  const variant = row && !row.deleted && row.moves ? variantById(row.variant) : undefined
  if (!row || !variant)
    return (
      <NotFound
        title={t('review.notFound')}
        action={
          <Link to="/games" className="btn btn-primary">
            {t('nav.games')}
          </Link>
        }
      />
    )
  return <Replay row={row} variant={variant} rules={rules} />
}

/** The saved game move by move on the variant's board: nothing to play, only to step through, then play again. */
function Replay({ row, variant, rules }: { row: GameRow; variant: Variant; rules: Rules }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [moves] = useState(() => row.moves ?? [])
  const game = useVariantGame(rules, variant, moves)
  const [orientation, setOrientation] = useState<Side>(row.userColor ?? 'w')
  const flip = () => setOrientation(other)
  useBoardKeys({ ply: game.ply, total: game.moves.length, goto: game.goto, flip })
  const material = useMaterial(variant, game.position)
  const numbering = useMemo(() => numberingOf(game.startFen), [game.startFen])
  const lang = useSettings((s) => s.lang)
  // the name of the unfinished variant game a rematch would replace, while that is being asked
  const [replacing, setReplacing] = useState<string | null>(null)

  if (!game.ready || !game.position) return <BoardScreenSkeleton />
  const termination = pgnHeader(row.pgn, 'Termination')
  const reason = END_REASONS.find((r) => r === termination)
  const end: GameEnd | null = row.result === '*' ? null : { result: row.result, reason: reason ?? 'goal' }
  const bot = row.botId ? rivalById(row.botId) : null
  const bar = (c: Side) => {
    const isBot = !!bot && c !== row.userColor
    const name = playerName(c === 'w' ? row.white : row.black, row.source, t)
    const elo = c === 'w' ? row.whiteElo : row.blackElo
    return (
      <PlayerBar
        name={isBot && bot ? botName(bot, lang) : name}
        rating={elo}
        {...sideBar(c, material)}
        avatar={isBot && bot ? <BotAvatar bot={bot} size={40} /> : row.source === 'local' ? <SideAvatar side={c} /> : undefined}
      />
    )
  }
  const tc = tcOf(row.timeControl)
  const startRematch = () => {
    setReplacing(null)
    clearLiveGame('variant')
    nav(
      row.source === 'local' || !row.botId
        ? variantGameUrl(variant.id, { tc, twoPlayers: true })
        : // against the bot the colours swap, as after a game
          variantGameUrl(variant.id, { bot: row.botId, color: row.userColor ? other(row.userColor) : 'r', tc }),
    )
  }
  // the new game would take the only slot of an unfinished one: ask first, as the setup screen does
  const rematch = () => {
    const live = loadLiveGame('variant')
    if (live) setReplacing(t(`variants.v.${live.variantId}.name`))
    else startRematch()
  }

  return (
    <>
      <BoardLayout
        top={bar(other(orientation))}
        bottom={bar(orientation)}
        board={
          <VariantBoard
            position={game.position}
            fairy={variant.fairy}
            orientation={orientation}
            lastMove={game.lastMove}
            slide={game.slide}
            checked={game.atLive ? game.checked : NO_SQUARES}
            marks={variant.marks}
            outcome={end && game.atLive ? end : null}
          />
        }
        side={
          <GameSidePanel
            heading={
              <VariantHeading variant={variant}>
                {end && (
                  <p className="text-ui font-bold" role="status">
                    {endTitle(end, row.userColor, t)} {reason && <span className="font-normal text-fg-2">{t(`play.by.${reason}`)}</span>}
                  </p>
                )}
              </VariantHeading>
            }
            moves={<GameMoves sans={game.sans} ply={game.ply} onSelect={game.goto} {...numbering} ordered />}
            nav={<GameNav ply={game.ply} goto={game.goto} flip={flip} ordered />}
            actions={
              <ActionRow cols={2} ordered>
                <button className="btn btn-primary" onClick={rematch}>
                  {t('play.rematch')}
                </button>
                <button className="btn" onClick={() => nav(`/variants/${variant.id}`)}>
                  {t('play.newGame')}
                </button>
              </ActionRow>
            }
          />
        }
      />
      <ConfirmSheet
        open={replacing !== null}
        title={t('play.newGame')}
        body={t('variants.replaceSaved', { variant: replacing ?? '' })}
        confirmLabel={t('play.discard')}
        onConfirm={startRematch}
        onCancel={() => setReplacing(null)}
      />
    </>
  )
}
