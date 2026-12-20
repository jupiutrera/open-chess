import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { CaretLeft, CaretRight, ArrowsDownUp, Plus, MagnifyingGlass, ArrowCounterClockwise, Trash, Brain, Pause, Play } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { BoardLayout } from '../../board/BoardLayout'
import { MoveList } from '../../board/MoveList'
import { PieceIcon } from '../../board/PieceIcon'
import { useGame } from '../../chess/useGame'
import { parseUci } from '../../chess/util'
import { Panel, Segmented, Sheet, Skeleton, focusPageHeading, toast, useOnline } from '../../ui/kit'
import { useSettings } from '../../settings'
import { latestOpening, namedContinuations, searchOpenings, type Opening } from './openingsData'
import { ExplorerError, cachedExplorer, fetchExplorer, type ExplorerDb, type ExplorerErrorKind, type ExplorerResult } from './explorerApi'
import { addLine, removeLine, setLineActive } from './repertoire'
import { StarterPacks, SuggestedLines, ImportPgnSheet } from './RepertoireContent'
import { lineMastery, weaknessOf } from './repertoireStats'
import { buildTree } from './drill'
import { measureCoverage } from './coverage'
import { lineAccuracy } from './accuracy'
import { bookMoves, prefetchBook, warmBook } from './bookCache'
import { TreePanel } from './TreePanel'
import { Chess } from 'chess.js'
import { db, type RepertoireRow } from '../../db/db'
import { fmtCompact } from '../../i18n/format'

type Tab = 'explorer' | 'repertoire' | 'tree'

