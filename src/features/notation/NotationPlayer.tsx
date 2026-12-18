import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Chess } from 'chess.js'
import { Chessground } from '@lichess-org/chessground'
import type { Api } from '@lichess-org/chessground/api'
import type { Key } from '@lichess-org/chessground/types'
import { Fire, Lightning, Star } from '@phosphor-icons/react'
import { kvGet, kvSet } from '../../db/db'
import { deal, type Book, type Deal } from './deals'
import { xpAdd } from '../xp'
import { CoinDrop } from '../../ui/kit'
import { unlock } from '../achievements/achievements'
import { BoardLayout } from '../../board/BoardLayout'
import { NOTATION_LEVELS, levelMastered, nextLevel, dayStreak as dayStreakCalc } from './arcade'
import { EyeToggle, FlashLayer, LevelPicker, StreakFlame, applyCoords, pushFlash, touchGymDays, useKvBool, useRoundClock, type Flash } from './gymUi'

/**
 * Reading notation against the clock, with the same teaching loop as the sprint: pawn-only
 * rounds first, then quiet pieces, then the full algebra of captures, castles and checks.
 * A wrong move snaps back and the correct departure and arrival squares flash gold — the
 * correction lands while the misreading is still warm.
 */

let bookPromise: Promise<Book> | null = null
function loadBook(): Promise<Book> {
  if (!bookPromise) {
    bookPromise = fetch(`${import.meta.env.BASE_URL}data/book-snapshot.json`).then((r) => (r.ok ? r.json() : {}))
  }
  return bookPromise
}

type Phase = 'idle' | 'running' | 'done'

