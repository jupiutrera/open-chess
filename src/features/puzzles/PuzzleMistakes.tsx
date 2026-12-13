import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MagnifyingGlass, Target } from '@phosphor-icons/react'
import { BoardLayout } from '../../board/BoardLayout'
import { EmptyState, Panel, Skeleton } from '../../ui/kit'
import { recordAttempt } from './puzzlesData'
import { usePuzzle } from './usePuzzle'
import { StatusBlock } from './TrainerStatus'
import { PuzzleActions, PuzzleBoard } from './PuzzleBoard'
import { forToday, isGoodAlternative, mistakePuzzles, type ScheduledMistake } from './mistakes'

/**
 * Replays the positions where the user went wrong in their reviewed games: the ones due for
 * review and the new ones by default, all of them on request.
 */
export default function PuzzleMistakes() {
  const { t, i18n } = useTranslation()
  const nav = useNavigate()
  // every puzzle with its schedule, for the counts; `list` is the run being practised
  const [all, setAll] = useState<ScheduledMistake[] | null>(null)
  const [list, setList] = useState<ScheduledMistake[] | null>(null)
  const [everything, setEverything] = useState(false)
  const [i, setI] = useState(0)
  const [key, setKey] = useState(0)
  /** puzzles of this run already recorded: only the first finish counts, a Retry never records again */
  const recorded = useRef(new Set<string>())
  /** an attempt is being stored: the counts on screen are still the ones from before it */
  const [settling, setSettling] = useState(false)

  useEffect(() => {
    void mistakePuzzles().then((items) => {
      const today = items.filter(forToday)
      setAll(items)
      // nothing due: practising ahead beats an empty screen
      setList(today.length ? today : items)
      setEverything(!today.length)
    })
  }, [])

  // a fresh object per attempt: usePuzzle restarts when the puzzle changes
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is the retry counter
  const puzzle = useMemo(() => (list?.[i] ? { ...list[i] } : null), [list, i, key])
  const pz = usePuzzle(puzzle, {
    // the stored answer is one engine move; another one about as strong is right too
    acceptAlternative: (fen, uci) => (puzzle ? isGoodAlternative(fen, uci, puzzle.moves[1]) : Promise.resolve(false)),
    onDone: (solved) => {
      if (!puzzle || recorded.current.has(puzzle.id)) return
      recorded.current.add(puzzle.id)
      // the run in progress keeps its order; only the counts follow the new attempt
      setSettling(true)
      void recordAttempt(puzzle, solved, 'mistakes', false)
        .then(() => mistakePuzzles())
        .then(setAll)
        .finally(() => setSettling(false))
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
    // a new run asks its puzzles afresh, and what they answer counts again
    recorded.current = new Set()
    setList(items)
    setEverything(withEverything)
    setI(0)
    setKey((k) => k + 1)
  }

  if (list && !list.length)
    return (
      <div className="mx-auto max-w-md p-6">
        <Panel>
          <h1 className="px-5 pt-5 text-lg font-extrabold">{t('puzzles.mistakes')}</h1>
          <EmptyState icon={<Target size={28} weight="bold" />} text={t('puzzles.mistakesEmpty')}>
            <Link to="/games" className="btn btn-primary">
              {t('nav.games')}
            </Link>
          </EmptyState>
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
                {everything ? t(pending ? 'puzzles.memoryAllOn' : 'puzzles.memoryAhead') : done && last && !settling ? (pending ? t('puzzles.memoryLeft', { count: pending }) : t('puzzles.memoryDone')) : t('puzzles.memoryHow')}
              </p>
            </div>
          )}
          <StatusBlock status={pz.status} color={pz.solverColor} />
          {puzzle && (
            <p className="px-4 pb-3 text-ui text-fg-2">
              {t('puzzles.mistakeContext', { opponent: puzzle.opponent, san: puzzle.san, quality: t(`review.q.${puzzle.quality}`).toLocaleLowerCase(i18n.language) })}
            </p>
          )}
          <PuzzleActions
            pz={pz}
            onNext={
              last
                ? () => nav('/puzzles')
                : () => {
                    setI(i + 1)
                    setKey((k) => k + 1)
                  }
            }
            nextLabel={last ? t('puzzles.more') : undefined}
            onRetry={() => setKey((k) => k + 1)}
          >
            <button className="btn" onClick={() => puzzle && nav(`/review/${puzzle.gameId}?ply=${puzzle.ply}`)}>
              <MagnifyingGlass size={20} weight="bold" /> {t('puzzles.seeGame')}
            </button>
          </PuzzleActions>
        </Panel>
      }
    />
  )
}
