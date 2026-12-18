import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { BoardLayout } from '../../board/BoardLayout'
import { Panel, Skeleton } from '../../ui/kit'
import { recordAttempt } from './puzzlesData'
import { usePuzzle } from './usePuzzle'
import { PuzzleStatus } from './TrainerStatus'
import { CompactNext, PuzzleActions, PuzzleBoard, VisionButton } from './PuzzleBoard'
import { PuzzleWhyCard } from './PuzzleWhyCard'
import { forToday, isGoodAlternative, mistakePuzzles, verifyMistakePuzzles, type ScheduledMistake } from './mistakes'
import { unlock } from '../achievements/achievements'

/**
 * Replays the positions where the user went wrong in their reviewed games: the ones due for
 * review and the new ones by default, all of them on request.
 */
export default function PuzzleMistakes() {
  const { t, i18n } = useTranslation()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const theme = params.get('theme') ?? undefined
  // every puzzle with its schedule, for the counts; `list` is the run being practised
  const [all, setAll] = useState<ScheduledMistake[] | null>(null)
  const [list, setList] = useState<ScheduledMistake[] | null>(null)
  const [everything, setEverything] = useState(false)
  const [i, setI] = useState(0)
  const [key, setKey] = useState(0)
  const recorded = useRef<string | null>(null)

  useEffect(() => {
    void mistakePuzzles().then(verifyMistakePuzzles).then((items) => {
      const themed = theme ? items.filter((p) => p.theme === theme) : items
      const today = themed.filter(forToday)
      setAll(items)
      // nothing due: practising ahead beats an empty screen
      setList(today.length ? today : themed)
      setEverything(!today.length)
    })
  }, [])

  // a fresh object per attempt: usePuzzle restarts when the puzzle changes
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is the retry counter
  const puzzle = useMemo(() => (list?.[i] ? { ...list[i] } : null), [list, i, key])
  const pz = usePuzzle(puzzle, {
    xp: true,
    // learning mode: a wrong move freezes for study instead of snapping back unexplained
    showAnswerOnMiss: true,
    // the stored answer is one engine move; another one about as strong is right too
    acceptAlternative: (fen, uci) => (puzzle ? isGoodAlternative(fen, uci, puzzle.moves[1]) : Promise.resolve(false)),
    onDone: (solved, completed = solved) => {
      if (!puzzle || recorded.current === puzzle.id + key) return
      recorded.current = puzzle.id + key
      // the run in progress keeps its order; only the counts follow the new attempt
      void recordAttempt(puzzle, solved, 'mistakes', false, undefined, completed)
        .then(() => mistakePuzzles())
        .then((fresh) => {
          setAll(fresh)
          // mastery is the mistake book's whole point — the first conversion and the fifth are moments
          const mastered = fresh.filter((row) => row.schedule.status === 'mastered').length
          if (mastered >= 1) void unlock('first-mistake-mastered')
          if (mastered >= 5) void unlock('mistakes-5-mastered')
        })
    },
  })
  const done = pz.status === 'solved' || pz.status === 'failed'
  const counts = useMemo(() => {
    const c = { due: 0, new: 0, upcoming: 0, mastered: 0 }
    for (const p of all ?? []) c[p.schedule.status]++
    return c
  }, [all])
  const pending = counts.due + counts.new
  const last = !!list && i + 1 >= list.length
  const start = (items: ScheduledMistake[], withEverything: boolean) => {
    setList(items)
    setEverything(withEverything)
    setI(0)
    setKey((k) => k + 1)
  }

  if (list && !list.length)
    return (
      <div className="mx-auto max-w-md p-6">
        <Panel className="space-y-3 p-5">
          <h1 className="text-lg font-extrabold">{t('puzzles.mistakes')}</h1>
          <p className="text-fg-2">{t('puzzles.mistakesEmpty')}</p>
          <Link to="/games" className="btn btn-primary">
            {t('nav.games')}
          </Link>
        </Panel>
      </div>
    )

  return (
    <BoardLayout
      board={puzzle ? <PuzzleBoard key={`${puzzle.id}-${key}`} pz={pz} /> : <Skeleton className="aspect-square w-full" />}
      side={
        <Panel className="flex flex-col overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line p-4">
            <h1 className="text-lg font-extrabold">{t('puzzles.mistakes')}</h1>
            {list && (
              <span className="tabular ml-auto text-sm font-semibold text-fg-3">
                {i + 1} / {list.length}
              </span>
            )}
            {done && !last && (
              <CompactNext
                onClick={() => {
                  setI(i + 1)
                  setKey((k) => k + 1)
                }}
              />
            )}
          </div>
          {all && (
            <div className="border-b border-line px-4 py-1.5 text-sm" aria-live="polite">
              <div className="flex items-center gap-2">
                <p className="tabular min-w-0 flex-1 font-semibold text-fg-2">{t('puzzles.memoryCounts', { due: counts.due, fresh: counts.new, learned: counts.mastered })}</p>
                {everything
                  ? pending > 0 && (
                      <button className="btn btn-ghost -mr-3 shrink-0 text-sm text-accent" onClick={() => start(all.filter(forToday), false)}>
                        {t('puzzles.memoryToday')}
                      </button>
                    )
                  : (
                      <button className="btn btn-ghost -mr-3 shrink-0 text-sm text-accent" onClick={() => start(all, true)}>
                        {t('puzzles.memoryAll')}
                      </button>
                    )}
              </div>
              <p className="pb-1.5 text-fg-3">
                {everything ? t(pending ? 'puzzles.memoryAllOn' : 'puzzles.memoryAhead') : t(done && last ? 'puzzles.memoryDone' : 'puzzles.memoryHow')}
              </p>
            </div>
          )}
          {/* shorter on a phone: the review row above must not push the buttons under the tab bar */}
          <div className="flex min-h-[80px] items-center gap-3 p-4 lg:min-h-[132px]">
            <PuzzleStatus status={pz.status} color={pz.solverColor} />
            <div className="ml-auto shrink-0">
              <VisionButton />
            </div>
          </div>
          {puzzle && done && <PuzzleWhyCard puzzle={puzzle} />}
          {puzzle && (pz.shown || done) && puzzle.bestSan && (
            <p className="px-4 pb-1 text-ui font-semibold text-fg" aria-live="polite">
              {t('review.bestWas', { san: pz.shown?.san ?? puzzle.bestSan })}
            </p>
          )}
          {puzzle && (
            <p className="px-4 pb-3 text-ui text-fg-2">
              {t('puzzles.mistakeContext', { opponent: puzzle.opponent, san: puzzle.san, quality: t(`review.q.${puzzle.quality}`).toLocaleLowerCase(i18n.language) })}
            </p>
          )}
          <PuzzleActions
            pz={pz}
            solutionShows
            onRetry={() => setKey((k) => k + 1)}
          >
            <button className="btn" onClick={() => puzzle && nav(`/review/${puzzle.gameId}`)}>
              <MagnifyingGlass size={20} weight="bold" /> {t('puzzles.seeGame')}
            </button>
          </PuzzleActions>
        </Panel>
      }
    />
  )
}