export default function Openings() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<Tab>('explorer')
  const game = useGame()
  const [orientation, setOrientation] = useState<'w' | 'b'>('w')
  const [source, setSource] = useState<ExplorerDb | 'local'>('local')
  // results and errors carry the position they belong to, so a new one never shows the last one's
  const [statsFor, setStatsFor] = useState<{ key: string; data: ExplorerResult } | null>(null)
  const [errorFor, setErrorFor] = useState<{ key: string; kind: ExplorerErrorKind } | null>(null)
  const [named, setNamed] = useState<{ san: string; uci: string; opening: Opening }[]>([])
  const [opening, setOpening] = useState<Opening | undefined>()
  const [search, setSearch] = useState(false)
  const [saving, setSaving] = useState(false)
  const online = useOnline()
  const lichessToken = useSettings((s) => s.lichessToken)
  const [tokenAsk, setTokenAsk] = useState<'missing' | 'bad' | null>(null)
  // the popup explains itself once; after that the inline button reopens it, so moving on the board never nags
  const tokenAsked = useRef(false)

  useEffect(() => {
    // the latest named position up to the viewed ply; stale lookups are dropped
    let alive = true
    void latestOpening(game.fens.slice(0, game.ply + 1)).then((o) => alive && setOpening(o))
    void namedContinuations(game.fen).then((n) => alive && setNamed(n))
    return () => {
      alive = false
    }
  }, [game.fen, game.fens, game.ply])

  const statsKey = `${source}|${game.fen}`
  const remote = source !== 'local' && online
  const cached = source !== 'local' ? cachedExplorer(game.fen, source) : undefined
  const stats = cached ?? (statsFor?.key === statsKey ? statsFor.data : null)
  const statsError = errorFor?.key === statsKey ? errorFor.kind : null

  useEffect(() => {
    if (source === 'local' || !online || cachedExplorer(game.fen, source)) return
    // stepping through a line fires one request for where it stops, not one per move
    const ctrl = new AbortController()
    const key = `${source}|${game.fen}`
    const timer = setTimeout(() => {
      fetchExplorer(game.fen, source, ctrl.signal)
        .then((data) => !ctrl.signal.aborted && setStatsFor({ key, data }))
        .catch((e: unknown) => {
          if (ctrl.signal.aborted) return
          setErrorFor({ key, kind: e instanceof ExplorerError ? e.kind : 'other' })
        })
    }, 300)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [game.fen, source, online, lichessToken])

  // a refused token gets the same popup once, with the check-your-token wording
  useEffect(() => {
    if (statsError === 'unauthorized' && !tokenAsked.current) {
      tokenAsked.current = true
      setTokenAsk('bad')
    }
  }, [statsError])

  const pickSource = (next: ExplorerDb | 'local') => {
    setSource(next)
    if (next !== 'local' && !lichessToken.trim() && !tokenAsked.current) {
      tokenAsked.current = true
      setTokenAsk('missing')
    }
  }

  const play = (uci: string) => {
    const { from, to, promotion } = parseUci(uci)
    game.move(from, to, promotion, true, true)
  }

  const addToRepertoire = async () => {
    if (saving) return
    setSaving(true)
    try {
      const n = await addLine(game.sans.slice(0, game.ply), orientation)
      toast(`${t('openings.added')} (+${n})`, 'success')
    } catch {
      toast(t('common.error'), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <h1 tabIndex={-1} className="sr-only">
        {t('openings.title')}
      </h1>
      <BoardLayout
        board={
          <Board
            fen={game.fen}
            orientation={orientation}
            movable={tab === 'explorer' ? 'both' : 'none'}
            lastMove={game.lastMove}
            onMove={(f, to, p) => game.move(f, to, p, true, true)}
          />
        }
        side={
          <Panel className="flex flex-col overflow-hidden lg:h-full">
            <div className="border-b border-line p-3">
              <Segmented
                value={tab}
                onChange={setTab}
                label={t('openings.title')}
                options={[
                  { value: 'explorer', label: t('openings.explorer') },
                  { value: 'repertoire', label: t('openings.trainer') },
                  { value: 'tree', label: t('openings.tree') },
                ]}
              />
            </div>
            {tab === 'explorer' ? (
              <>
                <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    {opening ? (
                      <div className="truncate font-bold">
                        <span className="tabular text-fg-3">{opening.eco}</span> {opening.name}
                      </div>
                    ) : (
                      <div className="font-bold text-fg-3">{t('openings.title')}</div>
                    )}
                  </div>
                  <button className="btn btn-ghost btn-icon -mr-2" onClick={() => setSearch(true)} aria-label={t('openings.search')}>
                    <MagnifyingGlass size={20} weight="bold" />
                  </button>
                </div>
                <div className="border-b border-line px-3 py-2">
                  <Segmented
                    value={source}
                    onChange={pickSource}
                    label={t('openings.source')}
                    options={[
                      { value: 'local', label: <span className="text-center leading-tight">{t('openings.known')}</span> },
                      { value: 'masters', label: t('openings.masters') },
                      { value: 'lichess', label: t('openings.lichess') },
                    ]}
                  />
                </div>
                <div className="min-h-[160px] flex-1 overflow-y-auto">
                  {remote && stats ? (
                    <StatsTable stats={stats} onPlay={play} />
                  ) : remote && !statsError ? (
                    <div className="grid gap-2 p-3" aria-busy>
                      <Skeleton className="h-5 rounded-sm" />
                      <Skeleton className="h-5 rounded-sm" />
                      <Skeleton className="h-5 rounded-sm" />
                    </div>
                  ) : (
                    <>
                      {source !== 'local' && (statsError || !online) && (
                        <>
                          <p className="px-4 pt-3 text-sm text-fg-3">
                            {!online
                              ? t('openings.offlineStats')
                              : statsError === 'no-token'
                                ? t('openings.needToken')
                                : statsError === 'unauthorized'
                                  ? t('openings.badToken')
                                  : statsError === 'rate-limited'
                                    ? t('openings.rateLimited')
                                    : t('openings.explorerError')}
                          </p>
                          {online && (statsError === 'no-token' || statsError === 'unauthorized') && (
                            <div className="px-4 pt-2">
                              <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => setTokenAsk(statsError === 'unauthorized' ? 'bad' : 'missing')}
                              >
                                {statsError === 'unauthorized' ? t('openings.tokenBadButton') : t('openings.tokenButton')}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                      {named.length === 0 ? (
                        <p className="px-4 py-3 text-ui text-fg-3">{t('openings.noStats')}</p>
                      ) : (
                        <ul className="py-1">
                          {named.map((n) => (
                            <li key={n.uci}>
                              <button
                                onClick={() => play(n.uci)}
                                className="flex w-full items-baseline gap-3 px-4 py-2 text-left hover:bg-raise"
                              >
                                <span className="w-14 shrink-0 font-bold">{n.san}</span>
                                <span className="truncate text-sm text-fg-2">
                                  <span className="tabular text-fg-3">{n.opening.eco}</span> {n.opening.name}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </div>
                <MoveList sans={game.sans} ply={game.ply} onSelect={game.goto} className="max-h-28 border-t border-line py-1" />
                <div className="grid grid-cols-[auto_auto_auto_auto_1fr] gap-1.5 border-t border-line p-2.5">
                  <button className="btn btn-icon" onClick={() => game.goto(game.ply - 1)} aria-label={t('review.prev')}>
                    <CaretLeft size={20} weight="bold" />
                  </button>
                  <button className="btn btn-icon" onClick={() => game.goto(game.ply + 1)} aria-label={t('review.next')}>
                    <CaretRight size={20} weight="bold" />
                  </button>
                  <button className="btn btn-icon" onClick={() => game.reset()} aria-label={t('analysis.reset')}>
                    <ArrowCounterClockwise size={20} weight="bold" />
                  </button>
                  <button className="btn btn-icon" onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))} aria-label={t('common.flip')}>
                    <ArrowsDownUp size={20} weight="bold" />
                  </button>
                  <button className="btn btn-primary px-3 text-ui" onClick={addToRepertoire} disabled={game.ply === 0 || saving}>
                    <Plus size={18} weight="bold" /> {t('openings.addToRepertoire')}
                  </button>
                </div>
              </>
            ) : tab === 'repertoire' ? (
              <RepertoirePanel
                onShow={(line, color) => {
                  game.replay(line.split(' '))
                  setOrientation(color)
                }}
              />
            ) : (
              <TreePanel />
            )}
          </Panel>
        }
      />
      <SearchSheet
        open={search}
        onClose={() => setSearch(false)}
        onPick={(o) => {
          setSearch(false)
          game.replay(o.line.split(' '))
        }}
      />
      <LichessTokenSheet kind={tokenAsk} onClose={() => setTokenAsk(null)} />
    </>
  )
}

/** No Lichess token (or a refused one): explains the free token and takes the player to where it is pasted. */
function LichessTokenSheet({ kind, onClose }: { kind: 'missing' | 'bad' | null; onClose: () => void }) {
  const { t } = useTranslation()
  // keep the last wording while the sheet closes, so the title does not flip mid-animation
  const last = useRef<'missing' | 'bad'>('missing')
  if (kind) last.current = kind
  const bad = (kind ?? last.current) === 'bad'
  return (
    <Sheet open={kind !== null} onClose={onClose} title={t(bad ? 'openings.tokenBadTitle' : 'openings.tokenTitle')}>
      <p className="mb-3 text-fg-2 text-pretty">{t(bad ? 'openings.tokenBadBody' : 'openings.tokenBody')}</p>
      <p className="mb-4 text-sm text-fg-3">
        {t('openings.tokenGetFree')}{' '}
        <a href="https://lichess.org/account/oauth/token" target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-2">
          lichess.org/account/oauth/token
        </a>
      </p>
      <div className="flex flex-wrap gap-2">
        <button className="btn flex-1" onClick={onClose} data-autofocus>
          {t('common.later')}
        </button>
        <Link to="/settings#lichess-token" className="btn btn-primary flex-1" onClick={onClose}>
          {t('openings.tokenGoSettings')}
        </Link>
      </div>
    </Sheet>
  )
}

function StatsTable({ stats, onPlay }: { stats: ExplorerResult; onPlay: (uci: string) => void }) {
  const { t } = useTranslation()
  const total = (m: { white: number; draws: number; black: number }) => m.white + m.draws + m.black
  const fmt = (n: number) => fmtCompact(n)
  if (!stats.moves.length) return <p className="px-4 py-3 text-ui text-fg-3">{t('openings.noStats')}</p>
  return (
    <table className="w-full text-sm">
      <thead className="sticky top-0 z-(--z-sticky) bg-panel">
        <tr className="text-left text-xs text-fg-3">
          <th className="px-3 py-1.5 font-semibold">{t('openings.moves')}</th>
          <th className="px-2 py-1.5 text-right font-semibold">{t('openings.games')}</th>
          <th className="px-3 py-1.5 font-semibold" />
        </tr>
      </thead>
      <tbody>
        {stats.moves.map((m) => {
          const n = total(m)
          const w = (m.white / n) * 100
          const d = (m.draws / n) * 100
          const b = 100 - w - d
          return (
            // the row is a pointer shortcut; the SAN button is what keyboards and screen readers use
            <tr key={m.uci} onClick={() => onPlay(m.uci)} className="cursor-pointer hover:bg-raise">
              <td className="px-1 py-0.5 font-bold">
                <button
                  className="min-h-9 min-w-14 rounded-ui px-2 text-left font-bold"
                  onClick={(e) => {
                    e.stopPropagation()
                    onPlay(m.uci)
                  }}
                >
                  {m.san}
                </button>
              </td>
              <td className="tabular px-2 py-1.5 text-right text-fg-2">{fmt(n)}</td>
              <td className="w-[55%] px-3 py-1.5">
                <div className="tabular flex h-5 overflow-hidden rounded-sm text-xs font-bold leading-5" title={`${w.toFixed(0)}% / ${d.toFixed(0)}% / ${b.toFixed(0)}%`}>
                  <span className="bg-side-white text-center text-side-white-fg" style={{ width: `${w}%` }}>
                    {w >= 14 ? `${w.toFixed(0)}%` : ''}
                  </span>
                  <span className="bg-side-draw text-center text-white" style={{ width: `${d}%` }}>
                    {d >= 14 ? `${d.toFixed(0)}%` : ''}
                  </span>
                  <span className="bg-side-black text-center text-side-black-fg" style={{ width: `${b}%` }}>
                    {b >= 14 ? `${b.toFixed(0)}%` : ''}
                  </span>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function RepertoirePanel({ onShow }: { onShow: (line: string, color: 'w' | 'b') => void }) {
  const { t } = useTranslation()
  const [importOpen, setImportOpen] = useState(false)
  const rows = useLiveQuery(() => db.repertoire.filter((r) => !r.deleted).toArray(), [])
  const attempts = useLiveQuery(() => db.drillAttempts.toArray(), [])
  const now = Date.now()
  const lines = useMemo(() => {
    const m = new Map<string, { line: string; color: 'w' | 'b'; rows: NonNullable<typeof rows>; paused?: boolean }>()
    for (const r of rows ?? []) {
      const key = `${r.color}|${r.line}`
      const entry = m.get(key) ?? { line: r.line, color: r.color, rows: [] }
      entry.rows.push(r)
      entry.paused = entry.paused || !!r.inactive
      m.set(key, entry)
    }
    return [...m.values()]
  }, [rows])

  // lifetime accuracy per line from drill telemetry; positions the line was never drilled on simply do not count
  const accuracyOfLine = useMemo(() => {
    const byLine = new Map<string, number>()
    if (!attempts?.length || !rows?.length) return byLine
    const epdsOf = new Map<string, string[]>()
    for (const r of rows) {
      const k = `${r.color}|${r.line}`
      const list = epdsOf.get(k) ?? []
      list.push(r.epd)
      epdsOf.set(k, list)
    }
    for (const [k, epds] of epdsOf) {
      const acc = lineAccuracy(attempts, epds)
      if (acc.rate !== undefined && acc.attempts >= 3) byLine.set(k, acc.rate)
    }
    return byLine
  }, [attempts, rows])

  const weak = useMemo(
    () =>
      (rows ?? [])
        .map((r) => ({ r, w: weaknessOf(r) }))
        .filter((x) => x.w >= 60 && x.r.reps > 0)
        .sort((a, b) => b.w - a.w)
        .slice(0, 5),
    [rows],
  )

  // coverage: what share of what humans actually play does the repertoire answer?
  const [bookTick, setBookTick] = useState(0)
  const coverageRows = useMemo(() => rows ?? [], [rows])
  useEffect(() => {
    if (!coverageRows.length) return
    let live = true
    const oppKeys = (['w', 'b'] as const).flatMap((c) => [...buildTree(coverageRows.filter((r) => r.color === c), c).oppMoves.keys()])
    void warmBook()
      .then(() => prefetchBook(oppKeys.slice(0, 60)))
      .then(() => {
        if (live) setBookTick((x) => x + 1)
      })
    return () => {
      live = false
    }
  }, [coverageRows])
  const coverage = useMemo(() => {
    void bookTick // re-measure when the book fills
    const out = new Map<'w' | 'b', ReturnType<typeof measureCoverage>>()
    for (const c of ['w', 'b'] as const) {
      const tree = buildTree(coverageRows.filter((r) => r.color === c), c)
      if (tree.oppMoves.size) out.set(c, measureCoverage(tree, bookMoves))
    }
    return out
  }, [coverageRows, bookTick])

  if (!rows)
    return (
      <div className="grid gap-2 p-3" aria-busy>
        <Skeleton className="h-[62px] rounded-lg" />
        <Skeleton className="h-[62px] rounded-lg" />
      </div>
    )
  return (
    <div className="flex-1 overflow-y-auto p-3">
      <div className="grid gap-2">
        {(['w', 'b'] as const).map((c) => {
          const all = rows.filter((r) => r.color === c)
          const due = all.filter((r) => r.due <= now).length
          return (
            <div key={c} className="flex items-center gap-3 rounded-lg bg-panel-2 p-3">
              <PieceIcon piece="k" color={c} size={34} />
              <div className="min-w-0 flex-1">
                <div className="font-bold">{c === 'w' ? t('openings.repertoireWhite') : t('openings.repertoireBlack')}</div>
                <div className="tabular text-sm text-fg-3">
                  {t('openings.positions', { count: all.length })} · {t('openings.dueCount', { count: due })}
                </div>
                {coverage.get(c) && coverage.get(c)!.measured > 0 && (
                  <div className="tabular mt-0.5 flex items-center gap-1.5 text-xs text-fg-3">
                    <span>{t('openings.coverage', { pct: Math.round(coverage.get(c)!.share * 100) })}</span>
                    <span className="h-1 w-16 overflow-hidden rounded-full bg-line">
                      <span
                        className={`block h-full rounded-full ${coverage.get(c)!.share >= 0.8 ? 'bg-accent' : coverage.get(c)!.share >= 0.5 ? 'bg-[var(--q-inaccuracy)]' : 'bg-[var(--q-mistake)]'}`}
                        style={{ width: `${Math.round(coverage.get(c)!.share * 100)}%` }}
                      />
                    </span>
                  </div>
                )}
              </div>
              <Link to={`/openings/trainer/${c}`} className={`btn ${due ? 'btn-primary' : ''}`} aria-disabled={!all.length}>
                <Brain size={18} weight="bold" /> {t('openings.train')}
              </Link>
            </div>
          )
        })}
      </div>
      {(() => {
        const gaps = [...coverage.values()].flatMap((cov) => cov.gaps).sort((a, b) => b.share - a.share).slice(0, 3)
        if (!gaps.length) return null
        return (
          <div className="mt-4">
            <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-fg-3">{t('openings.coverageGaps')}</h2>
            <ul className="divide-y divide-line rounded-lg bg-panel-2">
              {gaps.map((g) => {
                let san = g.uci
                try {
                  const c2 = new Chess(g.epd + ' 0 1')
                  const m2 = c2.move({ from: g.uci.slice(0, 2), to: g.uci.slice(2, 4), promotion: g.uci[4] })
                  if (m2) san = m2.san
                } catch {
                  // the raw uci stands in when the move will not parse for display
                }
                return (
                  <li key={g.epd + g.uci} className="flex items-center gap-2 p-2">
                    <span className="font-mono text-sm font-bold">{san}</span>
                    <span className="min-w-0 flex-1 truncate text-xs text-fg-3">{t('openings.gapNote', { pct: Math.round(g.share * 100) })}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })()}
      {weak.length > 0 && (
        <div className="mt-4">
          <h2 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-fg-3">{t('openings.needsWork')}</h2>
          <ul className="divide-y divide-line rounded-lg bg-panel-2">
            {weak.map(({ r }) => (
              <li key={r.id}>
                <button className="flex w-full items-center gap-2 p-2 text-left hover:bg-raise" onClick={() => onShow(r.line, r.color)}>
                  <PieceIcon piece="k" color={r.color} size={16} />
                  <span className="font-mono text-sm font-bold">{r.san}</span>
                  <span className="min-w-0 flex-1 truncate text-xs text-fg-3">{r.line}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-3">
        <button className="btn w-full" onClick={() => setImportOpen(true)}>
          {t('openings.import.btn')}
        </button>
      </div>
      {lines.length === 0 ? (
        <p className="mt-4 text-ui text-fg-2">{t('openings.emptyRepertoire')}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {lines.map((l) => (
            <li key={`${l.color}${l.line}`} className={`flex items-center gap-2 py-2 ${l.paused ? 'opacity-50' : ''}`}>
              <PieceIcon piece="k" color={l.color} size={18} />
              <span className="flex shrink-0 gap-0.5" aria-label={t('openings.mastery')}>
                {[0, 1, 2, 3, 4].map((dot) => (
                  <span key={dot} className={`h-1.5 w-1.5 rounded-full ${lineMastery(l.rows) > dot ? 'bg-accent' : 'bg-line'}`} />
                ))}
              </span>
              <button className="min-w-0 flex-1 truncate text-left text-sm text-fg-2 hover:text-fg" onClick={() => onShow(l.line, l.color)}>
                {l.line}
              </button>
              {accuracyOfLine.get(`${l.color}|${l.line}`) !== undefined && (
                <span className="tabular shrink-0 rounded bg-panel-2 px-1.5 py-0.5 text-xs font-bold text-fg-2" title={t('openings.accuracyHint')}>
                  {Math.round(accuracyOfLine.get(`${l.color}|${l.line}`)! * 100)}%
                </span>
              )}
              <button
                className="btn btn-ghost btn-icon"
                aria-label={l.paused ? t('openings.activate') : t('openings.pause')}
                onClick={() => void setLineActive(l.line, l.color, !!l.paused)}
              >
                {l.paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button
                className="btn btn-ghost btn-icon"
                aria-label={t('openings.remove')}
                onClick={() => void removeWithUndo(l.line, l.color, t('openings.removed'))}
              >
                <Trash size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <StarterPacks />
      <SuggestedLines />
      <ImportPgnSheet open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  )
}

/** Removes a line at once and offers Undo, which puts back every card the removal deleted or changed. */
async function removeWithUndo(line: string, color: 'w' | 'b', message: string) {
  const before = await db.repertoire.where('color').equals(color).filter((r) => !r.deleted).toArray()
  // the row and its button are about to go
  focusPageHeading()
  await removeLine(line, color)
  toast(message, 'info', { undo: () => void restoreCards(before) })
}

async function restoreCards(before: RepertoireRow[]) {
  await db.transaction('rw', db.repertoire, async () => {
    const now = await db.repertoire.bulkGet(before.map((r) => r.id))
    const changed = before.filter((r, i) => !now[i] || now[i]!.deleted || now[i]!.updatedAt !== r.updatedAt)
    // a newer stamp so the restored cards also win over the tombstones already synced
    const stamp = Date.now()
    await db.repertoire.bulkPut(changed.map((r) => ({ ...r, updatedAt: stamp })))
  })
}

function SearchSheet({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (o: Opening) => void }) {
  const { t } = useTranslation()
  const [q, setQ] = useState('')
  const [results, setResults] = useState<Opening[]>([])
  useEffect(() => {
    // wait for a pause in typing, and drop an answer that arrives after a newer question
    let alive = true
    const timer = setTimeout(() => void searchOpenings(q).then((r) => alive && setResults(r)), 200)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [q])
  return (
    <Sheet open={open} onClose={onClose} title={t('openings.search')}>
      <label className="mb-1.5 block text-sm font-bold text-fg-2" htmlFor="opening-q">
        {t('openings.searchLabel')}
      </label>
      <input id="opening-q" data-autofocus className="field mb-3" placeholder={t('openings.searchExample')} value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="max-h-[50dvh] overflow-y-auto">
        {results.map((o) => (
          <li key={o.epd}>
            <button className="w-full rounded-ui px-2 py-2 text-left hover:bg-raise" onClick={() => onPick(o)}>
              <div className="text-ui font-semibold">
                <span className="tabular text-fg-3">{o.eco}</span> {o.name}
              </div>
              <div className="truncate text-xs text-fg-3">{o.line}</div>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
