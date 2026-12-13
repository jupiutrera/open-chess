import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ActionButton } from '../play/game/GamePanel'
import { useTranslation } from 'react-i18next'
import { Chess } from 'chess.js'
import {
  ArrowsDownUp,
  PencilSimple,
  Copy,
  UploadSimple,
  MagnifyingGlass,
  Robot,
  WarningCircle,
} from '@phosphor-icons/react'
import type { DrawShape } from '@lichess-org/chessground/draw'
import { Board } from '../../board/Board'
import { useBoardKeys } from '../../board/useBoardKeys'
import { BoardLayout } from '../../board/BoardLayout'
import { MoveList } from '../../board/MoveList'
import { EvalBar, EvalStrip } from '../../board/EvalBar'
import { uciArrow } from '../../board/shapes'
import { useGame } from '../../chess/useGame'
import { fenTurn, gameResultText, moveNumbering, normalizeFen, parseUci, positionProblem, uciLineToSan } from '../../chess/util'
import { engineName, type Score } from '../../engine/engine'
import { useAnalysis } from './useAnalysis'
import { OpeningRow, useOpeningAt } from '../openings/OpeningRow'
import { Panel, Segmented, Sheet, Toggle, toast } from '../../ui/kit'
import { BoardEditor } from './BoardEditor'
import { TablebasePanel } from './TablebasePanel'
import { EngineLine, LINE_MOVES } from './EngineLine'
import { pgnVariant } from '../variants/pgnImport'
import { MoveNav } from './MoveNav'
import { useAssist } from '../play/useAssist'
import { customStartFen } from '../play/startPosition'

const RATE_ONLY = { eval: false, threats: false, suggest: false, feedback: true, engine: false }
const RATE_OFF = { ...RATE_ONLY, feedback: false }

const SAVE_KEY = 'oc-analysis'

interface SavedAnalysis {
  startFen: string
  /** SAN moves from startFen */
  moves: string[]
  ply: number
  orientation: 'white' | 'black'
}

/** The analysis left open last time, if it is still readable. */
function loadSaved(): SavedAnalysis | null {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null') as Partial<SavedAnalysis> | null
    if (!s || typeof s.startFen !== 'string' || !Array.isArray(s.moves) || positionProblem(s.startFen)) return null
    return {
      startFen: s.startFen,
      moves: s.moves.filter((m): m is string => typeof m === 'string'),
      ply: typeof s.ply === 'number' ? s.ply : s.moves.length,
      orientation: s.orientation === 'black' ? 'black' : 'white',
    }
  } catch {
    return null
  }
}

