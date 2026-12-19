import { useCallback, useEffect, useId, useMemo, useReducer, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { Chess } from 'chess.js'
import { CaretLeft, CaretRight, ArrowsDownUp, ChartLineUp, MagnifyingGlass, DotsThreeVertical, EyeSlash, Play } from '@phosphor-icons/react'
import { VideoExport, canExportVideo } from './video/VideoExport'
import type { DrawShape } from '@lichess-org/chessground/draw'
import { Board } from '../../board/Board'
import { useBoardKeys } from '../../board/useBoardKeys'
import { BoardLayout } from '../../board/BoardLayout'
import { PlayerBar, SIDE_HUE } from '../../board/PlayerBar'
import { MoveList } from '../../board/MoveList'
import { EvalBar, EvalStrip } from '../../board/EvalBar'
import { uciArrow } from '../../board/shapes'
import { EvalGraph } from './EvalGraph'
import { analyzeGame, getGame, parseGame } from './analyze'
import { repertoireReport } from './repertoireCheck'
import { BAD_QUALITIES, KEY_QUALITIES, isBestLike, repetitionDraws, retryAccepted, terminalScore, type MoveReview } from './classify'
import { capturedPieces, moveNumbering, playUci, uciOf } from '../../chess/util'
import { playMoveSound, play } from '../../chess/sounds'
import { sharedEngine, type PvLine, type Score } from '../../engine/engine'
import type { GameRow } from '../../db/db'
import { useSettings } from '../../settings'
import { BoardScreenSkeleton, Panel, ProgressBar, Sheet, focusPageHeading, previousIsInApp, toast } from '../../ui/kit'
import { NotFound } from '../../ui/NotFound'
import { BOTS, botById } from '../play/bots'
import { botGameUrl } from '../play/resume'
import { customStartFen } from '../play/startPosition'
import { BotAvatar } from '../play/BotAvatar'
import { playerName } from '../play/playerName'
import { localDay } from '../../i18n/format'
import { put } from '../../db/db'
import { saveTextFile } from '../../ui/files'
import { annotatedPgn } from './pgnExport'
import { aboutReply, bestLineAt, explainBrilliant, explainPly, positionScore, type StoredReview } from './explain'
import { playLine } from './line'
import { NO_OVERLAY, overlayReducer, overlayView, type OverlayAction } from './overlay'
import { ReviewActions, Summary } from './Summary'
import { endgameHandoffs } from './endgameHandoff'
import { Coach, coachSentence, describeBrilliant, describeWhy } from './Coach'
import { moveNumberLabel } from './moveNumber'
import { spokenSan } from '../../board/speech'
import { EngineLines } from './EngineLines'
import { MoveNav, NavButton } from '../analysis/MoveNav'
import { variantReplayUrl } from '../variants/links'
import { unlock } from '../achievements/achievements'

type Mode = 'summary' | 'moves'
/** analysis progress; `eta` is the estimated time left in ms, once there is a pace to go by */
type Progress = { done: number; total: number; eta: number | null }

export default function Review() {
  useEffect(() => {
    void unlock('first-review')
  }, [])
  const { id = '' } = useParams()
  const { t, i18n } = useTranslation()
  const nav = useNavigate()
  const depth = useSettings((s) => s.reviewDepth)
  const [game, setGame] = useState<GameRow | null | undefined>(undefined)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [engineFailed, setEngineFailed] = useState(false)
  // ?ply=N is the moves view on that move (0 too); without it, the summary. Kept in the URL so a reload stays put
  const [search, setSearch] = useSearchParams()
  const startPly = Math.max(0, Math.floor(Number(search.get('ply')) || 0))
  const [mode, setMode] = useState<Mode>(search.has('ply') ? 'moves' : 'summary')
  const [ply, setPly] = useState(startPly)
  const [moreOpen, setMoreOpen] = useState(false)
  const headerRef = useRef<HTMLDivElement>(null)
  const keyLabelId = useId()
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  // blind review: answers hidden until the move is hunted — active recall before passive reading
  const [blind, setBlind] = useState(false)
  /** plies already hunted or revealed this visit: re-entering them shows the verdict directly */
  const blindDone = useRef(new Set<number>())
  // the best move, a retry or a picked engine line, shown over the viewed move
  const [overlay, dispatch] = useReducer(overlayReducer, NO_OVERLAY)
  const { variation, retry, lineArrow, lineStep } = overlayView(overlay)
  const [videoOpen, setVideoOpen] = useState(false)
  // set each render while a line is picked: the board keys step through it instead of the game
  const lineKeys = useRef<((p: number) => boolean) | null>(null)
  // a picked line auto-stepping on the board (the coach panel's step-by-step walkthrough)
  const [linePlaying, setLinePlaying] = useState(false)
  // the walk's one-ply tick, set each render (same pattern as lineKeys)
  const lineAdvance = useRef<(() => void) | null>(null)
  // bring the board back into view: on phones it stacks above the panel, out of sight of the tap
  const showBoard = () => {
    if (!matchMedia('(max-width: 63.98rem)').matches) return
    headerRef.current?.closest('.board-layout')?.querySelector('.bl-board')?.scrollIntoView({ block: 'start' })
  }

  useEffect(() => {
    let alive = true
    void getGame(id).then((g) => {
      if (!alive) return
      setGame(g ?? null)
      if (g?.userColor === 'b') setOrientation('black')
    })
    return () => {
      alive = false
    }
  }, [id])

  const retryTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // bumped whenever the retry is abandoned, so a pending engine check or reset timer is dropped
  const retryGen = useRef(0)
  const cancelRetry = useCallback(() => {
    retryGen.current++
    clearTimeout(retryTimer.current)
  }, [])
  useEffect(() => cancelRetry, [cancelRetry])
  // leaving a mode drops whatever the retry still had pending
  const switchOverlay = useCallback(
    (action: OverlayAction) => {
      cancelRetry()
      dispatch(action)
    },
    [cancelRetry],
  )
  const flip = useCallback(() => setOrientation((o) => (o === 'white' ? 'black' : 'white')), [])

  // analyze when missing; Stockfish can't review a variant game (it opens in its own replay instead)
  useEffect(() => {
    if (!game || game.review || game.variant) return
    const signal = { cancelled: false }
    setProgress({ done: 0, total: 1, eta: null })
    setEngineFailed(false)
    const t0 = performance.now()
    // time left from the pace so far; the first moves include the engine's start-up, so wait for a few
    const onProgress = (done: number, total: number) =>
      setProgress({ done, total, eta: done >= 3 && done < total ? ((performance.now() - t0) / done) * (total - done) : null })
    analyzeGame(game, depth, onProgress, signal).then(
      (review) => {
        if (review && !signal.cancelled) {
          setGame({ ...game, review })
          setProgress(null)
        }
      },
      () => !signal.cancelled && setEngineFailed(true),
    )
    return () => {
      signal.cancelled = true
      sharedEngine().stop()
    }
  }, [game, depth])

  const parsed = useMemo(() => (game && !game.variant ? parseGame(game.pgn) : null), [game])
  const repReport = useLiveQuery(() => (parsed && game?.userColor ? repertoireReport(parsed, game.userColor) : null), [parsed, game?.userColor])
  const sans = useMemo(() => parsed?.moves.map((m) => m.san) ?? [], [parsed])
  const qualities = useMemo(() => game?.review?.moves.map((m) => m.quality), [game?.review])
  const review = game?.review
  const total = parsed?.moves.length ?? 0
  // the summary shows where the game ended, with the result on the kings
  const at = mode === 'summary' && review ? total : ply
  // the turning points: great finds and errors, the user's own when we know their colour
  const keyMoments = useMemo(
    () =>
      (review?.moves ?? []).filter(
        (m) => KEY_QUALITIES.includes(m.quality) && (!game?.userColor || m.color === game.userColor || m.quality === 'blunder'),
      ),
    [review, game?.userColor],
  )
  // a trainable endgame technique the game slipped away in, deduplicated — the drill deep link
  const endgameHandoffList = useMemo(
    () => (parsed && review && game?.userColor ? endgameHandoffs(parsed.fens, review.curve, review.moves, game.userColor) : []),
    [parsed, review, game?.userColor],
  )

  const exportPgn = () => {
    if (!game) return
    const name = `${game.white}-${game.black}-${localDay(game.date)}`.replace(/[^\w-]+/g, '_')
    void saveTextFile(`${name}.pgn`, annotatedPgn(game, (q) => t(`review.q.${q}`)), 'application/x-chess-pgn').catch(() => {})
  }

  const reanalyze = async () => {
    if (!game) return
    // dropping the stored review makes the analysis effect run again at the current depth
    const fresh = await put<GameRow>('games', { ...game, review: undefined })
    setMode('summary')
    setGame(fresh)
  }

  // shows move `p`, coming from move `from`; any step from the summary opens the moves view
  const moveTo = useCallback(
    (p: number, from: number) => {
      if (!parsed) return
      const next = Math.max(0, Math.min(total, p))
      switchOverlay({ type: 'clear' })
      if (next === from + 1 && from < total) {
        const c = new Chess(parsed.fens[from])
        const m = playUci(c, parsed.moves[from].uci)
        if (m) playMoveSound(m)
      }
      if (review) setMode('moves')
      setPly(next)
    },
    [parsed, total, switchOverlay, review],
  )
  const goto = useCallback((p: number) => moveTo(p, at), [moveTo, at])
  const startReview = () => moveTo(1, 0)
  const backToSummary = () => {
    switchOverlay({ type: 'clear' })
    setMode('summary')
    // the back button goes away with the moves view
    focusPageHeading()
  }

  // why the viewed move was bad, and — for a brilliant one — what makes it brilliant; the line after it starts with the opponent's reply
  const { why, replyLine, brilliant } = useMemo(() => {
    if (!review || !parsed || at === 0) return { why: null, replyLine: undefined, brilliant: null }
    const viewed = review.moves[at - 1]
    return {
      why: explainPly(review, parsed.fens, at),
      replyLine: bestLineAt(review, at),
      brilliant: viewed ? explainBrilliant(viewed, parsed.fens[at - 1], review.lines?.[at]) : null,
    }
  }, [review, parsed, at])

  const keyGoto = useCallback((p: number) => lineKeys.current?.(p) || goto(p), [goto])
  useBoardKeys({ ply: at, total, goto: keyGoto, flip })

  // the view and the move go to the URL (replacing the entry), so a reload or a shared link opens the same place
  const wantPly = mode === 'moves' ? String(ply) : null
  useEffect(() => {
    if (!parsed || ply > parsed.moves.length || search.get('ply') === wantPly) return
    setSearch(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (wantPly === null) next.delete('ply')
        else next.set('ply', wantPly)
        return next
      },
      { replace: true },
    )
  }, [parsed, ply, wantPly, search, setSearch])

  // on phones the summary leaves the page scrolled down to the panel: bring the whole board back into view
  const prevMode = useRef(mode)
  useEffect(() => {
    const was = prevMode.current
    prevMode.current = mode
    if (was !== 'summary' || mode !== 'moves') return
    showBoard()
  }, [mode])

  // a ?ply past the end of the game lands on its last move
  useEffect(() => {
    if (parsed && ply > parsed.moves.length) setPly(parsed.moves.length)
  }, [parsed, ply])

  // blind review: landing on a bad move starts the hunt at once — the verdict only ever shows
  // after the user has searched for the move themselves or asked for the reveal
  useEffect(() => {
    if (!blind || mode !== 'moves' || !review || at === 0 || retry || blindDone.current.has(at)) return
    const move: MoveReview | undefined = review.moves[at - 1]
    if (!move || !BAD_QUALITIES.includes(move.quality)) return
    switchOverlay({ type: 'retry', phase: 'waiting' })
  }, [blind, mode, at, review, retry, switchOverlay])
  // a finished hunt frees the verdict for this ply — right or wrong, the searching happened
  useEffect(() => {
    if (retry === 'right') blindDone.current.add(at)
  }, [retry, at])
  // the walk ticks one ply a second until the line ends or the user takes over
  useEffect(() => {
    if (!linePlaying) return
    const id = setInterval(() => lineAdvance.current?.(), 1000)
    return () => clearInterval(id)
  }, [linePlaying])
  // walking belongs to one position: leaving it for any reason stops the walk
  useEffect(() => {
    setLinePlaying(false)
  }, [at, mode, retry, variation])
  const reveal = useCallback(() => {
    blindDone.current.add(at)
    switchOverlay({ type: 'clear' })
  }, [at, switchOverlay])
  const toggleBlind = useCallback(() => {
    cancelRetry()
    switchOverlay({ type: 'clear' })
    setBlind((b) => !b)
  }, [cancelRetry, switchOverlay])

  if (game === undefined) return <BoardScreenSkeleton />
  // a variant game's PGN isn't standard chess: its moves are shown on the variant's own board
  if (game?.variant) return <Navigate to={variantReplayUrl({ id: game.id, variant: game.variant })} replace />
  if (parsed && ply > parsed.moves.length) return <BoardScreenSkeleton />
  if (game === null || !parsed)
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

  const current: MoveReview | undefined = review && at > 0 ? review.moves[at - 1] : undefined
  const positionLines = mode === 'moves' && !variation && !retry ? review?.lines?.[at] : undefined
  const pickedLine = lineArrow !== null ? positionLines?.[lineArrow] : undefined
  const lineView = pickedLine && lineStep > 0 ? playLine(parsed.fens[at], pickedLine.pv, lineStep) : null
  const lineLength = pickedLine ? playLine(parsed.fens[at], pickedLine.pv, pickedLine.pv.length).played : 0
  const stepLine = (d: number) => {
    setLinePlaying(false)
    const next = Math.max(0, Math.min(lineLength, lineStep + d))
    if (next === lineStep || !pickedLine) return
    if (next > lineStep) {
      const m = playLine(parsed.fens[at], pickedLine.pv, next).last
      if (m) playMoveSound(m)
    }
    dispatch({ type: 'step', step: next })
  }
  // jump straight to a ply of a stored line (the brilliant panel's clickable SANs): pick it if needed, then play out to there
  const jumpToLinePly = (index: number, ply: number) => {
    const line = positionLines?.[index]
    if (!line) return
    setLinePlaying(false)
    showBoard()
    if (lineArrow !== index) dispatch({ type: 'pick', index })
    dispatch({ type: 'step', step: ply })
    const m = playLine(parsed.fens[at], line.pv, ply).last
    if (m) playMoveSound(m)
  }
  // start or pause the step-by-step walk of a stored line: pick it, show the board, play one ply at once,
  // then the interval keeps stepping; at the end the next tap restarts from the first move
  const toggleLinePlay = (index: number) => {
    const line = positionLines?.[index]
    if (!line) return
    showBoard()
    if (linePlaying && lineArrow === index) {
      setLinePlaying(false)
      return
    }
    const len = playLine(parsed.fens[at], line.pv, line.pv.length).played
    if (!len) return
    if (lineArrow !== index) dispatch({ type: 'pick', index })
    const from = lineArrow === index ? lineStep : 0
    const next = from >= len ? 1 : from + 1
    dispatch({ type: 'step', step: next })
    const m = playLine(parsed.fens[at], line.pv, next).last
    if (m) playMoveSound(m)
    // reduced motion still gets the move and its arrow, just no auto-stepping
    setLinePlaying(next < len && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  }
  // the walk's tick, refreshed each render for the interval above
  lineAdvance.current = () => {
    if (!pickedLine) {
      setLinePlaying(false)
      return
    }
    const next = Math.min(lineLength, lineStep + 1)
    if (next <= lineStep) {
      setLinePlaying(false)
      return
    }
    const m = playLine(parsed.fens[at], pickedLine.pv, next).last
    if (m) playMoveSound(m)
    dispatch({ type: 'step', step: next })
    if (next >= lineLength) setLinePlaying(false)
  }
  lineKeys.current = pickedLine
    ? (p) => {
        // ← → step the line (also at the game's ends, where the target ply is clamped); ← from its start leaves it
        if (p === at + 1 || (p === at && at === total)) stepLine(1)
        else if (p === at - 1 || (p === at && at === 0)) {
          if (lineStep > 0) stepLine(-1)
          else dispatch({ type: 'clear' })
        } else return false
        return true
      }
    : null
  const fen = variation?.fen ?? lineView?.fen ?? (retry ? parsed.fens[at - 1] : parsed.fens[at])
  // keep playing from here: fork the reviewed game into an unscored bot game at this position
  const forkUrl = (() => {
    if (!game?.userColor || !customStartFen(fen)) return null
    const oppElo = game.userColor === 'w' ? game.blackElo : game.whiteElo
    const botId =
      game.botId && botById(game.botId) && !game.botId.startsWith('league-')
        ? game.botId
        : BOTS.reduce((best, b) => (Math.abs(b.elo - (oppElo ?? 1000)) < Math.abs(best.elo - (oppElo ?? 1000)) ? b : best), BOTS[0]).id
    const tc = /^\d+\+\d+$/.test(game.timeControl ?? '') ? game.timeControl! : 'none'
    return botGameUrl(botId, { color: game.userColor, tc, fen, forkOf: game.id })
  })()
  const lastMove: [string, string] | null = variation
    ? variation.lastMove
    : lineView?.last
      ? [lineView.last.from, lineView.last.to]
      : retry
      ? at > 1
        ? [parsed.moves[at - 2].from, parsed.moves[at - 2].to]
        : null
      : at > 0
        ? [parsed.moves[at - 1].from, parsed.moves[at - 1].to]
        : null
  const score: Score | undefined = current ? current.scoreAfter : review ? positionScore(review, 0) : undefined

  // the reply the explanation is about, drawn in red next to the green best move
  const threat = why && aboutReply(why) ? replyLine?.[0] : undefined
  const showArrow =
    mode === 'moves' && !variation && !retry && current?.bestUci && !isBestLike(current.quality)
  // the line's next move
  const pickedUci = pickedLine?.pv[lineStep]
  const shapes: DrawShape[] = pickedUci
    ? [uciArrow(pickedUci, 'paleBlue')]
    : showArrow
      ? [uciArrow(current!.bestUci!, 'green'), ...(threat ? [uciArrow(threat, 'red')] : [])]
      : []
  const badge =
    mode === 'moves' && !retry
      ? variation
        ? variation.quality && { square: variation.lastMove[1], quality: variation.quality }
        : !lineView && current && { square: parsed.moves[at - 1].to, quality: current.quality }
      : null

  const h = parsed.headers
  const result = (h.Result ?? game.result) as '1-0' | '0-1' | '1/2-1/2' | '*'
  const outcome = at === total && !variation && !retry && !lineView && result !== '*' ? { result, reason: endReason(h.Termination, fen) } : null

  const cap = capturedPieces(fen, parsed.startFen)
  const bot = game.botId ? botById(game.botId) : undefined
  // chess.js fills missing headers with "?": the names stored with the game are better then
  const header = (v: string | undefined) => (v && v !== '?' ? v : undefined)
  const whiteName = playerName(header(h.White) ?? game.white, game.source, t)
  const blackName = playerName(header(h.Black) ?? game.black, game.source, t)
  const bar = (c: 'w' | 'b') => (
    <PlayerBar
      name={c === 'w' ? whiteName : blackName}
      rating={c === 'w' ? h.WhiteElo || game.whiteElo : h.BlackElo || game.blackElo}
      color={c}
      captured={c === 'w' ? cap.byWhite : cap.byBlack}
      advantage={c === 'w' ? cap.diff : -cap.diff}
      hue={bot && game.userColor && c !== game.userColor ? bot.hue : SIDE_HUE[c]}
      avatar={bot && game.userColor && c !== game.userColor ? <BotAvatar bot={bot} size={40} /> : undefined}
    />
  )

  const showBest = () => {
    if (!current?.bestUci) return
    const c = new Chess(parsed.fens[at - 1])
    const m = playUci(c, current.bestUci)
    if (!m) return
    playMoveSound(m)
    switchOverlay({ type: 'best', variation: { fen: c.fen(), lastMove: [m.from, m.to], quality: 'best' } })
  }

  const startRetry = () => switchOverlay({ type: 'retry', phase: 'waiting' })

  const onRetryMove = async (from: string, to: string, promotion?: string) => {
    if (!current) return
    const before = parsed.fens[at - 1]
    const c = new Chess(before)
    const m = playUci(c, from + to + (promotion ?? ''))
    if (!m) return
    playMoveSound(m)
    cancelRetry()
    const gen = retryGen.current
    const uci = uciOf(m)
    let good = uci === current.bestUci && uci !== current.uci
    if (!good && uci !== current.uci) {
      const moves = [...parsed.moves.slice(0, at - 1).map((x) => x.uci), uci]
      let after: Score
      try {
        // a mating or stalemating retry ends the game, so the engine has no lines to score it;
        // nor does a third repetition, which is a draw
        after =
          terminalScore(c.fen()) ??
          (repetitionDraws([...parsed.fens.slice(0, at), c.fen()])[at] ? { cp: 0 } : null) ??
          (await sharedEngine().search(c.fen(), { depth: 12, history: { startFen: parsed.startFen, moves } })).lines[0]?.score ?? { cp: 0 }
      } catch {
        if (gen !== retryGen.current) return
        toast(t('review.retryFailed'), 'error')
        dispatch({ type: 'clear' })
        return
      }
      // the user moved on (or moved again) while the engine was thinking
      if (gen !== retryGen.current) return
      const beforePos = { fen: before, score: positionScore(review!, at - 1), lines: positionLinesFor(review!, at - 1, current.bestUci) }
      good = retryAccepted(beforePos, { fen: c.fen(), lines: [], score: after }, uci, current.uci)
    }
    if (good) {
      play('correct')
      dispatch({ type: 'retry', phase: 'right', variation: { fen: c.fen(), lastMove: [m.from, m.to], quality: 'best' } })
    } else {
      play('wrong')
      dispatch({ type: 'retry', phase: 'wrong', variation: { fen: c.fen(), lastMove: [m.from, m.to], quality: 'mistake' } })
      retryTimer.current = setTimeout(() => dispatch({ type: 'retry', phase: 'waiting' }), 900)
    }
  }

  const userColor = game.userColor
  const retryable = current && BAD_QUALITIES.includes(current.quality)
  const inMoves = mode === 'moves' && !!review
  const onVideo = canExportVideo() ? () => setVideoOpen(true) : undefined
  const announcement = !inMoves
    ? ''
    : current
      ? [
          `${moveNumberLabel(at, parsed.startFen, '...')} ${coachSentence(current, retry, spokenSan(current.san, t), t)}`,
          why && !retry ? describeWhy(why, t, i18n.language) : '',
          brilliant && !retry ? describeBrilliant(brilliant, t, i18n.language).slice(0, 2).join(' ') : '',
        ]
          .filter(Boolean)
          .join(' ')
      : t('review.graphStart')
  // leaving drops the analysis: the effect's cleanup cancels it and stops the engine
  const cancelAnalysis = () => (previousIsInApp() ? nav(-1) : nav('/games', { replace: true }))

  return (
    <BoardLayout
      above={review && !blind ? <EvalStrip score={score} orientation={orientation} /> : undefined}
      top={orientation === 'white' ? bar('b') : bar('w')}
      bottom={orientation === 'white' ? bar('w') : bar('b')}
      evalBar={review && !blind ? <EvalBar score={score} orientation={orientation} /> : undefined}
      board={
        <Board
          fen={fen}
          orientation={orientation}
          lastMove={lastMove}
          shapes={shapes}
          badge={badge || null}
          outcome={outcome}
          movable={retry === 'waiting' && current ? (current.color === 'w' ? 'white' : 'black') : 'none'}
          onMove={onRetryMove}
        />
      }
      side={
        <Panel className="flex flex-col overflow-hidden lg:h-full">
          <div ref={headerRef} className="flex items-center gap-2 border-b border-line px-4 py-3">
            {inMoves ? (
              <button
                className="btn btn-ghost btn-icon -ml-2"
                onClick={backToSummary}
                aria-label={t('review.backToSummary')}
                title={t('review.backToSummary')}
              >
                <CaretLeft size={20} weight="bold" />
              </button>
            ) : (
              <ChartLineUp size={20} weight="bold" className="text-accent" />
            )}
            <h1 className="text-lg font-extrabold">{t('review.title')}</h1>
            {inMoves && (
              <button
                className="btn btn-ghost btn-icon ml-auto"
                onClick={() => setMoreOpen(true)}
                aria-label={t('review.more')}
                title={t('review.more')}
                aria-haspopup="dialog"
              >
                <DotsThreeVertical size={20} weight="bold" />
              </button>
            )}
            {inMoves && (
              <button
                className={`btn btn-ghost btn-icon ${blind ? 'text-accent' : ''}`}
                onClick={toggleBlind}
                aria-label={t('review.blindMode')}
                title={t('review.blindMode')}
                aria-pressed={blind}
              >
                <EyeSlash size={20} weight="bold" />
              </button>
            )}
            <button
              className={`btn btn-ghost btn-icon -mr-2 ${inMoves ? '' : 'ml-auto'}`}
              onClick={flip}
              aria-label={t('common.flip')}
              title={t('common.flip')}
            >
              <ArrowsDownUp size={20} weight="bold" />
            </button>
          </div>

          {!review ? (
            <Analyzing progress={progress} failed={engineFailed} onCancel={cancelAnalysis} />
          ) : mode === 'summary' ? (
            <Summary
              game={game}
              whiteName={whiteName}
              blackName={blackName}
              moves={review.moves}
              accuracy={review.accuracy}
              userColor={userColor}
              onStart={startReview}
              curve={review.curve}
              ply={at}
              onSelect={goto}
              keyMoments={keyMoments}
              endgameHandoffs={endgameHandoffList}
              repertoire={repReport}
              startFen={parsed.startFen}
              onExport={exportPgn}
              onReanalyze={reanalyze}
              onVideo={onVideo}
            />
          ) : (
            <>
              <Coach
                move={current}
                why={why}
                brilliant={brilliant}
                linePicked={lineArrow}
                lineStep={lineStep}
                onLinePly={jumpToLinePly}
                onLineStep={stepLine}
                onLinePlay={toggleLinePlay}
                linePlaying={linePlaying}
                retry={retry}
                variation={!!variation && !retry}
                onBest={showBest}
                onRetry={retryable ? startRetry : undefined}
                onReveal={retry ? reveal : undefined}
                opening={game.opening}
              />
              {!variation && !retry && (
                <EngineLines
                  fen={parsed.fens[at]}
                  lines={positionLines}
                  missing={!review.lines}
                  picked={lineArrow}
                  step={lineStep}
                  onPick={(i) => {
                    setLinePlaying(false)
                    switchOverlay({ type: 'pick', index: i })
                  }}
                  onStep={stepLine}
                  onReanalyze={reanalyze}
                />
              )}
              {/* the key-moment arrows belong to the graph, whose dots mark those moments; the move list is its own block */}
              <div className="border-b border-line px-3 py-3">
                {blind ? (
                  <div className="flex h-16 items-center justify-center gap-2 rounded-ui bg-panel-2 text-sm text-fg-3">
                    <EyeSlash size={18} weight="bold" /> {t('review.blindMode')}
                  </div>
                ) : (
                  <EvalGraph curve={review.curve} moves={review.moves} ply={at} onSelect={goto} startFen={parsed.startFen} height={64} />
                )}
                {keyMoments.length > 0 && (
                  <div className="mt-2 flex items-center gap-2 text-sm" role="group" aria-labelledby={keyLabelId}>
                    <span id={keyLabelId} className="font-semibold text-fg-3">
                      {t('review.keyMoments')}
                    </span>
                    <button
                      className="btn btn-ghost btn-icon ml-auto"
                      aria-label={t('review.prevKey')}
                      title={t('review.prevKey')}
                      disabled={!keyMoments.some((m) => m.ply < at)}
                      onClick={() => goto([...keyMoments].reverse().find((m) => m.ply < at)!.ply)}
                    >
                      <CaretLeft size={18} weight="bold" />
                    </button>
                    <button
                      className="btn btn-ghost btn-icon -mr-1"
                      aria-label={t('review.nextKey')}
                      title={t('review.nextKey')}
                      disabled={!keyMoments.some((m) => m.ply > at)}
                      onClick={() => goto(keyMoments.find((m) => m.ply > at)!.ply)}
                    >
                      <CaretRight size={18} weight="bold" />
                    </button>
                  </div>
                )}
              </div>
              <MoveList
                sans={sans}
                ply={at}
                onSelect={goto}
                qualities={qualities}
                {...moveNumbering(parsed.startFen)}
                className="min-h-[140px] flex-1 py-2"
              />
            </>
          )}
          {/* the move, its verdict and the coach's reason, read out as the viewed move changes */}
          <div role="status" aria-live="polite" aria-atomic className="sr-only">
            {announcement}
          </div>

          <MoveNav
            ply={at}
            total={total}
            goto={goto}
            iconSize={22}
            titled
            next={
              // neutral like its neighbours: "Start review" is the one primary action of the summary
              <button
                className="btn px-0"
                onClick={() => (inMoves ? goto(at + 1) : startReview())}
                aria-label={t('review.next')}
                title={t('review.next')}
                disabled={!review}
              >
                <CaretRight size={22} weight="bold" />
              </button>
            }
            extra={
              <>
                <NavButton titled label={t('nav.analysis')} onClick={() => nav(`/analysis?fen=${encodeURIComponent(fen)}`)}>
                  <MagnifyingGlass size={22} weight="bold" />
                </NavButton>
                {forkUrl && (
                  <NavButton titled label={t('review.keepPlaying')} onClick={() => nav(forkUrl)}>
                    <Play size={22} weight="bold" />
                  </NavButton>
                )}
              </>
            }
          />
          {/* a sheet: fixed on screen, so it can live in the panel */}
          {review && (
            <VideoExport
              open={videoOpen}
              onClose={() => setVideoOpen(false)}
              game={game}
              parsed={parsed}
              whiteName={whiteName}
              blackName={blackName}
              orientation={orientation}
            />
          )}
          {/* the summary's other actions, for the moves view */}
          <Sheet open={moreOpen} onClose={() => setMoreOpen(false)} title={t('review.more')}>
            <ReviewActions
              onExport={() => {
                setMoreOpen(false)
                exportPgn()
              }}
              onReanalyze={() => {
                setMoreOpen(false)
                void reanalyze()
              }}
              onVideo={
                onVideo &&
                (() => {
                  setMoreOpen(false)
                  onVideo()
                })
              }
            />
          </Sheet>
        </Panel>
      }
    />
  )
}

/** Stored engine lines of position `i`, or just the best move for reviews made before lines were kept. */
function positionLinesFor(review: StoredReview, i: number, bestUci: string | null): PvLine[] {
  const stored = review.lines?.[i]
  if (stored?.length) return stored
  return bestUci ? [{ multipv: 1, depth: review.depth, score: positionScore(review, i), pv: [bestUci] }] : []
}

/** Normalises our own, Lichess and chess.com termination headers. */
function endReason(termination: string | undefined, fen: string): string {
  const t = (termination ?? '').toLowerCase()
  if (new Chess(fen).isCheckmate() || t.includes('checkmate')) return 'checkmate'
  if (t.includes('resign')) return 'resign'
  if (t.includes('time')) return 'timeout'
  return t || 'other'
}

function Analyzing({ progress, failed, onCancel }: { progress: Progress | null; failed: boolean; onCancel: () => void }) {
  const { t } = useTranslation()
  if (failed) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-fg-2">{t('review.engineFailed')}</p>
        <button className="btn btn-primary" onClick={() => location.reload()}>
          {t('review.reload')}
        </button>
      </div>
    )
  }
  const eta = progress?.eta
  // rounded so the figure does not flicker from move to move
  const etaText =
    eta == null ? null : eta < 55_000 ? t('review.etaSeconds', { count: Math.max(5, Math.round(eta / 5000) * 5) }) : t('review.etaMinutes', { count: Math.round(eta / 60_000) })
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="text-lg font-bold">{t('review.analyzing')}</div>
      <ProgressBar value={progress?.done ?? 0} max={Math.max(1, progress?.total ?? 1)} label={t('review.analyzing')} className="w-full max-w-[260px]" />
      {progress && (
        <div className="tabular text-sm text-fg-3">
          <p>{t('review.progress', { n: progress.done, total: progress.total })}</p>
          {etaText && <p>{etaText}</p>}
        </div>
      )}
      <button className="btn" onClick={onCancel}>
        {t('common.cancel')}
      </button>
    </div>
  )
}
