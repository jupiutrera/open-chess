import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Chess } from 'chess.js'
import { CaretLeft, CaretRight, ArrowsDownUp, ChartLineUp, MagnifyingGlass } from '@phosphor-icons/react'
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
import { BAD_QUALITIES, KEY_QUALITIES, isBestLike, repetitionDraws, retryAccepted, terminalScore, type MoveReview } from './classify'
import { capturedPieces, moveNumbering, playUci, uciOf } from '../../chess/util'
import { playMoveSound, play } from '../../chess/sounds'
import { sharedEngine, type PvLine, type Score } from '../../engine/engine'
import type { GameRow } from '../../db/db'
import { useSettings } from '../../settings'
import { BoardScreenSkeleton, Panel, toast } from '../../ui/kit'
import { NotFound } from '../../ui/NotFound'
import { botById } from '../play/bots'
import { BotAvatar } from '../play/BotAvatar'
import { playerName } from '../play/playerName'
import { localDay } from '../../i18n/format'
import { put } from '../../db/db'
import { saveTextFile } from '../../ui/files'
import { annotatedPgn } from './pgnExport'
import { aboutReply, bestLineAt, explainPly, positionScore, type StoredReview } from './explain'
import { playLine } from './line'
import { NO_OVERLAY, overlayReducer, overlayView, type OverlayAction } from './overlay'
import { Summary } from './Summary'
import { Coach } from './Coach'
import { EngineLines } from './EngineLines'
import { MoveNav, NavButton } from '../analysis/MoveNav'
import { variantReplayUrl } from '../variants/links'

type Mode = 'summary' | 'moves'