export default function Analysis() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const game = useGame()
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [engineOn, setEngineOn] = useState(true)
  const [multipv, setMultipv] = useState(3)
  const [editing, setEditing] = useState(false)
  const [loader, setLoader] = useState(false)
  const [rateMoves, setRateMoves] = useState(true)
  const [showThreat, setShowThreat] = useState(false)
  // read once, before the save effect below overwrites it
  const [saved] = useState(loadSaved)
  const mountParams = useRef(params)

  useEffect(() => {
    const raw = params.get('fen')
    const fen = raw && normalizeFen(raw)
    const pgn = params.get('pgn')
    // a game handed over whole (from its review): its moves in SAN from `fen` or the usual start, and the move being looked at
    const line = params.get('moves')
    // the board as the sender had it; without it, the side to move sits at the bottom
    const side = params.get('orientation')
    const sent = side === 'white' || side === 'black' ? side : null
    try {
      if (pgn) {
        // this board is Stockfish's: a variant game played through as standard chess would be another game
        if (pgnVariant(pgn) !== 'standard') {
          toast(t('analysis.variantPgn'), 'error')
          return
        }
        game.loadPgn(pgn)
      } else if (fen || line) {
        const problem = fen ? positionProblem(fen) : null
        if (problem) {
          toast(t(`analysis.illegal.${problem}`), 'error')
          return
        }
        if (line) {
          game.replay(line.split(' ').filter(Boolean), fen || undefined)
          const at = Number(params.get('ply'))
          if (params.has('ply') && Number.isInteger(at)) game.goto(at)
        } else if (fen) game.reset(fen)
        setOrientation(sent ?? (!line && fen && fenTurn(fen) === 'b' ? 'black' : 'white'))
      } else if (saved && params === mountParams.current) {
        // only on arrival: a later bare /analysis link keeps the line on screen
        game.replay(saved.moves, saved.startFen)
        game.goto(saved.ply)
        setOrientation(saved.orientation)
      }
    } catch {
      toast(t('analysis.invalidFen'), 'error')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  // keep the line across navigation and reloads
  useEffect(() => {
    const state: SavedAnalysis = { startFen: game.startFen, moves: game.sans, ply: game.ply, orientation }
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state))
    } catch {
      // storage full or blocked: the analysis just isn't kept
    }
  }, [game.startFen, game.sans, game.ply, orientation])

  const opening = useOpeningAt(game.fens, game.ply)

  const { lines, depth, done } = useAnalysis(game.fen, engineOn, multipv)
  // the rating reuses these lines for the viewed position instead of searching it a second time
  // (it needs two lines to spot a "great" move, so a single-line view leaves it to search alone)
  const external = useMemo(
    () => (engineOn && multipv >= 2 ? { fen: game.fen, lines, depth, done } : undefined),
    [engineOn, multipv, game.fen, lines, depth, done],
  )

  // move quality for both sides, as in game review; the threat is the opponent's best reply if it were their move
  const assist = useMemo(() => ({ ...(rateMoves ? RATE_ONLY : RATE_OFF), threats: showThreat }), [rateMoves, showThreat])
  const rating = useAssist({ assist, fen: game.fen, moves: game.moves, ply: game.ply, rate: 'both', rateAll: true, userTurn: true, external })
  const viewedMove = game.ply > 0 ? game.moves[game.ply - 1] : undefined
  const viewedQuality = rateMoves ? rating.quality(viewedMove) : undefined
  const badge = viewedMove && viewedQuality ? { square: viewedMove.to, quality: viewedQuality } : null
  // replayed up to the viewed ply so repetitions count; the 50-move rule doesn't end an analysis
  const outcome = useMemo(() => {
    try {
      const c = new Chess(game.startFen)
      for (const m of game.moves.slice(0, game.ply)) c.move(m.san)
      return gameResultText(c, { fiftyMoves: false })
    } catch {
      return null
    }
  }, [game.startFen, game.moves, game.ply])
  // a finished position has no engine lines; show the result instead
  const liveScore = useMemo<Score | undefined>(
    () => (outcome ? (outcome.reason === 'checkmate' ? { mate: 0, cp: outcome.result === '1-0' ? 1 : -1 } : { cp: 0 }) : lines[0]?.score),
    [outcome, lines],
  )
  // `lines` is empty while the next position is searched: keep the last score so the bar doesn't flash to 0.0
  const [keptScore, setKeptScore] = useState<Score | undefined>()
  useEffect(() => {
    if (!engineOn) setKeptScore(undefined)
    else if (liveScore) setKeptScore(liveScore)
  }, [engineOn, liveScore])
  const evalScore = liveScore ?? keptScore
  const best = lines[0]
  const threat = showThreat && !outcome ? rating.threat : null
  const shapes: DrawShape[] = useMemo(() => {
    const out: DrawShape[] = []
    if (engineOn && best?.pv[0]) out.push(uciArrow(best.pv[0], 'paleBlue'))
    if (threat) out.push(uciArrow(threat, 'red'))
    return out
  }, [engineOn, best, threat])

  const flip = () => setOrientation((o) => (o === 'white' ? 'black' : 'white'))
  useBoardKeys({ ply: game.ply, total: game.moves.length, goto: game.goto, flip })

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast(t('common.copied'), 'success')
    } catch {
      toast(t('common.error'), 'error')
    }
  }

  const { blackFirst, startNumber } = moveNumbering(game.startFen)

  return (
    <>
      <BoardLayout
        above={engineOn ? <EvalStrip score={evalScore} orientation={orientation} /> : undefined}
        evalBar={engineOn ? <EvalBar score={evalScore} orientation={orientation} /> : undefined}
        board={
          <Board
            fen={game.fen}
            orientation={orientation}
            movable="both"
            lastMove={game.lastMove}
            shapes={shapes}
            badge={badge}
            outcome={outcome}
            onMove={(f, to, p) => game.move(f, to, p, true, true)}
          />
        }
        side={
          <Panel className="flex flex-col overflow-hidden lg:h-full">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <MagnifyingGlass size={20} weight="bold" className="text-fg-2" />
              <h1 className="text-lg font-extrabold">{t('analysis.title')}</h1>
              {/* where the review has it: the top corner of the panel */}
              <button className="btn btn-ghost btn-icon -mr-2 ml-auto" onClick={flip} aria-label={t('common.flip')} title={t('common.flip')}>
                <ArrowsDownUp size={20} weight="bold" />
              </button>
            </div>
            <div className="border-b border-line px-4">
              <Toggle checked={engineOn} onChange={setEngineOn} label={`${engineName(game.fen)}${engineOn && depth ? ` · ${t('review.depth', { d: depth })}` : ''}`} />
            </div>
            <div className="border-b border-line px-4">
              <Toggle checked={rateMoves} onChange={setRateMoves} label={t('play.assistOpt.feedback')} />
            </div>
            <div className="border-b border-line px-4">
              <Toggle checked={showThreat} onChange={setShowThreat} label={t('analysis.showThreat')} />
            </div>
            {engineOn && !outcome && (
              <div className="border-b border-line">
                {[0, 1, 2].slice(0, multipv).map((i) => {
                  const l = lines[i]
                  return (
                    <EngineLine
                      key={i}
                      score={l?.score}
                      sans={l ? uciLineToSan(game.fen, l.pv, LINE_MOVES) : []}
                      disabled={!l}
                      onClick={() => {
                        if (!l?.pv[0]) return
                        const { from, to, promotion } = parseUci(l.pv[0])
                        game.move(from, to, promotion, true, true)
                      }}
                    />
                  )
                })}
                <div className="flex items-center justify-between gap-3 px-3 py-1.5 text-sm text-fg-2">
                  <span>{t('analysis.lines')}</span>
                  <Segmented
                    className="w-36"
                    value={multipv}
                    onChange={setMultipv}
                    label={t('analysis.lines')}
                    options={[1, 2, 3].map((n) => ({ value: n, label: <span className="tabular">{n}</span> }))}
                  />
                </div>
              </div>
            )}
            <TablebasePanel
              fen={game.fen}
              onPlay={(uci) => {
                const { from, to, promotion } = parseUci(uci)
                game.move(from, to, promotion, true, true)
              }}
            />
            <OpeningRow opening={opening} />
            <MoveList
              sans={game.sans}
              ply={game.ply}
              onSelect={game.goto}
              qualities={rateMoves ? game.moves.map((m) => rating.quality(m)) : undefined}
              blackFirst={blackFirst}
              startNumber={startNumber}
              className="min-h-[120px] flex-1 py-1"
            />
            <MoveNav ply={game.ply} total={game.moves.length} goto={game.goto} />
            <div className="grid grid-cols-3 gap-2 border-t border-line p-2.5">
              <ActionButton icon={<PencilSimple size={20} weight="bold" />} label={t('analysis.editorShort')} onClick={() => setEditing(true)} />
              <ActionButton icon={<UploadSimple size={20} weight="bold" />} label={t('analysis.loadPgn')} onClick={() => setLoader(true)} />
              <ActionButton icon={<Copy size={20} weight="bold" />} label={t('analysis.copyPgn')} onClick={() => void copy(game.moves.length ? game.chess.pgn() : game.fen)} />
            </div>
            <div className="border-t border-line p-2.5 pt-0 lg:pt-2.5">
              <button
                className="btn w-full"
                disabled={!!outcome}
                title={outcome ? t('analysis.playOver') : undefined}
                aria-describedby={outcome ? 'play-over' : undefined}
                // the usual start position is just a normal game
                onClick={() => navigate(customStartFen(game.fen) ? `/play?fen=${encodeURIComponent(game.fen)}` : '/play')}
              >
                <Robot size={20} weight="bold" /> {t('analysis.playFromHere')}
              </button>
              {/* a board set up already mated or stalemated: say why there is nothing to play */}
              {outcome && (
                <p id="play-over" className="mt-1.5 text-center text-sm text-fg-3">
                  {t('analysis.playOver')}
                </p>
              )}
            </div>
          </Panel>
        }
      />
      <Sheet open={editing} onClose={() => setEditing(false)} title={t('analysis.editor')}>
        <BoardEditor
          initialFen={game.fen}
          onDone={(fen) => {
            setEditing(false)
            game.reset(fen)
          }}
        />
      </Sheet>
      <Loader
        open={loader}
        onClose={() => setLoader(false)}
        onFen={(fen) => {
          game.reset(fen)
          setLoader(false)
        }}
        onPgn={(pgn) => {
          game.loadPgn(pgn)
          setLoader(false)
        }}
        fen={game.fen}
        onCopyFen={() => void copy(game.fen)}
      />
    </>
  )
}

