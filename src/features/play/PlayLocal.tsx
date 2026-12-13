import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowCounterClockwise, Flag, Handshake, Timer, X } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { useBoardKeys } from '../../board/useBoardKeys'
import { BoardLayout } from '../../board/BoardLayout'
import { PlayerBar, SideAvatar, sideBar } from '../../board/PlayerBar'
import { useGame } from '../../chess/useGame'
import { useClock } from '../../chess/useClock'
import { START_FEN, capturedPieces, moveNumbering, timeoutResult } from '../../chess/util'
import { play } from '../../chess/sounds'
import type { Side } from '../../chess/types'
import { saveGame } from '../../db/games'
import { GameOverDialog, endAnnouncement, type GameEnd } from './GameOver'
import { GameAnnouncer } from '../../board/GameAnnouncer'
import { timeControl } from './timeControl'
import { readLocalSetup, rememberLocalSetup } from './localSetup'
import { useDiscardSaved } from './ReplaceSaved'
import { PeopleAvatar, SavedGameCard } from './SavedGameCard'
import { TimeControlPicker } from './TimeControlPicker'
import { ConfirmSheet, PageHeader, Panel, Sheet, Toggle, toast } from '../../ui/kit'
import { ActionButton, ActionRow, EndActions, GameHeading, GameMoves, GameNav, GameSidePanel, ResignSidesSheet } from './game/GamePanel'
import { cloneWithHistory } from './game/cloneWithHistory'
import { refocusIfLost, useGameEnd } from './game/useGameEnd'
import { useLiveGameAutosave } from './game/useLiveGameAutosave'
import { clearLiveGame, loadLiveGame, type LiveGame } from './liveGame'
import { PLAYER } from './playerName'