export default function Review() {
  const { id = '' } = useParams()
  const { t } = useTranslation()
  const nav = useNavigate()
  const depth = useSettings((s) => s.reviewDepth)
  const [game, setGame] = useState<GameRow | null | undefined>(undefined)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [engineFailed, setEngineFailed] = useState(false)
  // ?ply=N opens the moves view on that move
  const [search] = useSearchParams()
  const startPly = Math.max(0, Math.floor(Number(search.get('ply')) || 0))
  const [mode, setMode] = useState<Mode>(startPly ? 'moves' : 'summary')
  const [ply, setPly] = useState(startPly)
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  // the best move, a retry or a picked engine line, shown over the viewed move
  const [overlay, dispatch] = useReducer(overlayReducer, NO_OVERLAY)
  const { variation, retry, lineArrow, lineStep } = overlayView(overlay)
  const [videoOpen, setVideoOpen] = useState(false)
  // set each render while a line is picked: the board keys step through it instead of the game
  const lineKeys = useRef<((p: number) => boolean) | null>(null)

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
    setProgress({ done: 0, total: 1 })
    setEngineFailed(false)
    analyzeGame(game, depth, (done, total) => setProgress({ done, total }), signal).then(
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
  const sans = useMemo(() => parsed?.moves.map((m) => m.san) ?? [], [parsed])
  const qualities = useMemo(() => game?.review?.moves.map((m) => m.quality), [game?.review])
  const review = game?.review
  const total = parsed?.moves.length ?? 0
  // the turning points: great finds and errors, the user's own when we know their colour
  const keyMoments = useMemo(
    () =>
      (review?.moves ?? []).filter(
        (m) => KEY_QUALITIES.includes(m.quality) && (!game?.userColor || m.color === game.userColor || m.quality === 'blunder'),
      ),
    [review, game?.userColor],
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

  const goto = useCallback(
    (p: number) => {
      if (!parsed) return
      const next = Math.max(0, Math.min(total, p))
      switchOverlay({ type: 'clear' })
      setPly((cur) => {
        if (next === cur + 1) {
          const c = new Chess(parsed.fens[cur])
          const m = playUci(c, parsed.moves[cur].uci)
          if (m) playMoveSound(m)
        }
        return next
      })
    },
    [parsed, total, switchOverlay],
  )

  // why the viewed move was bad; the line after it starts with the opponent's reply
  const { why, replyLine } = useMemo(() => {
    if (!review || !parsed || ply === 0) return { why: null, replyLine: undefined }
    return { why: explainPly(review, parsed.fens, ply), replyLine: bestLineAt(review, ply) }
  }, [review, parsed, ply])

  const keyGoto = useCallback((p: number) => lineKeys.current?.(p) || goto(p), [goto])
  useBoardKeys({ ply, total, goto: keyGoto, flip })

  // a ?ply past the end of the game lands on its last move
  useEffect(() => {
    if (parsed && ply > parsed.moves.length) setPly(parsed.moves.length)
  }, [parsed, ply])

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

  const current: MoveReview | undefined = review && ply > 0 ? review.moves[ply - 1] : undefined
  const positionLines = mode === 'moves' && !variation && !retry ? review?.lines?.[ply] : undefined
  const pickedLine = lineArrow !== null ? positionLines?.[lineArrow] : undefined
  const lineView = pickedLine && lineStep > 0 ? playLine(parsed.fens[ply], pickedLine.pv, lineStep) : null
  const lineLength = pickedLine ? playLine(parsed.fens[ply], pickedLine.pv, pickedLine.pv.length).played : 0
  const stepLine = (d: number) => {
    const next = Math.max(0, Math.min(lineLength, lineStep + d))
    if (next === lineStep || !pickedLine) return
    if (next > lineStep) {
      const m = playLine(parsed.fens[ply], pickedLine.pv, next).last
      if (m) playMoveSound(m)
    }
    dispatch({ type: 'step', step: next })
  }
  lineKeys.current = pickedLine
    ? (p) => {
        // ← → step the line (also at the game's ends, where the target ply is clamped); ← from its start leaves it
        if (p === ply + 1 || (p === ply && ply === total)) stepLine(1)
        else if (p === ply - 1 || (p === ply && ply === 0)) {
          if (lineStep > 0) stepLine(-1)
          else dispatch({ type: 'clear' })
        } else return false
        return true
      }
    : null
  const fen = variation?.fen ?? lineView?.fen ?? (retry ? parsed.fens[ply - 1] : parsed.fens[ply])
  const lastMove: [string, string] | null = variation
    ? variation.lastMove
    : lineView?.last
      ? [lineView.last.from, lineView.last.to]
      : retry
      ? ply > 1
        ? [parsed.moves[ply - 2].from, parsed.moves[ply - 2].to]
        : null
      : ply > 0
        ? [parsed.moves[ply - 1].from, parsed.moves[ply - 1].to]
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
        : !lineView && current && { square: parsed.moves[ply - 1].to, quality: current.quality }
      : null

  const h = parsed.headers
  const result = (h.Result ?? game.result) as '1-0' | '0-1' | '1/2-1/2' | '*'
  const outcome = ply === total && !variation && !retry && !lineView && result !== '*' ? { result, reason: endReason(h.Termination, fen) } : null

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
    const c = new Chess(parsed.fens[ply - 1])
    const m = playUci(c, current.bestUci)
    if (!m) return
    playMoveSound(m)
    switchOverlay({ type: 'best', variation: { fen: c.fen(), lastMove: [m.from, m.to], quality: 'best' } })
  }

  const startRetry = () => switchOverlay({ type: 'retry', phase: 'waiting' })

  const onRetryMove = async (from: string, to: string, promotion?: string) => {
    if (!current) return
    const before = parsed.fens[ply - 1]
    const c = new Chess(before)
    const m = playUci(c, from + to + (promotion ?? ''))
    if (!m) return
    playMoveSound(m)
    cancelRetry()
    const gen = retryGen.current
    const uci = uciOf(m)
    let good = uci === current.bestUci && uci !== current.uci
    if (!good && uci !== current.uci) {
      const moves = [...parsed.moves.slice(0, ply - 1).map((x) => x.uci), uci]
      let after: Score
      try {
        // a mating or stalemating retry ends the game, so the engine has no lines to score it;
        // nor does a third repetition, which is a draw
        after =
          terminalScore(c.fen()) ??
          (repetitionDraws([...parsed.fens.slice(0, ply), c.fen()])[ply] ? { cp: 0 } : null) ??
          (await sharedEngine().search(c.fen(), { depth: 12, history: { startFen: parsed.startFen, moves } })).lines[0]?.score ?? { cp: 0 }
      } catch {
        if (gen !== retryGen.current) return
        toast(t('review.retryFailed'), 'error')
        dispatch({ type: 'clear' })
        return
      }
      // the user moved on (or moved again) while the engine was thinking
      if (gen !== retryGen.current) return
      const beforePos = { fen: before, score: positionScore(review!, ply - 1), lines: positionLinesFor(review!, ply - 1, current.bestUci) }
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

  return (
    <BoardLayout
      above={review ? <EvalStrip score={score} orientation={orientation} /> : undefined}
      top={orientation === 'white' ? bar('b') : bar('w')}
      bottom={orientation === 'white' ? bar('w') : bar('b')}
      evalBar={review ? <EvalBar score={score} orientation={orientation} /> : undefined}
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
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <ChartLineUp size={20} weight="bold" className="text-accent" />
            <h1 className="text-lg font-extrabold">{t('review.title')}</h1>
            <button className="btn btn-ghost btn-icon ml-auto -mr-2" onClick={flip} aria-label={t('common.flip')}>
              <ArrowsDownUp size={20} weight="bold" />
            </button>
          </div>

          {!review ? (
            <Analyzing progress={progress} failed={engineFailed} />
          ) : mode === 'summary' ? (
            <Summary
              game={game}
              whiteName={whiteName}
              blackName={blackName}
              moves={review.moves}
              accuracy={review.accuracy}
              userColor={userColor}
              onStart={() => {
                setMode('moves')
                goto(1)
              }}
              curve={review.curve}
              ply={ply}
              onSelect={(p) => {
                setMode('moves')
                goto(p)
              }}
              keyMoments={keyMoments}
              startFen={parsed.startFen}
              onExport={exportPgn}
              onReanalyze={reanalyze}
              onVideo={canExportVideo() ? () => setVideoOpen(true) : undefined}
            />
          ) : (
            <>
              <Coach
                move={current}
                why={why}
                retry={retry}
                variation={!!variation && !retry}
                onBest={showBest}
                onRetry={retryable ? startRetry : undefined}
              />
              {!variation && !retry && (
                <EngineLines
                  fen={parsed.fens[ply]}
                  lines={positionLines}
                  missing={!review.lines}
                  picked={lineArrow}
                  step={lineStep}
                  onPick={(i) => switchOverlay({ type: 'pick', index: i })}
                  onStep={stepLine}
                />
              )}
              <div className="px-3 pt-3">
                <EvalGraph curve={review.curve} moves={review.moves} ply={ply} onSelect={goto} startFen={parsed.startFen} height={64} />
              </div>
              {keyMoments.length > 0 && (
                <div className="flex items-center gap-2 px-3 pt-2 text-sm">
                  <span className="font-semibold text-fg-3">{t('review.keyMoments')}</span>
                  <button
                    className="btn btn-ghost btn-icon ml-auto"
                    aria-label={t('review.prevKey')}
                    title={t('review.prevKey')}
                    disabled={!keyMoments.some((m) => m.ply < ply)}
                    onClick={() => goto([...keyMoments].reverse().find((m) => m.ply < ply)!.ply)}
                  >
                    <CaretLeft size={18} weight="bold" />
                  </button>
                  <button
                    className="btn btn-ghost btn-icon"
                    aria-label={t('review.nextKey')}
                    title={t('review.nextKey')}
                    disabled={!keyMoments.some((m) => m.ply > ply)}
                    onClick={() => goto(keyMoments.find((m) => m.ply > ply)!.ply)}
                  >
                    <CaretRight size={18} weight="bold" />
                  </button>
                </div>
              )}
              <MoveList
                sans={sans}
                ply={ply}
                onSelect={goto}
                qualities={qualities}
                {...moveNumbering(parsed.startFen)}
                className="min-h-[140px] flex-1 py-2"
              />
            </>
          )}

          <MoveNav
            ply={ply}
            total={total}
            goto={goto}
            iconSize={22}
            titled
            next={
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (mode === 'summary' && review) {
                    setMode('moves')
                    goto(Math.max(ply, 1))
                  } else goto(ply + 1)
                }}
                aria-label={t('review.next')}
                disabled={!review}
              >
                <CaretRight size={24} weight="bold" />
              </button>
            }
            extra={
              <NavButton titled label={t('nav.analysis')} onClick={() => nav(`/analysis?fen=${encodeURIComponent(fen)}`)}>
                <MagnifyingGlass size={22} weight="bold" />
              </NavButton>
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

function Analyzing({ progress, failed }: { progress: { done: number; total: number } | null; failed: boolean }) {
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
  const pct = progress ? (progress.done / Math.max(1, progress.total)) * 100 : 0
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="text-lg font-bold">{t('review.analyzing')}</div>
      <div className="h-2 w-full max-w-[260px] overflow-hidden rounded-full bg-panel-2">
        <div
          className="h-full rounded-full bg-accent"
          style={{ transform: `translateX(${pct - 100}%)`, transition: 'transform 250ms var(--ease-out)' }}
        />
      </div>
      {progress && (
        <div className="tabular text-sm text-fg-3">{t('review.progress', { n: progress.done, total: progress.total })}</div>
      )}
    </div>
  )
}
