import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowCounterClockwise } from '@phosphor-icons/react'
import { BoardLayout } from '../../board/BoardLayout'
import { Panel, Skeleton } from '../../ui/kit'
import { dailyPuzzle, getPuzzleRating, nextPuzzle, noPuzzleReason, recordAttempt, themeList, triedIn, type NoPuzzleReason, type Puzzle } from './puzzlesData'
import { usePuzzle } from './usePuzzle'
import { PuzzleStatus } from './TrainerStatus'
import { AnalyzeButton, PuzzleActions, PuzzleBoard } from './PuzzleBoard'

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

  const pz = usePuzzle(puzzle, {
    onDone: async (solved) => {
      if (!puzzle || recorded.current === puzzle.id) return
      recorded.current = puzzle.id
      // the daily puzzle counts once: coming back to it later is practice
      if (daily && (await triedIn(puzzle.id, 'daily'))) return
      const before = rating ?? 0
      const after = await recordAttempt(puzzle, solved, daily ? 'daily' : theme ? 'theme' : 'rated', !daily, daily ? undefined : theme)
      if (after !== undefined) {
        setDelta(after - before)
        setRating(after)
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
              <h1 className="text-[17px] font-extrabold">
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
            </div>
          </div>

          <div className="flex min-h-[132px] items-center gap-3 p-4">
            <PuzzleStatus status={pz.status} color={pz.solverColor} />
          </div>

          {puzzle && done && (
            <p className="tabular px-4 pb-3 text-[13px] text-fg-3">
              {t('puzzles.puzzleRating', { rating: puzzle.rating })}
              {' · '}
              {themeList(puzzle.themes, t, 4)}
            </p>
          )}

          <PuzzleActions pz={pz} onNext={daily ? undefined : () => void load()} onRetry={retry}>
            <AnalyzeButton puzzle={puzzle} />
          </PuzzleActions>
        </Panel>
      }
    />
  )
}
