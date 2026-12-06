import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { xpAdd, levelOf } from '../xp'

/** finishing a game pays by result — always something, never nothing */
const XP_WIN = 30
const XP_DRAW = 15
const XP_LOSS = 10
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { Chess, type Square } from 'chess.js'
import { Lightbulb, ArrowCounterClockwise, Flag, Handshake, SlidersHorizontal, X } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { useBoardKeys } from '../../board/useBoardKeys'
import { BoardLayout } from '../../board/BoardLayout'
import { PlayerBar, sideBar } from '../../board/PlayerBar'
import { BotAvatar } from './BotAvatar'
import { EvalBar, EvalStrip, ScoreChip } from '../../board/EvalBar'
import { uciArrow } from '../../board/shapes'
import { roleOf } from '../../chess/pieces'
import type { Side } from '../../chess/types'
import { useGame } from '../../chess/useGame'
import { useClock } from '../../chess/useClock'
import { START_FEN, capturedPieces, gameResultText, moveNumbering, parseUci, timeoutResult, uciLineToSan } from '../../chess/util'
import { play } from '../../chess/sounds'
import { sharedEngine, type SearchResult } from '../../engine/engine'
import { botAcceptsDraw, botById, botMove, botName, resolveBot, type Bot } from './bots'
import { cloneBot, cloneMove } from '../clone/clone'
import { db, type CloneRow } from '../../db/db'
import { CHALLENGES, challengeClock, challengeMove, useChallenge, validPlies, type EloChange } from './challenges'
import { timeControl } from './timeControl'
import { GameOverDialog, endAnnouncement, type GameEnd } from './GameOver'
import { GameAnnouncer } from '../../board/GameAnnouncer'
import { saveGame } from '../../db/games'
import { clearLiveGame, loadLiveGame } from './liveGame'
import { winPercent } from '../review/classify'
import { BoardScreenSkeleton, ConfirmSheet, Sheet, toast } from '../../ui/kit'
import { useSettings } from '../../settings'
import { sparringCandidates, pickSparring } from '../openings/sparring'
import { bookMoves } from '../openings/bookCache'
import { epd } from '../../chess/util'
import { useAssist } from './useAssist'
import { AssistToggles } from './AssistToggles'
import type { DrawShape } from '@lichess-org/chessground/draw'
import { localize } from '../../i18n/content'
import { PLAYER } from './playerName'
import { customStartFen } from './startPosition'
import { rivalBot, rivalProfile } from '../league/league'
import { useLeagueGame, useRatedGameInPlay } from '../league/useLeagueGame'
import { ActionButton, ActionRow, BotCard, BotFailedAlert, BotTitle, EndActions, GameMoves, GameNav, GameSidePanel } from './game/GamePanel'
import { playHubUrl } from './game/exits'
import { cloneWithHistory } from './game/cloneWithHistory'
import { botMood, userOutcome } from './game/result'
import { useBotChat } from './game/useBotChat'
import { useBotTurn } from './game/useBotTurn'
import { useGameEnd } from './game/useGameEnd'
import { useLiveGameAutosave } from './game/useLiveGameAutosave'
import { gradeBadge } from './game/gradeBadge'
import { LiveCoach, coachEntryFor } from './LiveCoach'

