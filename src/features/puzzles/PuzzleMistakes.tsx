import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Lightbulb, Eye, ArrowRight, MagnifyingGlass, ArrowCounterClockwise } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { BoardLayout } from '../../board/BoardLayout'
import { Panel, Skeleton } from '../../ui/kit'
import { recordAttempt } from './puzzlesData'
import { usePuzzle } from './usePuzzle'
import { StatusBlock } from './PuzzleRated'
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
  const recorded = useRef<string | null>(null)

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
      if (!puzzle || recorded.current === puzzle.id + key) return
      recorded.current = puzzle.id + key
      // the run in progress keeps its order; only the counts follow the new attempt
      void recordAttempt(puzzle, solved, 'mistakes', false)
        .then(() => mistakePuzzles())
        .then(setAll)
    },
  })
  const orientation = pz.solverColor === 'w' ? 'white' : 'black'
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
          <h1 className="text-[19px] font-extrabold">{t('puzzles.mistakes')}</h1>
          <p className="text-fg-2">{t('puzzles.mistakesEmpty')}</p>
          <Link to="/games" className="btn btn-primary">
            {t('nav.games')}
          </Link>
        </Panel>
      </div>
    )

  return (
    <BoardLayout
      board={
        puzzle ? (
          <Board
            key={`${puzzle.id}-${key}`}
            fen={pz.fen}
            orientation={orientation}
            lastMove={pz.lastMove}
            highlights={pz.highlights}
            movable={pz.status === 'playing' ? orientation : 'none'}
            onMove={pz.onMove}
          />
        ) : (
          <Skeleton className="aspect-square w-full" />
        )
      }
      side={
        <Panel className="flex flex-col overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line p-4">
            <h1 className="text-[17px] font-extrabold">{t('puzzles.mistakes')}</h1>
            {list && (
              <span className="tabular ml-auto text-[13px] font-semibold text-fg-3">
                {i + 1} / {list.length}
              </span>
            )}
          </div>
          {all && (
            <div className="border-b border-line px-4 py-1.5 text-[13px]" aria-live="polite">
              <div className="flex items-center gap-2">
                <p className="tabular min-w-0 flex-1 font-semibold text-fg-2">{t('puzzles.memoryCounts', { due: counts.due, fresh: counts.new, learned: counts.mastered })}</p>
                {everything
                  ? pending > 0 && (
                      <button className="btn btn-ghost -mr-3 shrink-0 text-[13px] text-accent" onClick={() => start(all.filter(forToday), false)}>
                        {t('puzzles.memoryToday')}
                      </button>
                    )
                  : (
                      <button className="btn btn-ghost -mr-3 shrink-0 text-[13px] text-accent" onClick={() => start(all, true)}>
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
            <StatusBlock status={pz.status} color={pz.solverColor} />
          </div>
          {puzzle && (
            <p className="px-4 pb-3 text-[14px] text-fg-2">
              {t('puzzles.mistakeContext', { opponent: puzzle.opponent, san: puzzle.san, quality: t(`review.q.${puzzle.quality}`).toLocaleLowerCase(i18n.language) })}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2 border-t border-line p-3">
            {done ? (
              <>
                {!last && (
                  <button
                    className="btn btn-primary btn-lg col-span-2"
                    onClick={() => {
                      setI(i + 1)
                      setKey((k) => k + 1)
                    }}
                  >
                    {t('puzzles.next')} <ArrowRight size={20} weight="bold" />
                  </button>
                )}
                <button className="btn" onClick={() => setKey((k) => k + 1)}>
                  <ArrowCounterClockwise size={20} weight="bold" /> {t('puzzles.retry')}
                </button>
                <button className="btn" onClick={() => puzzle && nav(`/review/${puzzle.gameId}`)}>
                  <MagnifyingGlass size={20} weight="bold" /> {t('puzzles.seeGame')}
                </button>
              </>
            ) : (
              <>
                <button className="btn" onClick={pz.hint} disabled={pz.status !== 'playing'}>
                  <Lightbulb size={20} weight="bold" /> {t('puzzles.hint')}
                </button>
                <button className="btn" onClick={pz.showSolution} disabled={pz.status === 'loading'}>
                  <Eye size={20} weight="bold" /> {t('puzzles.solution')}
                </button>
              </>
            )}
          </div>
        </Panel>
      }
    />
  )
}
