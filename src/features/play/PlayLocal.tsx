import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowCounterClockwise, Flag, Handshake, X } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { useBoardKeys } from '../../board/useBoardKeys'
import { BoardLayout } from '../../board/BoardLayout'
import { PlayerBar, SIDE_HUE, sideBar } from '../../board/PlayerBar'
import { useGame } from '../../chess/useGame'
import { useClock } from '../../chess/useClock'
import { capturedPieces, gameResultText, moveNumbering, timeoutResult } from '../../chess/util'
import { play } from '../../chess/sounds'
import type { Side } from '../../chess/types'
import { saveGame } from '../../db/games'
import { GameOverDialog, endAnnouncement, type GameEnd } from './GameOver'
import { GameAnnouncer } from '../../board/GameAnnouncer'
import { MoveInput } from '../../board/MoveInput'
import { timeControl } from './timeControl'
import { TimeControlPicker } from './TimeControlPicker'
import { ConfirmSheet, Panel, Toggle, toast } from '../../ui/kit'
import { ActionButton, ActionRow, EndActions, GameMoves, GameNav } from './game/GamePanel'
import { cloneWithHistory } from './game/cloneWithHistory'
import { useGameEnd } from './game/useGameEnd'
import { useLiveGameAutosave } from './game/useLiveGameAutosave'
import { clearLiveGame, loadLiveGame, type LiveGame } from './liveGame'
import { PLAYER } from './playerName'

export default function PlayLocal() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [tcId, setTcId] = useState('none')
  const [started, setStarted] = useState(false)
  const [autoFlip, setAutoFlip] = useState(false)
  const tc = timeControl(tcId)
  const game = useGame()
  const [flip, setFlip] = useState(false)
  const [saved, setSaved] = useState(() => loadLiveGame('local'))
  // applied once the chosen time control has reset the clock
  const pendingResume = useRef<LiveGame | null>(null)
  const [confirm, setConfirm] = useState<'resign' | 'draw' | null>(null)

  const { end, endRef, finish, savedId, dialog, setDialog, reset: resetEnd } = useGameEnd<GameEnd>({
    // two players at one screen: nobody to cheer for
    sound: () => 'end',
    onEnd: () => clock.stop(),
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
  const liveFen = game.fens[game.fens.length - 1]

  useEffect(() => {
    const g = pendingResume.current
    if (!started || !g) return
    pendingResume.current = null
    game.replay(g.sans)
    if (g.clock) clock.restore(g.clock, game.chess.turn())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, tc.base])

  const resume = (g: LiveGame) => {
    pendingResume.current = g
    setTcId(timeControl(g.tc).id)
    setAutoFlip(!!g.autoFlip)
    setStarted(true)
    play('start')
  }

  // autosave after every move and when the page is hidden or left
  const autosave = useLiveGameAutosave('local', {
    position: liveFen,
    skip: () => !!endRef.current || !started,
    snapshot: () => {
      const sans = game.chess.history()
      return sans.length
        ? { kind: 'local', tc: tcId, autoFlip, sans, clock: clock.enabled ? { w: clock.left('w'), b: clock.left('b') } : undefined }
        : null
    },
  })

  useEffect(() => {
    const r = gameResultText(game.chess)
    if (r) void finish(r)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveFen])

  useBoardKeys({ ply: game.ply, total: game.moves.length, goto: game.goto, flip: () => setFlip((f) => !f) })

  const turn = game.chess.turn()
  const orientation = (autoFlip ? turn === 'b' : false) !== flip ? 'b' : 'w'
  const cap = useMemo(() => capturedPieces(game.fen, game.startFen), [game.fen, game.startFen])
  const numbering = useMemo(() => moveNumbering(game.startFen), [game.startFen])

  const bar = (c: Side) => <PlayerBar name={c === 'w' ? t('common.white') : t('common.black')} {...sideBar(c, cap, clock)} hue={SIDE_HUE[c]} />

  if (!started) {
    return (
      <div className="mx-auto max-w-md p-4 lg:p-6">
        <h1 className="mb-4 text-[24px] font-extrabold">{t('play.local')}</h1>
        {saved && (
          <Panel className="mb-4 flex items-center gap-3 p-3">
            <div className="min-w-0 flex-1">
              <div className="font-bold">{t('play.localInProgress')}</div>
              <div className="tabular text-[13px] text-fg-3">{t('play.movesPlayed', { count: Math.ceil(saved.sans.length / 2) })}</div>
            </div>
            <button
              className="btn"
              onClick={() => {
                clearLiveGame('local')
                setSaved(null)
              }}
            >
              {t('play.discard')}
            </button>
            <button className="btn btn-primary" onClick={() => resume(saved)}>
              {t('play.continue')}
            </button>
          </Panel>
        )}
        <Panel className="space-y-4 p-4">
          <div>
            <div className="mb-1.5 text-[13px] font-bold text-fg-3">{t('play.time')}</div>
            <TimeControlPicker value={tcId} onChange={setTcId} />
          </div>
          <Toggle checked={autoFlip} onChange={setAutoFlip} label={t('play.autoFlip')} />
          <button
            className="btn btn-primary btn-lg w-full"
            onClick={() => {
              clearLiveGame('local')
              setStarted(true)
              play('start')
            }}
          >
            {t('common.start')}
          </button>
        </Panel>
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

  const decide = () => {
    const kind = confirm
    setConfirm(null)
    if (kind === 'resign') void finish({ result: turn === 'w' ? '0-1' : '1-0', reason: 'resign' })
    else if (kind === 'draw') void finish({ result: '1/2-1/2', reason: 'agreement' })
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
          <Panel className="flex flex-col lg:h-full">
            <GameMoves sans={game.sans} ply={game.ply} onSelect={game.goto} {...numbering} />
            {!end && <MoveInput fen={liveFen} disabled={!game.atLive} onMove={onMove} className="border-t border-line p-3" />}
            <GameNav ply={game.ply} goto={game.goto} flip={() => setFlip((f) => !f)} />
            <ActionRow cols={3}>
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
                  />
                  <ActionButton icon={<Handshake size={22} weight="bold" />} label={t('play.draw')} onClick={() => setConfirm('draw')} disabled={canAbort} />
                  {canAbort ? (
                    <ActionButton icon={<X size={22} weight="bold" />} label={t('play.abort')} onClick={abort} />
                  ) : (
                    <ActionButton icon={<Flag size={22} weight="bold" />} label={t('play.resign')} onClick={() => setConfirm('resign')} />
                  )}
                </>
              )}
            </ActionRow>
          </Panel>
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
      <ConfirmSheet
        open={!!confirm}
        title={confirm === 'draw' ? t('play.draw') : t('play.resign')}
        body={confirm === 'draw' ? t('play.confirmDraw') : t('play.confirmResignSide', { side: turn === 'w' ? t('common.white') : t('common.black') })}
        confirmLabel={confirm === 'draw' ? t('play.acceptDraw') : t('play.resign')}
        onConfirm={decide}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