/** The bot from the URL: a built-in one, or a clone read from the database. */
export default function PlayBot() {
  const { t } = useTranslation()
  const { botId = 'ivan' } = useParams()
  const ref = useMemo(() => resolveBot(botId), [botId])
  const cloneId = ref?.kind === 'clone' ? ref.cloneId : null
  const live = useLiveQuery(async () => (cloneId ? ((await db.clones.get(cloneId)) ?? null) : null), [cloneId])
  // a clone deleted (or rebuilt) mid-game keeps playing as it was loaded
  const kept = useRef<CloneRow | null>(null)
  if (live) kept.current = live
  const clone = live ?? (live === null ? kept.current : undefined)
  const rival = ref?.kind === 'rival' ? ref.rival : null
  const bio = clone ? t('clone.bio', { name: clone.name, count: clone.games }) : rival ? t(`league.bio.${rivalProfile(rival.seed).style}`) : ''
  // one Bot per clone row, so the game's effects do not restart on every render
  const bot = useMemo(
    () => (clone ? cloneBot(clone, bio) : rival ? rivalBot(rival, bio) : ref?.kind === 'builtin' ? ref.bot : botById('ivan')!),
    [clone, rival, bio, ref],
  )
  if (cloneId && clone === undefined) return <BoardScreenSkeleton />
  if (cloneId && !clone)
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p className="text-fg-2">{t('clone.missing')}</p>
        <Link to="/clones" className="btn">
          {t('clone.manage')}
        </Link>
      </div>
    )
  // a new bot is a new game: nothing carries over from the previous one
  return <PlayBotGame key={bot.id} bot={bot} />
}