/** An error under its field, linked through aria-describedby. */
function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mb-4 flex items-start gap-1.5 text-ui text-danger">
      <WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  )
}

function Loader({
  open,
  onClose,
  onFen,
  onPgn,
  fen,
  onCopyFen,
}: {
  open: boolean
  onClose: () => void
  onFen: (f: string) => void
  onPgn: (p: string) => void
  fen: string
  onCopyFen: () => void
}) {
  const { t } = useTranslation()
  const [fenText, setFenText] = useState('')
  const [pgnText, setPgnText] = useState('')
  // the error stays next to its field until the text changes
  const [fenError, setFenError] = useState<string | null>(null)
  const [pgnError, setPgnError] = useState<string | null>(null)
  return (
    <Sheet open={open} onClose={onClose} title={t('analysis.loadPgn')}>
      <label className="mb-1.5 block text-sm font-bold text-fg-3" htmlFor="fen-in">
        FEN
      </label>
      <div className={`flex gap-2 ${fenError ? 'mb-2' : 'mb-4'}`}>
        <input
          id="fen-in"
          className="field font-mono text-sm"
          placeholder={fen}
          value={fenText}
          aria-invalid={fenError ? true : undefined}
          aria-describedby={fenError ? 'fen-err' : undefined}
          onChange={(e) => {
            setFenText(e.target.value)
            setFenError(null)
          }}
        />
        <button
          className="btn"
          onClick={() => {
            const f = normalizeFen(fenText)
            const problem = positionProblem(f)
            if (problem) {
              setFenError(t(`analysis.illegal.${problem}`))
              document.getElementById('fen-in')?.focus()
            } else onFen(f)
          }}
        >
          {t('analysis.loadFen')}
        </button>
      </div>
      {fenError && <FieldError id="fen-err">{fenError}</FieldError>}
      <button className="btn btn-ghost mb-4 -ml-2" onClick={onCopyFen}>
        <Copy size={18} /> {t('analysis.copyFen')}
      </button>
      <label className="mb-1.5 block text-sm font-bold text-fg-3" htmlFor="pgn-in">
        PGN
      </label>
      <textarea
        id="pgn-in"
        className="field min-h-32 py-2 font-mono text-sm"
        value={pgnText}
        aria-invalid={pgnError ? true : undefined}
        aria-describedby={pgnError ? 'pgn-err' : undefined}
        onChange={(e) => {
          setPgnText(e.target.value)
          setPgnError(null)
        }}
        placeholder="1. e4 e5 2. Nf3 Nc6"
      />
      {pgnError && <FieldError id="pgn-err">{pgnError}</FieldError>}
      <button
        className="btn btn-primary mt-3 w-full"
        onClick={() => {
          try {
            // this board is Stockfish's: a variant game played through as standard chess would be another game
            if (pgnVariant(pgnText) !== 'standard') {
              setPgnError(t('analysis.variantPgn'))
              document.getElementById('pgn-in')?.focus()
              return
            }
            new Chess().loadPgn(pgnText)
            onPgn(pgnText)
          } catch {
            setPgnError(t('analysis.invalidPgn'))
            document.getElementById('pgn-in')?.focus()
          }
        }}
      >
        {t('analysis.loadPgn')}
      </button>
    </Sheet>
  )
}

