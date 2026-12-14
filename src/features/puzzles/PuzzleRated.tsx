import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowCounterClockwise } from '@phosphor-icons/react'
import { BoardLayout } from '../../board/BoardLayout'
import { Panel, Skeleton } from '../../ui/kit'
import { dailyPuzzle, getPuzzleRating, nextPuzzle, noPuzzleReason, recordAttempt, themeList, triedIn, type NoPuzzleReason, type Puzzle } from './puzzlesData'
import { usePuzzle } from './usePuzzle'
import { sharedEngine } from '../../engine/engine'
import { isGoodAlternative } from './mistakes'
import { loadThemeProgress } from './curriculum'
import { PuzzleStatus } from './TrainerStatus'
import { AnalyzeButton, CompactNext, PuzzleActions, PuzzleBoard, VisionButton } from './PuzzleBoard'
import { PuzzleWhyCard } from './PuzzleWhyCard'

export default function PuzzleRated({ daily = false }: { daily?: boolean }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const theme = params.get('theme') ?? undefined
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [empty, setEmpty] = useState<NoPuzzleReason | null>(null)
  const [rating, setRating] = useState<number | null>(null)
  const [delta, setDelta] = useState<number | null>(null)
  const [key, setKey] = useState(0)
  /** the theme ('' for none) whose unplayed puzzles ran out and the user asked for played ones again */
  const [seenOk, setSeenOk] = useState<string | null>(null)
  const includeSeen = seenOk === (theme ?? '')
  const setIncludeSeen = () => setSeenOk(theme ?? '')

  // counted sessions for themed training: five puzzles is the pre-sized commitment,
  // then a soft stop — continuing starts a fresh session, never a wall
  const SESSION_SIZE = 5
  const [session, setSession] = useState({ total: 0, solved: 0 })
  const [levelUp, setLevelUp] = useState<number | null>(null)
  const levelBefore = useRef<number | null>(null)
  useEffect(() => {
    levelBefore.current = null
    setSession({ total: 0, solved: 0 })
    setLevelUp(null)
    if (theme) void loadThemeProgress().then((m) => (levelBefore.current = m.get(theme)?.level ?? 0))
  }, [theme])

  // the attempt guard: one result per puzzle shown (a puzzle served twice in a row is a new attempt)
  const recorded = useRef<string | null>(null)
  const shownId = useRef<string | null>(null)

  const load = useCallback(async () => {
    setDelta(null)
    const r = await getPuzzleRating()
    setRating(r.rating)
    let p: Puzzle | null
    if (daily) p = await dailyPuzzle()
    else {
      // not the one just shown, unless it is the only one there is
      const exclude = shownId.current ? new Set([shownId.current]) : undefined
      p = (await nextPuzzle(r.rating, { theme, includeSeen, exclude })) ?? (exclude ? await nextPuzzle(r.rating, { theme, includeSeen }) : null)
    }
    recorded.current = null
    shownId.current = p?.id ?? null
    setEmpty(p ? null : await noPuzzleReason())
    setPuzzle(p)
    setKey((k) => k + 1)
  }, [daily, theme, includeSeen])

  useEffect(() => {
    void load()
  }, [load])

  const retry = () => {
    setPuzzle((p) => (p ? { ...p } : p))
    setKey((k) => k + 1)
  }

  // many puzzles have several winning moves: an engine-verified alternative counts as solved
  const acceptAlternative = async (fen: string, uci: string) => {
    const r = await sharedEngine().search(fen, { depth: 14, multipv: 1 })
    const best = r.lines[0]?.pv[0]
    return best ? isGoodAlternative(fen, uci, best) : false
  }

  const pz = usePuzzle(puzzle, {
    xp: true,
    acceptAlternative,
    onDone: async (solved, completed = solved) => {
      if (!puzzle || recorded.current === puzzle.id) return
      recorded.current = puzzle.id
      // the daily puzzle counts once: coming back to it later is practice
      if (daily && (await triedIn(puzzle.id, 'daily'))) return
      const before = rating ?? 0
      const after = await recordAttempt(puzzle, solved, daily ? 'daily' : theme ? 'theme' : 'rated', !daily, daily ? undefined : theme, completed)
      if (after !== undefined) {
        setDelta(after - before)
        setRating(after)
      }
      if (theme) {
        setSession((ses) => ({ total: ses.total + 1, solved: ses.solved + (solved ? 1 : 0) }))
        if (solved) {
          const levelNow = (await loadThemeProgress()).get(theme)?.level ?? 0
          if (levelBefore.current !== null && levelNow > levelBefore.current) {
            setLevelUp(levelNow)
            levelBefore.current = levelNow
          }
        }
      }
    },
  })

  const done = pz.status === 'solved' || pz.status === 'failed'

  if (empty)
    return (
      <div className="mx-auto max-w-md p-6">
        <Panel className="space-y-4 p-5">
          <p className="text-fg-2">
            {empty === 'offline' ? t('puzzles.offline') : empty === 'missing' ? t('puzzles.noData') : empty === 'none' ? t('puzzles.themeEmpty') : theme ? t('puzzles.themeExhausted') : t('puzzles.exhausted')}
          </p>
          <div className="flex flex-wrap gap-2">
            {empty === 'exhausted' && !daily && (
              <button className="btn btn-primary" onClick={setIncludeSeen}>
                {t('puzzles.includePlayed')}
              </button>
            )}
            {empty === 'offline' && (
              <button className="btn btn-primary" onClick={() => void load()}>
                <ArrowCounterClockwise size={20} weight="bold" /> {t('common.retry')}
              </button>
            )}
            <button className="btn" onClick={() => nav('/puzzles')}>
              {t('common.back')}
            </button>
          </div>
        </Panel>
      </div>
    )

  return (
    <BoardLayout
      board={puzzle ? <PuzzleBoard key={key} pz={pz} /> : <Skeleton className="aspect-square w-full" />}
      side={
        <Panel className="flex flex-col overflow-hidden">
          <div className="border-b border-line p-4">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold">
                {daily ? t('puzzles.daily') : theme ? t(`themes.${theme}`, theme) : t('puzzles.rated')}
              </h1>
              {rating !== null && !daily && (
                <span className="tabular ml-auto rounded-md bg-panel-2 px-2.5 py-1 font-bold">
                  {rating}
                  {delta !== null && (
                    <span className={`ml-1.5 ${delta >= 0 ? 'text-accent' : 'text-danger'}`}>
                      {delta >= 0 ? '+' : ''}
                      {delta}
                    </span>
                  )}
                </span>
              )}
              {done && !daily && !(theme && session.total > 0 && session.total % SESSION_SIZE === 0) && <CompactNext onClick={() => void load()} />}
            </div>
          </div>

          <div className="flex min-h-[132px] items-center gap-3 p-4">
            <PuzzleStatus status={pz.status} color={pz.solverColor} />
            <div className="ml-auto shrink-0">
              <VisionButton />
            </div>
          </div>

          {puzzle && done && <PuzzleWhyCard puzzle={puzzle} />}

          {puzzle && done && (
            <p className="tabular px-4 pb-3 text-sm text-fg-3">
              {t('puzzles.puzzleRating', { rating: puzzle.rating })}
              {' · '}
              {themeList(puzzle.themes, t, 4)}
            </p>
          )}

          {theme && done && session.total > 0 && session.total % SESSION_SIZE === 0 ? (
            <div className="pop border-t border-line p-4">
              <div className="text-ui font-extrabold">{t('puzzles.sessionDone')}</div>
              <div className="tabular mt-1 text-sm text-fg-2">{t('puzzles.sessionStats', { solved: session.solved, total: session.total })}</div>
              {levelUp !== null && <div className="pop mt-1 text-sm font-bold text-accent">{t('puzzles.levelUp', { level: levelUp })}</div>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setSession({ total: 0, solved: 0 })
                    setLevelUp(null)
                    void load()
                  }}
                >
                  {t('puzzles.keepGoing')}
                </button>
                <button className="btn" onClick={() => nav('/puzzles')}>
                  {t('puzzles.backToPath')}
                </button>
              </div>
            </div>
          ) : (
            <PuzzleActions pz={pz} onRetry={retry}>
              <AnalyzeButton puzzle={puzzle} />
            </PuzzleActions>
          )}
        </Panel>
      }
    />
  )
}