function PlayBotGame({ bot }: { bot: Bot }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const tcParam = params.get('tc')
  // league rivals play rated games: no help, on a league clock
  const league = useLeagueGame(bot, tcParam)
  const { rated, assist } = league
  const coachVerbosity = useSettings((st) => st.coach)
  const sparringOn = useSettings((st) => st.sparring)
  const lang = useSettings((s) => s.lang)
  const name = botName(bot, lang)
  // a challenge may fix the start position and the user's side
  const rules = bot.challenge ? CHALLENGES[bot.challenge] : undefined
  const tc = timeControl(league.clock ?? challengeClock(bot.challenge, tcParam))

  // a saved game in progress against this bot, when coming from "Continue" or reloading
  const [resumed] = useState(() => {
    const g = params.get('resume') ? loadLiveGame('bot') : null
    return g && g.botId === bot.id ? g : null
  })
  // a game from a given position ("play this position" from analysis); kept for rematches
  // rated games always start from the usual position
  const [startFen] = useState(() => customStartFen(rules?.startFen ?? (resumed ? resumed.fen : rated ? null : params.get('fen'))) ?? START_FEN)
  const pickColor = useCallback(() => {
    if (rules?.userColor) return rules.userColor
    const c = params.get('color')
    if (c === 'w' || c === 'b') return c
    // from a given position the user takes the side to move, as on the analysis board,
    // unless they chose random
    if (c !== 'r' && startFen !== START_FEN) return new Chess(startFen).turn()
    return Math.random() < 0.5 ? 'w' : 'b'
  }, [params, startFen, rules])
  const [userColor, setUserColor] = useState<'w' | 'b'>(() => resumed?.userColor ?? pickColor())
  const [orientation, setOrientation] = useState<Side>(userColor)
  const game = useGame(startFen)
  const [offering, setOffering] = useState(false)
  const [hint, setHint] = useState<DrawShape[]>([])
  const [confirmResign, setConfirmResign] = useState(false)
  const [assistOpen, setAssistOpen] = useState(false)
  const botChat = useBotChat(bot, lang)
  const { chat, say } = botChat
  // aborted games aren't saved, not even as a game in progress
  const aborted = useRef(false)

  // challenge bots: their Elo (and the like) after every ply
  const challenge = useChallenge(bot, validPlies(resumed?.challenge))
  const announce = (c: EloChange) => {
    // the per-move drift shows on the rating alone
    if (c.reason === 'move') return
    const delta = `${c.to > c.from ? '+' : '−'}${Math.abs(c.to - c.from)}`
    // the app's language, not the device's: Turkish lowercases Ä° and I its own way
    const piece = c.piece && t(`common.piece.${roleOf(c.piece)}`).toLocaleLowerCase(lang)
    toast(c.reason === 'capture' ? t('play.challengeCapture', { elo: c.to }) : t(`play.challenge_${c.reason}`, { delta, piece }))
  }

  const { end, endRef, finish, savedId, dialog, setDialog, reset: resetEnd } = useGameEnd<GameEnd>({
    sound: (e) => {
      const outcome = userOutcome(e.result, userColor)
      return outcome === 'loss' ? 'lose' : outcome
    },
    onEnd: (e) => {
      const outcome = userOutcome(e.result, userColor)
      say(outcome === 'draw' ? 'draw' : outcome === 'win' ? 'lose' : 'win')
      clock.stop()
      // a rated result goes in first, before anything can interrupt it; the saved game's id follows
      league.onFinished(e.result, userColor)
      // games are the third pillar: finishing one always pays — resignation before move five
      // is the one exception, or farming a loss would be faster than playing chess
      const plies = game.chess.history().length
      const gained = outcome === 'win' ? XP_WIN : outcome === 'draw' ? XP_DRAW : XP_LOSS
      if (plies >= 10) {
        void xpAdd(gained).then((total) => {
          toast(
            levelOf(total) > levelOf(total - gained)
              ? `${t('play.xpGain', { xp: gained })} — ${t('common.levelUp', { level: levelOf(total) })}`
              : t('play.xpGain', { xp: gained }),
            'success',
          )
        })
      }
    },
    save: (e) => {
      // a challenge bot is saved at the Elo it ended on
      const botElo = challenge.plies.current.at(-1)?.elo ?? bot.elo
      return saveGame({
        source: 'bot',
        chess: cloneWithHistory(game.chess),
        white: userColor === 'w' ? PLAYER.you : name,
        black: userColor === 'b' ? PLAYER.you : name,
        whiteElo: userColor === 'w' ? undefined : botElo,
        blackElo: userColor === 'b' ? undefined : botElo,
        result: e.result,
        userColor,
        botId: bot.id,
        timeControl: tc.base ? `${tc.base}+${tc.inc}` : '-',
        termination: e.reason,
      })
    },
    // until it's in the DB the game stays resumable
    liveKind: 'bot',
    onSaved: league.onSaved,
    dialogDelay: 450,
  })

  const clock = useClock(tc.base, tc.inc, (side) => void finish(timeoutResult(game.chess, side)))

  // put a resumed game back on the board, clock included
  useEffect(() => {
    if (!resumed) return
    game.replay(resumed.sans, startFen)
    if (resumed.clock) clock.restore(resumed.clock, game.chess.turn())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // engine lifecycle
  useEffect(() => {
    void sharedEngine().newGame()
    play('start')
    const greet = setTimeout(() => say('greet'), 500)
    return () => {
      clearTimeout(greet)
      sharedEngine().stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // the bot reacts to captures and checks, without talking on every move
  const moveCount = game.moves.length
  useEffect(() => {
    const m = game.moves[moveCount - 1]
    if (!m || endRef.current) return
    botChat.react({ san: m.san, byBot: m.color !== userColor, captured: m.captured }, moveCount)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moveCount])

  const { turn, liveFen } = game
  // before both sides have moved, the game can be dropped without a result
  const canAbort = game.moves.length < 2

  // autosave after every move, and when the page is hidden or left (clock times)
  const autosave = useLiveGameAutosave('bot', {
    position: liveFen,
    skip: () => !!endRef.current || aborted.current,
    snapshot: () => {
      const sans = game.chess.history()
      if (!sans.length) return null
      return {
        kind: 'bot',
        botId: bot.id,
        userColor,
        tc: tc.id,
        fen: startFen !== START_FEN ? startFen : undefined,
        sans,
        clock: clock.enabled ? { w: clock.left('w'), b: clock.left('b') } : undefined,
        challenge: challenge.kind ? challenge.plies.current : undefined,
      }
    },
    // read at unmount: the live game object is replaced on resume and rematch
    onLeave: () => {
      if (!endRef.current && !aborted.current && game.chess.history().length) toast(t('play.saved'))
    },
  })
  // once there is a saved game, mark the URL so a reload picks it up instead of starting over it
  const hasMoves = game.moves.length > 0
  useEffect(() => {
    if (!hasMoves || endRef.current || (params.get('resume') && params.get('color') === userColor)) return
    setParams(
      (p) => {
        p.set('resume', '1')
        p.set('color', userColor)
        return p
      },
      { replace: true },
    )
  }, [hasMoves, userColor, params, setParams, endRef])

  // check end of game after every move
  useEffect(() => {
    if (game.over) void finish(game.over)
  }, [game.over, finish])

  // bot to move
  const botTurn = useBotTurn({
    position: liveFen,
    side: userColor === 'w' ? 'b' : 'w',
    toMove: () => !endRef.current && turn !== userColor && !game.chess.isGameOver(),
    isOver: () => !!endRef.current,
    tempo: bot.tempo,
    clockLeft: () => (clock.enabled ? clock.left(turn) : undefined),
    think: async (alive) => {
      const botClock = clock.enabled ? { left: clock.left(turn), inc: tc.inc * 1000, base: tc.base * 1000 } : undefined
      const history = { startFen: game.startFen, moves: game.moves }
      if (bot.clone) return cloneMove(bot.clone, sharedEngine(), liveFen, history, botClock)
      if (!challenge.kind) {
        // opening sparring: while any move leads into trained positions, play one — the user
        // faces their drilled lines in a real game. Frequency-weighted, like the drill's opponent.
        if (sparringOn) {
          // queried inside the think, not reactive state: the first bot move comes too fast
          // for a live query to have resolved, and a few hundred rows cost microseconds here
          const rows = await db.repertoire.where('color').equals(userColor).filter((r) => !r.deleted && !r.inactive).toArray()
          const cands = rows.length ? sparringCandidates(liveFen, new Set(rows.map((r) => r.epd))) : []
          const steer = rows.length ? pickSparring(cands, bookMoves(epd(liveFen))) : null
          if (steer) return steer
        }
        return botMove(bot, sharedEngine(), liveFen, history, botClock)
      }
      // count the user's move first (rating it when the rules need it), then play by the new state
      const state = await challenge.catchUp(sharedEngine(), history, userColor, announce, alive, botClock)
      return state && challengeMove(challenge.kind, sharedEngine(), liveFen, state, history, botClock)
    },
    onMove: (uci) => {
      const { from, to, promotion } = parseUci(uci)
      const m = game.move(from, to, promotion)
      if (!m) return
      clock.press(turn)
      // the bot's own move never needs the engine: this counts it at once
      void challenge.catchUp(sharedEngine(), { startFen: game.startFen, moves: [...game.moves, m] }, userColor, announce)
    },
  })
  const { thinking } = botTurn

  const flip = () => setOrientation((o) => (o === 'w' ? 'b' : 'w'))
  useBoardKeys({ ply: game.ply, total: game.moves.length, goto: game.goto, flip })

  const userTurn = turn === userColor && game.atLive && !end
  const help = useAssist({ assist, fen: game.fen, moves: game.moves, ply: game.ply, rate: userColor, userTurn, paused: thinking })

  // the clock re-renders this screen every 100ms: keep the board's props stable so its memo holds
  // (help.lines is a new empty array on every render while the position is unevaluated)
  // and only while it's the user's turn, so the bot's thinking doesn't touch them
  const suggestion = userTurn ? help.lines[0]?.pv[0] : undefined
  const threat = userTurn ? help.threat : undefined
  const shapes = useMemo(() => {
    // the hint is for the live position, not one browsed back to
    const out: DrawShape[] = game.atLive ? [...hint] : []
    if (assist.suggest && suggestion && !hint.length) out.push(uciArrow(suggestion, 'green'))
    if (assist.threats && threat) out.push(uciArrow(threat, 'red'))
    return out
  }, [hint, game.atLive, assist.suggest, assist.threats, suggestion, threat])

  // read only when a grade is carried over, and never fatal: it only decides whether to show a badge
  const pieceColorAt = useMemo(() => {
    let board: Chess | null | undefined
    return (sq: string) => {
      if (board === undefined) {
        try {
          board = new Chess(game.fen)
        } catch {
          board = null
        }
      }
      return board?.get(sq as Square)?.color
    }
  }, [game.fen])
  const shownGrade = gradeBadge(
    game.ply,
    (p) => {
      const m = game.moves[p - 1]
      const q = assist.feedback ? help.quality(m) : undefined
      return m && q ? { square: m.to, quality: q } : null
    },
    (p) => pieceColorAt(game.moves[p - 1].to) === game.moves[p - 1].color,
  )
  // the clock re-renders this screen every 100ms: the board gets the same object until the grade changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const badge = useMemo(() => shownGrade, [shownGrade?.square, shownGrade?.quality])
  // help.quality is a new function every render; the ratings only change as moves get rated
  const qualityList = game.moves.map((m) => help.quality(m))
  const qualityKey = qualityList.join()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const qualities = useMemo(() => qualityList, [game.moves, qualityKey])

  const lastFeedback = help.quality(game.moves[moveCount - 1])
  // the coach speaks once the user's move is graded; re-renders keep it until the next move lands
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const coachEntry = useMemo(
    () => (assist.feedback ? coachEntryFor(game.moves, userColor, (m) => help.reviewOf(m), coachVerbosity) : null),
    [game.moves, userColor, assist.feedback, qualityKey],
  )
  useEffect(() => {
    if (lastFeedback === 'blunder' && !endRef.current) botChat.remark('blunder', 0.7, moveCount)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastFeedback])

  const onUserMove = (from: string, to: string, promotion?: string) => {
    // a premove fires before the end-of-game effect has seen a repetition or 50-move draw
    // the bot's reply just created: that game is over, so the move must not be played
    if (!game.atLive || endRef.current || gameResultText(game.chess)) return
    const m = game.move(from, to, promotion)
    if (m) {
      setHint([])
      clock.press(userColor)
    }
  }

  const showHint = async () => {
    if (turn !== userColor || endRef.current) return
    // read the live game, not this render's state: it goes stale while the engine thinks
    const fen = game.chess.fen()
    const r = await sharedEngine().search(fen, { depth: 12 })
    if (!r.bestmove || endRef.current || game.chess.fen() !== fen) return
    setHint([uciArrow(r.bestmove, 'paleGreen')])
  }

  const takeback = () => {
    if (endRef.current) return
    // while the bot thinks only the user's last move is undone; the bot's search is stopped
    // here and its effect is cancelled by the position change
    const n = turn === userColor ? 2 : 1
    if (game.moves.length < n) return
    sharedEngine().stop()
    for (const m of game.moves.slice(-n)) clock.unpress(m.color)
    game.undo(n)
    challenge.truncate(game.moves.length - n)
    clock.setTurn(game.chess.turn())
    setHint([])
    botTurn.dismiss()
  }

  const offerDraw = async () => {
    if (endRef.current || thinking || offering || canAbort) return
    // Drawfish takes any draw
    if (rules?.acceptsDraws) {
      toast(t('play.drawAccepted'))
      void finish({ result: '1/2-1/2', reason: 'agreement' })
      return
    }
    setOffering(true)
    const fen = game.chess.fen()
    const depth = 10
    let r: SearchResult | undefined
    try {
      // a search stopped early (e.g. by a hint) resolves with shallow lines: look again rather than judge on them
      for (let i = 0; i < 3 && (!r || r.depth < depth) && game.chess.fen() === fen; i++) r = await sharedEngine().search(fen, { depth })
    } finally {
      setOffering(false)
    }
    // the position moved on (a move or takeback) or the game ended: the offer lapses unanswered
    if (!r?.lines[0] || endRef.current || game.chess.fen() !== fen) return
    const w = winPercent(r.lines[0].score)
    const botColor = userColor === 'w' ? 'b' : 'w'
    if (game.moves.length >= 20 && botAcceptsDraw(w, botColor)) {
      toast(t('play.drawAccepted'))
      void finish({ result: '1/2-1/2', reason: 'agreement' })
    } else toast(t('play.drawDeclined', { name }))
  }

  const resign = () => {
    setConfirmResign(false)
    void finish({ result: userColor === 'w' ? '0-1' : '1-0', reason: 'resign' })
  }

  useRatedGameInPlay(bot, !canAbort && !end)
  // back to Play with this bot and clock still selected; the league has its own screen
  const exitTo = league.exitTo === '/play' ? playHubUrl(bot, tc.id) : league.exitTo
  const abort = () => {
    aborted.current = true
    clock.stop()
    sharedEngine().stop()
    clearLiveGame('bot')
    toast(t('play.aborted'))
    nav(exitTo)
  }

  const restart = (sameColor: boolean) => {
    const c = rules?.userColor ?? (sameColor ? (userColor === 'w' ? 'b' : 'w') : pickColor())
    resetEnd()
    autosave.forget()
    botTurn.reset()
    league.reset()
    setHint([])
    botChat.reset()
    clearLiveGame('bot')
    setTimeout(() => say('greet'), 500)
    game.reset(startFen)
    challenge.reset()
    clock.reset()
    setUserColor(c)
    setOrientation(c)
    // the URL must name the new colour, or a reload before the first move would restart with the old one
    setParams(
      (p) => {
        p.set('color', c)
        p.delete('resume')
        return p
      },
      { replace: true },
    )
    void sharedEngine().newGame()
    play('start')
  }

  const cap = useMemo(() => capturedPieces(game.fen, game.startFen), [game.fen, game.startFen])
  const numbering = useMemo(() => moveNumbering(game.startFen), [game.startFen])
  const lineSans = useMemo(() => (assist.engine ? help.lines.slice(0, 3).map((l) => uciLineToSan(game.fen, l.pv, 8).join(' ')) : []), [assist.engine, help.lines, game.fen])
  const botEdge = userColor === 'w' ? -cap.diff : cap.diff
  const mood = botMood(end, userColor, botEdge)
  const botBar = (
    <PlayerBar
      name={name}
      rating={challenge.elo}
      {...sideBar(userColor === 'w' ? 'b' : 'w', cap, clock)}
      thinking={thinking ? t('play.thinking') : undefined}
      avatar={<BotAvatar bot={bot} mood={mood} size={40} />}
      bubble={chat ?? undefined}
    />
  )
  const userBar = (
    <>
      <LiveCoach entry={coachEntry} />
      <PlayerBar name={t('common.you')} rating={league.userRating} {...sideBar(userColor, cap, clock)} />
    </>
  )
  const flipped = orientation !== userColor

  return (
    <>
      <GameAnnouncer moves={game.moves} result={end ? endAnnouncement(end, userColor, t) : null} />
      <BoardLayout
        above={assist.eval ? <EvalStrip score={help.score} orientation={orientation} /> : undefined}
        top={flipped ? userBar : botBar}
        bottom={flipped ? botBar : userBar}
        evalBar={assist.eval ? <EvalBar score={help.score} orientation={orientation} /> : undefined}
        board={
          <Board
            fen={game.fen}
            orientation={orientation}
            movable={end || !game.atLive ? 'none' : userColor}
            lastMove={game.lastMove}
            onMove={onUserMove}
            shapes={shapes}
            badge={badge}
            premoves
            outcome={end && game.atLive ? end : null}
          />
        }
        side={
          <GameSidePanel
            card={
              <BotCard
                bot={bot}
                mood={mood}
                aside={
                  <>
                    {tc.base > 0 && <span className="tabular shrink-0 text-sm text-fg-3">{tc.label}</span>}
                    {!rated && (
                      <button
                        className="btn btn-ghost btn-icon -mr-1 shrink-0"
                        onClick={() => setAssistOpen(true)}
                        aria-label={t('play.assist')}
                        title={t('play.assist')}
                      >
                        <SlidersHorizontal size={20} weight="bold" />
                      </button>
                    )}
                  </>
                }
              >
                <BotTitle name={name} elo={challenge.elo} dynamic={!!rules?.dynamic} />
                {/* the bot's lines are in its bubble over the board; here its story, or a challenge's rule (wrapped, it is the point) */}
                <p className={`text-sm text-fg-2 ${bot.challenge ? 'line-clamp-3' : 'truncate'}`}>{localize(bot.bio, lang, `bots.${bot.id}.bio`)}</p>
              </BotCard>
            }
            extra={
              assist.engine && (
                <div className="border-b border-line py-1 max-lg:order-5">
                  {[0, 1, 2].map((i) => {
                    const l = help.lines[i]
                    return (
                      <div key={i} className="flex items-baseline gap-2 px-3 py-1 text-sm">
                        <ScoreChip score={l?.score} />
                        <span className="truncate text-fg-2">{l ? lineSans[i] : ''}</span>
                      </div>
                    )
                  })}
                </div>
              )
            }
            moves={<GameMoves sans={game.sans} ply={game.ply} onSelect={game.goto} qualities={assist.feedback ? qualities : undefined} {...numbering} ordered />}
            nav={<GameNav ply={game.ply} goto={game.goto} flip={flip} ordered typing={!end ? { fen: liveFen, disabled: !userTurn, onMove: onUserMove } : undefined} />}
            alert={botTurn.failed && !end && <BotFailedAlert onRetry={botTurn.retry} />}
            actions={
              <ActionRow cols={4} ordered note={!end && canAbort ? t('play.abortNote') : undefined}>
                {end ? (
                  <EndActions savedId={savedId} onReview={(id) => nav(`/review/${id}`)} onRematch={() => restart(true)} onNew={() => nav(exitTo)} />
                ) : (
                  <>
                    {/* rated games: no hints or takebacks, so the two that remain take the row */}
                    {!rated && (
                      <ActionButton
                        icon={<Lightbulb size={22} weight="bold" />}
                        label={t('play.hint')}
                        onClick={showHint}
                        disabled={turn !== userColor}
                        reason={t('play.reasonHint')}
                      />
                    )}
                    {!rated && (
                      <ActionButton
                        icon={<ArrowCounterClockwise size={22} weight="bold" />}
                        label={t('play.undo')}
                        onClick={takeback}
                        disabled={game.moves.length < 1}
                        reason={t('play.reasonUndo')}
                      />
                    )}
                    <ActionButton
                      icon={<Handshake size={22} weight="bold" />}
                      label={t('play.draw')}
                      onClick={offerDraw}
                      disabled={thinking || offering || canAbort}
                      reason={canAbort ? t('play.reasonDraw') : t('play.reasonWait', { name })}
                      className={rated ? 'col-span-2' : ''}
                    />
                    {canAbort ? (
                      <ActionButton icon={<X size={22} weight="bold" />} label={t('play.abort')} onClick={abort} className={rated ? 'col-span-2' : ''} />
                    ) : (
                      <ActionButton icon={<Flag size={22} weight="bold" />} label={t('play.resign')} onClick={() => setConfirmResign(true)} className={rated ? 'col-span-2' : ''} />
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
          userColor={userColor}
          open={dialog}
          onClose={() => setDialog(false)}
          onReview={() => savedId && nav(`/review/${savedId}`)}
          reviewReady={!!savedId}
          onRematch={() => restart(true)}
          onNew={() => nav(exitTo)}
          ratingChange={league.ratingChange}
        />
      )}
      <Sheet open={assistOpen} onClose={() => setAssistOpen(false)} title={t('play.assist')}>
        <AssistToggles />
      </Sheet>
      <ConfirmSheet
        open={confirmResign}
        title={t('play.resign')}
        body={t('play.confirmResign')}
        confirmLabel={t('play.resign')}
        onConfirm={resign}
        onCancel={() => setConfirmResign(false)}
      />
    </>
  )
}