export default function PlayLocal() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  // the last clock and auto-flip come back on the next visit
  const [memory] = useState(readLocalSetup)
  const [saved, setSaved] = useState(() => loadLiveGame('local'))
  // a reload of a game in progress (the address says so, as in the bot game) goes back to it, not to the setup
  const [reloaded] = useState(() => (params.get('resume') ? saved : null))
  const [tcId, setTcId] = useState(() => (reloaded ? timeControl(reloaded.tc).id : memory.tc))
  const [started, setStarted] = useState(!!reloaded)
  const [autoFlip, setAutoFlip] = useState(() => (reloaded ? !!reloaded.autoFlip : memory.autoFlip))
  const pickClock = (id: string) => {
    setTcId(id)
    rememberLocalSetup({ tc: id })
  }
  const pickFlip = (v: boolean) => {
    setAutoFlip(v)
    rememberLocalSetup({ autoFlip: v })
  }
  const tc = timeControl(tcId)
  const game = useGame()
  const [flip, setFlip] = useState(false)
  // applied once the chosen time control has reset the clock
  const pendingResume = useRef<LiveGame | null>(reloaded)
  const [confirm, setConfirm] = useState<'resign' | 'draw' | null>(null)
  const [sheet, setSheet] = useState<'time' | 'replace' | null>(null)
  const { confirmDiscard, sheet: discardSheet } = useDiscardSaved()
  const heading = useRef<HTMLHeadingElement>(null)
  const playButton = useRef<HTMLButtonElement>(null)

  const { end, endRef, finish, savedId, dialog, setDialog, reset: resetEnd } = useGameEnd<GameEnd>({
    // two players at one screen: nobody to cheer for
    sound: () => 'end',
    onEnd: () => {
      clock.stop()
      // a question left open (resign?) is about a game that no longer goes on
      setConfirm(null)
    },
    save: (e) =>
      saveGame({
        source: 'local',
        chess: cloneWithHistory(game.chess),
        white: PLAYER.white,
        black: PLAYER.black,
        result: e.result,
        timeControl: tc.base ? `${tc.base}+${tc.inc}` : '-',
        termination: e.reason,
      }),
    liveKind: 'local',
    dialogDelay: 400,
  })

  const clock = useClock(tc.base, tc.inc, (side) => void finish(timeoutResult(game.chess, side)))

  useEffect(() => {
    const g = pendingResume.current
    if (!started || !g) return
    pendingResume.current = null
    game.replay(g.sans)
    if (g.clock) clock.restore(g.clock, game.chess.turn())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, tc.base])

  // the setup's button leaves with the setup: focus lands on the game's heading, not on the page
  useEffect(() => {
    if (started) heading.current?.focus({ preventScroll: true })
  }, [started])

  const begin = () => {
    setSheet(null)
    clearLiveGame('local')
    setSaved(null)
    setStarted(true)
    play('start')
  }
  // a new game takes the only slot of the unfinished one: ask first
  const start = () => (saved ? setSheet('replace') : begin())

  const resume = (g: LiveGame) => {
    pendingResume.current = g
    setTcId(timeControl(g.tc).id)
    setAutoFlip(!!g.autoFlip)
    setStarted(true)
    play('start')
  }

  // autosave after every move and when the page is hidden or left
  const autosave = useLiveGameAutosave('local', {
    position: game.liveFen,
    skip: () => !!endRef.current || !started,
    snapshot: () => {
      const sans = game.chess.history()
      return sans.length
        ? { kind: 'local', tc: tcId, autoFlip, sans, clock: clock.enabled ? { w: clock.left('w'), b: clock.left('b') } : undefined }
        : null
    },
    // read at unmount: the live game object is replaced on resume and rematch
    onLeave: () => {
      if (!endRef.current && game.chess.history().length) toast(t('play.saved'))
    },
  })
  // once there is a saved game, mark the address so a reload picks it up instead of starting over it
  const hasMoves = game.moves.length > 0
  useEffect(() => {
    if (!started || !hasMoves || endRef.current || params.get('resume')) return
    setParams(
      (p) => {
        p.set('resume', '1')
        return p
      },
      { replace: true },
    )
  }, [started, hasMoves, params, setParams, endRef])

  useEffect(() => {
    if (game.over) void finish(game.over)
  }, [game.over, finish])

  useBoardKeys({ ply: game.ply, total: game.moves.length, goto: game.goto, flip: () => setFlip((f) => !f) })

  const turn = game.turn
  const orientation = (autoFlip ? turn === 'b' : false) !== flip ? 'b' : 'w'
  const cap = useMemo(() => capturedPieces(game.fen, game.startFen), [game.fen, game.startFen])
  const numbering = useMemo(() => moveNumbering(game.startFen), [game.startFen])

  const sideName = (c: Side) => (c === 'w' ? t('common.white') : t('common.black'))
  const bar = (c: Side) => (
    <PlayerBar
      name={sideName(c)}
      {...sideBar(c, cap, clock)}
      // nothing else says whose turn it is when there is no clock
      turn={!end && game.atLive && turn === c ? t('play.toMove') : undefined}
      avatar={<SideAvatar side={c} />}
    />
  )

  if (!started) {
    const timeLabel = tcId === 'none' ? t('play.noTime') : tc.label
    return (
      <div className="mx-auto flex max-w-6xl flex-col lg:h-full">
        <PageHeader title={t('play.local')} back="/play" />
        {saved && (
          <div className="shrink-0 px-4 pb-3 lg:px-6">
            <SavedGameCard
              avatar={<PeopleAvatar />}
              title={t('play.localInProgress')}
              plies={saved.sans.length}
              tc={saved.tc}
              onContinue={() => resume(saved)}
              onDiscard={() =>
                // the saved game can't be brought back: ask first
                confirmDiscard(t('play.discardSavedLocal'), () => {
                  clearLiveGame('local')
                  setSaved(null)
                  // the notice and its button go: Play, now the one primary action, takes focus
                  refocusIfLost(() => playButton.current)
                })
              }
            />
          </div>
        )}
        {/* laid out as Play and the variants' setup: the start position, then a panel with the options */}
        <div className="flex flex-col gap-4 px-4 pb-4 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[minmax(0,1fr)] lg:gap-5 lg:px-6 lg:pb-6">
          <div className="mx-auto w-full max-w-[min(100%,45dvh)] lg:max-w-[min(100%,calc(100dvh-160px))]">
            {/* a picture of the start position: the game is played on the next screen */}
            <div className="pointer-events-none" aria-hidden inert>
              <Board fen={START_FEN} orientation="w" />
            </div>
          </div>
          <Panel className="flex flex-col lg:min-h-0 lg:overflow-hidden">
            <div className="flex shrink-0 items-center gap-3 border-b border-line p-3 lg:gap-4 lg:p-4">
              <div className="flex shrink-0 gap-1">
                <SideAvatar side="w" size={44} />
                <SideAvatar side="b" size={44} />
              </div>
              <p className="min-w-0 text-ui leading-snug text-fg-2 text-pretty">{t('play.localAbout')}</p>
            </div>
            <div className="p-3 lg:flex-1 lg:overflow-y-auto lg:p-4">
              <Toggle checked={autoFlip} onChange={pickFlip} label={t('play.autoFlip')} />
            </div>
            <div className="shrink-0 space-y-3 border-t border-line p-3 lg:p-4">
              <button className="btn w-full min-w-0 px-3" onClick={() => setSheet('time')} aria-haspopup="dialog" aria-label={`${t('play.time')}: ${timeLabel}`}>
                <Timer size={20} weight="bold" className="shrink-0 text-fg-3" />
                <span className="tabular truncate">{timeLabel}</span>
              </button>
              {/* with a game to continue, Continue is the one primary action */}
              <button ref={playButton} className={`btn btn-lg w-full ${saved ? '' : 'btn-primary'}`} onClick={start}>
                {t('play.play')}
              </button>
            </div>
          </Panel>
        </div>
        <Sheet open={sheet === 'time'} onClose={() => setSheet(null)} title={t('play.time')}>
          <div role="group" aria-label={t('play.time')}>
            <TimeControlPicker value={tcId} onChange={pickClock} onPreset={() => setSheet(null)} />
          </div>
          <button className="btn mt-4 w-full" onClick={() => setSheet(null)}>
            {t('common.close')}
          </button>
        </Sheet>
        <ConfirmSheet
          open={sheet === 'replace'}
          title={t('play.newGame')}
          body={t('play.replaceSavedLocal')}
          confirmLabel={t('play.discard')}
          onConfirm={begin}
          onCancel={() => setSheet(null)}
        />
        {discardSheet}
      </div>
    )
  }

  // from the board or typed in
  const onMove = (from: string, to: string, promotion?: string) => {
    if (endRef.current || !game.atLive) return
    const before = game.chess.turn()
    if (game.move(from, to, promotion)) clock.press(before)
  }

  const newGame = () => {
    resetEnd()
    autosave.forget()
    clearLiveGame('local')
    game.reset()
    clock.reset()
    // the board turns back to the side to move: a flip by hand belonged to the game before
    setFlip(false)
    setParams(
      (p) => {
        p.delete('resume')
        return p
      },
      { replace: true },
    )
  }

  // before both sides have moved the game is dropped without a result, back to the setup
  const canAbort = game.moves.length < 2
  // back to the setup screen, e.g. to pick another time control
  const toSetup = () => {
    newGame()
    setSaved(null)
    setStarted(false)
  }
  const abort = () => {
    toSetup()
    toast(t('play.aborted'))
  }

  const resign = (side: Side) => {
    setConfirm(null)
    if (!endRef.current) void finish({ result: side === 'w' ? '0-1' : '1-0', reason: 'resign' })
  }
  const agreeDraw = () => {
    setConfirm(null)
    if (!endRef.current) void finish({ result: '1/2-1/2', reason: 'agreement' })
  }

  return (
    <>
      <GameAnnouncer moves={game.moves} result={end ? endAnnouncement(end, undefined, t) : null} />
      <BoardLayout
        top={bar(orientation === 'w' ? 'b' : 'w')}
        bottom={bar(orientation)}
        board={
          <Board
            fen={game.fen}
            orientation={orientation}
            movable={end || !game.atLive ? 'none' : 'both'}
            outcome={end && game.atLive ? end : null}
            lastMove={game.lastMove}
            onMove={onMove}
          />
        }
        side={
          <GameSidePanel
            heading={<GameHeading title={t('play.local')} headingRef={heading} aside={tc.base > 0 && <span className="tabular shrink-0 text-sm text-fg-3">{tc.label}</span>} />}
            moves={<GameMoves sans={game.sans} ply={game.ply} onSelect={game.goto} {...numbering} ordered />}
            nav={
              <GameNav
                ply={game.ply}
                goto={game.goto}
                flip={() => setFlip((f) => !f)}
                ordered
                typing={!end ? { fen: game.liveFen, disabled: !game.atLive, onMove } : undefined}
              />
            }
            actions={
              <ActionRow cols={3} ordered note={!end && canAbort ? t('play.abortNote') : undefined}>
                {end ? (
                  <EndActions savedId={savedId} onReview={(id) => nav(`/review/${id}`)} onRematch={newGame} onNew={toSetup} />
                ) : (
                  <>
                    <ActionButton
                      icon={<ArrowCounterClockwise size={22} weight="bold" />}
                      label={t('play.undo')}
                      onClick={() => {
                        const last = game.moves[game.moves.length - 1]
                        if (last) clock.unpress(last.color)
                        game.undo(1)
                        clock.setTurn(game.chess.turn())
                      }}
                      disabled={!game.moves.length}
                      reason={t('play.reasonUndo')}
                    />
                    <ActionButton
                      icon={<Handshake size={22} weight="bold" />}
                      label={t('play.draw')}
                      onClick={() => setConfirm('draw')}
                      disabled={canAbort}
                      reason={t('play.reasonDraw')}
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
          open={dialog}
          onClose={() => setDialog(false)}
          onReview={() => savedId && nav(`/review/${savedId}`)}
          reviewReady={!!savedId}
          onRematch={newGame}
          onNew={toSetup}
        />
      )}
      <ResignSidesSheet open={confirm === 'resign'} onResign={resign} onCancel={() => setConfirm(null)} />
      <ConfirmSheet
        open={confirm === 'draw'}
        title={t('play.draw')}
        body={t('play.confirmDraw')}
        confirmLabel={t('play.acceptDraw')}
        danger={false}
        onConfirm={agreeDraw}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