export default function NotationPlayer({ tabs }: { tabs?: ReactNode }) {
  const { t } = useTranslation()
  const [phase, setPhase] = useState<Phase>('idle')
  const [level, setLevel] = useState(1)
  const [bests, setBests] = useState<Record<number, number>>({})
  const [current, setCurrent] = useState<Deal | null>(null)
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [maxStreak, setMaxStreak] = useState(0)
  const [misses, setMisses] = useState(0)
  const [nameFlash, setNameFlash] = useState<'right' | 'wrong' | null>(null)
  const [flashes, setFlashes] = useState<Flash[]>([])
  const [newBest, setNewBest] = useState(false)
  const [dayStreak, setDayStreak] = useState(0)
  const [coords, setCoords] = useKvBool('gymCoordsNotation', true)
  const [flashCorrect, setFlashCorrect] = useKvBool('gymFlashCorrect', true)

  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const book = useRef<Book>({})
  const endStats = useRef({ score: 0, maxStreak: 0, misses: 0 })
  const phaseRef = useRef<Phase>('idle')
  const currentRef = useRef<Deal | null>(null)
  const flashCorrectRef = useRef(flashCorrect)
  phaseRef.current = phase
  currentRef.current = current
  flashCorrectRef.current = flashCorrect

  const def = NOTATION_LEVELS.find((l) => l.level === level) ?? NOTATION_LEVELS[0]
  const defRef = useRef(def)
  defRef.current = def

  useEffect(() => {
    void kvGet<Record<number, number>>('notationBests', {}).then((b) => {
      setBests(b)
      void kvGet<number>('notationPlayBest', 0).then((old) => {
        if (old && !b[3]) setBests((cur) => ({ ...cur, 3: old }))
      })
    })
    void kvGet<number>('notationLevel', 0).then((l) => {
      if (l >= 1 && l <= NOTATION_LEVELS.length) setLevel(l)
    })
    void kvGet<string[]>('gymDays', []).then((d) => setDayStreak(dayStreakCalc(d)))
    void loadBook().then((b) => (book.current = b))
  }, [])

  const levelNames = useCallback((n: number) => t(`notation.play.levels.${n}`), [t])

  const nextDeal = useCallback(() => {
    const d = deal(book.current, defRef.current.maxTier)
    if (!d) return
    const c = new Chess(d.fen)
    const side = c.turn() === 'w' ? 'white' : 'black'
    setOrientation(side)
    setCurrent(d)
    api.current?.set({
      fen: d.fen,
      orientation: side,
      turnColor: side,
      movable: { color: side, free: false, dests: legalDests(c) as never },
      lastMove: undefined,
    })
  }, [])

  const onMove = useCallback(
    (orig: string, dest: string) => {
      if (phaseRef.current !== 'running' || !currentRef.current) return
      const d = currentRef.current
      const played = `${orig}${dest}`
      const want = d.uci.slice(0, 4)
      if (played === want) {
        setScore((s) => s + 1)
        setStreak((st) => {
          const next = st + 1
          setMaxStreak((m) => Math.max(m, next))
          if (next === 15) void unlock('gym-streak-15')
          return next
        })
        pushFlash(setFlashes, dest as Key, 'right')
        setNameFlash('right')
        window.setTimeout(() => setNameFlash(null), 180)
        nextDeal()
      } else {
        // snap back to the deal, then show where the written move actually goes
        setMisses((m) => m + 1)
        setStreak(0)
        api.current?.set({ fen: d.fen, lastMove: undefined })
        if (flashCorrectRef.current) {
          pushFlash(setFlashes, want.slice(0, 2) as Key, 'correct', 900)
          pushFlash(setFlashes, want.slice(2, 4) as Key, 'correct', 900)
        }
        setNameFlash('wrong')
        window.setTimeout(() => setNameFlash(null), 300)
      }
    },
    [nextDeal],
  )

  useEffect(() => {
    if (!el.current) return
    api.current = Chessground(el.current, {
      coordinates: true,
      movable: { free: false, color: undefined },
      events: {
        move: (orig, dest) => onMove(orig, dest),
      },
    })
    return () => api.current?.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    applyCoords(el.current, coords)
  }, [coords])

  const finishRound = useCallback(() => {
    const { score: final, maxStreak: ms, misses: miss } = endStats.current
    setPhase('done')
    void xpAdd((final + ms) * 2) // reading algebra is the heavier lift — it pays double
    void unlock('gym-first-round')
    if (final >= 8 && miss === 0) void unlock('gym-perfect-run')
    if (final >= 20) void unlock('gym-score-20')
    void touchGymDays().then(({ streak: ds }) => {
      setDayStreak(ds)
      if (ds >= 3) void unlock('gym-days-3')
      if (ds >= 7) void unlock('gym-days-7')
    })
    void kvGet<Record<number, number>>('notationBests', {}).then((all) => {
      if (final > (all[level] ?? 0)) {
        const next = { ...all, [level]: final }
        setBests(next)
        setNewBest(true)
        void kvSet('notationBests', next)
      }
    })
  }, [level])

  const { msLeft, begin } = useRoundClock(phase, finishRound)

  useEffect(() => {
    endStats.current = { score, maxStreak, misses }
  }, [score, maxStreak, misses])

  const start = () => {
    setScore(0)
    setStreak(0)
    setMaxStreak(0)
    setMisses(0)
    setNewBest(false)
    setFlashes([])
    begin(60_000)
    nextDeal()
    setPhase('running')
  }

  const pickLevel = (n: number) => {
    if (phase === 'running') return
    setLevel(n)
    void kvSet('notationLevel', n)
  }

  const secs = Math.ceil(msLeft / 1000)
  const running = phase === 'running'

  // rendered twice by breakpoint — the suffix keeps testids unique in the DOM
  const hud = (suffix: string) => (
    <div className="flex items-center justify-between gap-3 px-1" data-testid={`notation-hud${suffix}`}>
      <div className="flex items-baseline gap-3">
        <span className="tabular text-2xl font-extrabold" data-testid={`notation-score${suffix}`}>
          {score}
        </span>
        <StreakFlame streak={streak} suffix={suffix} />
      </div>
      {running && current && (
        <span key={current.uci + current.epd} className={`pop text-4xl font-black tracking-tight ${nameFlash === 'right' ? 'text-accent' : nameFlash === 'wrong' ? 'text-error' : 'text-fg'}`} data-testid={`notation-san${suffix}`}>
          {current.san}
        </span>
      )}
      <span className={`tabular text-2xl font-extrabold ${secs <= 5 && running ? 'text-warn' : 'text-fg-3'}`} data-testid={`notation-timer${suffix}`}>
        {running ? secs : '—'}
      </span>
    </div>
  )

  const board = (
    <div className="relative w-full">
      <div ref={el} className="cg-wrap aspect-square w-full" />
      <FlashLayer flashes={flashes} orientation={orientation} />
      <EyeToggle on={coords} onChange={setCoords} />
      {!running && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-panel/80 backdrop-blur-[1px]">
          {phase === 'done' && (
            <>
              <p className="pop text-4xl font-black text-accent">{t('notation.play.score', { count: score })}</p>
              {(score + maxStreak) * 2 > 0 && (
                <p className="xp-land pop flex items-center gap-1.5 text-base font-extrabold text-accent" data-testid="xp-gain">
                  <span className="relative inline-flex">
                    <Lightning size={17} weight="fill" />
                    <CoinDrop />
                    <span className="xp-float" aria-hidden="true">
                      +{(score + maxStreak) * 2}
                    </span>
                  </span>{' '}
                  {t('play.xpGain', { xp: (score + maxStreak) * 2 })}
                </p>
              )}
              {maxStreak >= 3 && (
                <p className="pop flex items-center gap-1 text-lg font-extrabold text-warn">
                  <Fire size={20} weight="fill" />
                  {t('notation.bestStreak', { count: maxStreak })}
                </p>
              )}
              {newBest && <p className="pop text-lg font-extrabold text-warn">{t('notation.play.newBest')}</p>}
              {!newBest && bests[level] > 0 && <p className="text-sm text-fg-3">{t('notation.play.best', { count: bests[level] })}</p>}
              {levelMastered(bests, NOTATION_LEVELS, level) && nextLevel(bests, NOTATION_LEVELS) !== level && (
                <button className="text-sm font-bold text-accent underline" onClick={() => pickLevel(nextLevel(bests, NOTATION_LEVELS))} data-testid="notation-nextlevel">
                  {t('notation.level.tryNext', { level: nextLevel(bests, NOTATION_LEVELS), name: levelNames(nextLevel(bests, NOTATION_LEVELS)) })}
                </button>
              )}
            </>
          )}
          {phase === 'idle' && bests[level] > 0 && <p className="text-sm font-bold text-fg-2">{t('notation.play.best', { count: bests[level] })}</p>}
          <button className="btn btn-primary btn-lg" onClick={start} data-testid="notation-start">
            {phase === 'done' ? t('notation.play.again') : t('notation.play.start')}
          </button>
          {phase === 'idle' && <p className="max-w-[30ch] px-4 text-center text-sm text-fg-3">{t('notation.play.how')}</p>}
        </div>
      )}
    </div>
  )

  const side = (
    <div className="flex flex-col gap-4 px-4 pb-4 lg:px-0" data-testid="notation-panel">
      {tabs}
      <div className="hidden lg:block">{hud('-d')}</div>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-fg-3">{t('notation.level.label')}</p>
        <LevelPicker levels={NOTATION_LEVELS} names={levelNames} current={level} bests={bests} onPick={pickLevel} />
        <p className="mt-1.5 text-xs text-fg-3">{t(`notation.play.levelHelp.${def.level}`)}</p>
      </div>
      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-ui border border-line bg-raise px-3 py-2.5">
        <span className="flex items-center gap-2 text-sm font-bold text-fg">
          <Lightning size={17} weight="fill" className="text-warn" />
          {t('notation.flashCorrect')}
        </span>
        <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={flashCorrect} onChange={(e) => setFlashCorrect(e.target.checked)} data-testid="flash-correct-toggle" />
      </label>
      <div className="flex items-center justify-between rounded-ui border border-line bg-raise px-3 py-2.5 text-sm">
        <span className="flex items-center gap-1.5 font-bold text-fg-2">
          <Fire size={17} weight="fill" className={dayStreak ? 'text-warn' : 'text-fg-3'} />
          {t('notation.dayStreak', { count: dayStreak })}
        </span>
        {levelMastered(bests, NOTATION_LEVELS, level) && (
          <span className="flex items-center gap-1 font-bold text-warn">
            <Star size={15} weight="fill" />
            {t('notation.level.mastered')}
          </span>
        )}
      </div>
    </div>
  )

  return (
    <div data-testid="notation-player">
      <BoardLayout above={<div className="lg:hidden">{hud('')}</div>} board={board} side={side} />
    </div>
  )
}

function legalDests(c: Chess): Map<string, string[]> {
  const dests = new Map<string, string[]>()
  for (const m of c.moves({ verbose: true })) {
    const list = dests.get(m.from) ?? []
    list.push(m.to)
    dests.set(m.from, list)
  }
  return dests
}
