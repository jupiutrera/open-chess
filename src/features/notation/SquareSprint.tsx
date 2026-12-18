import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Chessground } from '@lichess-org/chessground'
import type { Api } from '@lichess-org/chessground/api'
import type { Key } from '@lichess-org/chessground/types'
import { Fire, Lightning, Star } from '@phosphor-icons/react'
import { kvGet, kvSet } from '../../db/db'
import { xpAdd } from '../xp'
import { CoinDrop } from '../../ui/kit'
import { unlock } from '../achievements/achievements'
import { BoardLayout } from '../../board/BoardLayout'
import { SPRINT_LEVELS, dayStreak as dayStreakCalc, levelMastered, nextLevel } from './arcade'
import { EyeToggle, FlashLayer, LevelPicker, StreakFlame, applyCoords, pushFlash, touchGymDays, useKvBool, useRoundClock, type Flash } from './gymUi'

/**
 * Board vision as an arcade round — now with the full teaching loop. The ladder runs white side,
 * black side, flipping, then blitz: sensory difficulty in that order because that is how board
 * vision actually hardens. Every level is open from the start (the player chooses where to train)
 * and mastery stars mark the path already beaten. Misses correct themselves: the wrong square
 * flashes red, the right one flashes gold, and the target stays up until it is hit — repetition
 * at the exact moment of error is the fastest learning there is.
 */

const FILES = 'abcdefgh'

function randomSquare(): string {
  return FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8))
}

type Phase = 'idle' | 'running' | 'done'

export default function SquareSprint({ tabs }: { tabs?: ReactNode }) {
  const { t } = useTranslation()
  const [phase, setPhase] = useState<Phase>('idle')
  const [level, setLevel] = useState(1)
  const [bests, setBests] = useState<Record<number, number>>({})
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [target, setTarget] = useState('')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [maxStreak, setMaxStreak] = useState(0)
  const [misses, setMisses] = useState(0)
  const [nameFlash, setNameFlash] = useState<'right' | 'wrong' | null>(null)
  const [flashes, setFlashes] = useState<Flash[]>([])
  const [newBest, setNewBest] = useState(false)
  const [dayStreak, setDayStreak] = useState(0)
  const [coords, setCoords] = useKvBool('gymCoordsSprint', false)
  const [flashCorrect, setFlashCorrect] = useKvBool('gymFlashCorrect', true)

  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const endStats = useRef({ score: 0, maxStreak: 0, misses: 0 })
  const phaseRef = useRef<Phase>('idle')
  const targetRef = useRef('')
  phaseRef.current = phase
  targetRef.current = target

  const def = SPRINT_LEVELS.find((l) => l.level === level) ?? SPRINT_LEVELS[0]

  useEffect(() => {
    void kvGet<Record<number, number>>('sprintBests', {}).then((b) => {
      setBests(b)
      // seed the ladder: a player with a pre-levels best starts where that score belongs
      void kvGet<number>('squareSprintBest', 0).then((old) => {
        if (old && !b[1]) setBests((cur) => ({ ...cur, 1: old }))
      })
    })
    void kvGet<number>('sprintLevel', 0).then((l) => {
      if (l >= 1 && l <= SPRINT_LEVELS.length) setLevel(l)
    })
    void kvGet<string[]>('gymDays', []).then((d) => setDayStreak(dayStreakCalc(d)))
  }, [])

  const levelNames = useCallback((n: number) => t(`notation.sprint.levels.${n}`), [t])

  const nextTarget = useCallback(() => {
    setTarget(randomSquare())
  }, [])

  const onPick = useCallback(
    (key: Key) => {
      if (phaseRef.current !== 'running') return
      if (key === targetRef.current) {
        setScore((s) => s + 1)
        setStreak((st) => {
          const next = st + 1
          setMaxStreak((m) => Math.max(m, next))
          if (next === 15) void unlock('gym-streak-15')
          return next
        })
        pushFlash(setFlashes, key, 'right')
        setNameFlash('right')
        window.setTimeout(() => setNameFlash(null), 180)
        nextTarget()
      } else {
        setMisses((m) => m + 1)
        setStreak(0)
        pushFlash(setFlashes, key, 'wrong')
        // the correction IS the lesson — flash where the target actually lives
        if (flashCorrect) pushFlash(setFlashes, targetRef.current as Key, 'correct', 900)
        setNameFlash('wrong')
        window.setTimeout(() => setNameFlash(null), 300)
      }
    },
    [nextTarget, flashCorrect],
  )

  useEffect(() => {
    if (!el.current) return
    api.current = Chessground(el.current, {
      fen: '8/8/8/8/8/8/8/8 w - - 0 1',
      orientation: 'white',
      // always rendered — visibility is toggled by class, chessground can't do it live
      coordinates: true,
      movable: { free: false, color: undefined },
      draggable: { enabled: false },
      selectable: { enabled: false },
      animation: { enabled: false },
    })
    return () => api.current?.destroy()
  }, [])

  useEffect(() => {
    api.current?.set({ orientation })
    applyCoords(el.current, coords)
  }, [orientation, coords])

  const finishRound = useCallback(() => {
    const { score: final, maxStreak: ms, misses: miss } = endStats.current
    setPhase('done')
    // xp pays for volume plus a streak bonus — streaks are the skill compounding
    void xpAdd(final + ms)
    void unlock('gym-first-round')
    if (final >= 8 && miss === 0) void unlock('gym-perfect-run')
    if (final >= 20) void unlock('gym-score-20')
    void touchGymDays().then(({ streak: ds }) => {
      setDayStreak(ds)
      if (ds >= 3) void unlock('gym-days-3')
      if (ds >= 7) void unlock('gym-days-7')
    })
    void kvGet<Record<number, number>>('sprintBests', {}).then((all) => {
      if (final > (all[level] ?? 0)) {
        const next = { ...all, [level]: final }
        setBests(next)
        setNewBest(true)
        void kvSet('sprintBests', next)
      }
    })
  }, [level])

  const { msLeft, begin } = useRoundClock(phase, finishRound)

  // stats for the end-of-round bookkeeping live in a ref so the clock callback never goes stale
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
    // fixed-side levels hold their orientation; the flip levels alternate every round
    if (def.sides === 'flip') setOrientation((o) => (o === 'white' ? 'black' : 'white'))
    else setOrientation(def.sides)
    begin(def.roundMs)
    nextTarget()
    setPhase('running')
  }

  const pickLevel = (n: number) => {
    if (phase === 'running') return
    setLevel(n)
    void kvSet('sprintLevel', n)
  }

  const secs = Math.ceil(msLeft / 1000)
  const running = phase === 'running'

  // rendered twice by breakpoint (mobile strip above the board, desktop panel top) — the
  // suffix keeps testids unique in the DOM
  const hud = (suffix: string) => (
    <div className="flex items-center justify-between gap-3 px-1" data-testid={`sprint-hud${suffix}`}>
      <div className="flex items-baseline gap-3">
        <span className="tabular text-2xl font-extrabold" data-testid={`sprint-score${suffix}`}>
          {score}
        </span>
        <StreakFlame streak={streak} suffix={suffix} />
      </div>
      {running && (
        <span key={target} className={`pop text-4xl font-black tracking-tight ${nameFlash === 'right' ? 'text-accent' : nameFlash === 'wrong' ? 'text-error' : 'text-fg'}`} data-testid={`sprint-target${suffix}`}>
          {target}
        </span>
      )}
      <span className={`tabular text-2xl font-extrabold ${secs <= 5 && running ? 'text-warn' : 'text-fg-3'}`} data-testid={`sprint-timer${suffix}`}>
        {running ? secs : '—'}
      </span>
    </div>
  )

  const board = (
    <div
      className="relative w-full"
      onPointerDown={(e) => {
        if (phaseRef.current !== 'running') return
        const board = el.current?.querySelector('cg-board')
        if (!board) return
        const r = board.getBoundingClientRect()
        const fx = Math.floor(((e.clientX - r.left) / r.width) * 8)
        const fy = Math.floor(((e.clientY - r.top) / r.height) * 8)
        if (fx < 0 || fx > 7 || fy < 0 || fy > 7) return
        const white = api.current?.state.orientation === 'white'
        const file = white ? fx : 7 - fx
        const rank = white ? 8 - fy : fy + 1
        onPick((FILES[file] + rank) as Key)
      }}
    >
      <div ref={el} className="cg-wrap pointer-events-none aspect-square w-full" />
      <FlashLayer flashes={flashes} orientation={orientation} />
      <EyeToggle on={coords} onChange={setCoords} />
      {!running && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-panel/80 backdrop-blur-[1px]">
          {phase === 'done' && (
            <>
              <p className="pop text-4xl font-black text-accent">{t('notation.sprint.score', { count: score })}</p>
              {score + maxStreak > 0 && (
                <p className="xp-land pop flex items-center gap-1.5 text-base font-extrabold text-accent" data-testid="xp-gain">
                  <span className="relative inline-flex">
                    <Lightning size={17} weight="fill" />
                    <CoinDrop />
                    <span className="xp-float" aria-hidden="true">
                      +{score + maxStreak}
                    </span>
                  </span>{' '}
                  {t('play.xpGain', { xp: score + maxStreak })}
                </p>
              )}
              {maxStreak >= 3 && (
                <p className="pop flex items-center gap-1 text-lg font-extrabold text-warn">
                  <Fire size={20} weight="fill" />
                  {t('notation.bestStreak', { count: maxStreak })}
                </p>
              )}
              {newBest && <p className="pop text-lg font-extrabold text-warn">{t('notation.sprint.newBest')}</p>}
              {!newBest && bests[level] > 0 && <p className="text-sm text-fg-3">{t('notation.sprint.best', { count: bests[level] })}</p>}
              {levelMastered(bests, SPRINT_LEVELS, level) && nextLevel(bests, SPRINT_LEVELS) !== level && (
                <button className="text-sm font-bold text-accent underline" onClick={() => pickLevel(nextLevel(bests, SPRINT_LEVELS))} data-testid="sprint-nextlevel">
                  {t('notation.level.tryNext', { level: nextLevel(bests, SPRINT_LEVELS), name: levelNames(nextLevel(bests, SPRINT_LEVELS)) })}
                </button>
              )}
            </>
          )}
          {phase === 'idle' && bests[level] > 0 && <p className="text-sm font-bold text-fg-2">{t('notation.sprint.best', { count: bests[level] })}</p>}
          <button className="btn btn-primary btn-lg" onClick={start} data-testid="sprint-start">
            {phase === 'done' ? t('notation.sprint.again') : t('notation.sprint.start')}
          </button>
          {phase === 'idle' && <p className="max-w-[30ch] px-4 text-center text-sm text-fg-3">{t('notation.sprint.how')}</p>}
        </div>
      )}
    </div>
  )

  const side = (
    <div className="flex flex-col gap-4 px-4 pb-4 lg:px-0" data-testid="sprint-panel">
      {tabs}
      <div className="hidden lg:block">{hud('-d')}</div>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-fg-3">{t('notation.level.label')}</p>
        <LevelPicker levels={SPRINT_LEVELS} names={levelNames} current={level} bests={bests} onPick={pickLevel} />
        <p className="mt-1.5 text-xs text-fg-3">{t(`notation.sprint.levelHelp.${def.sides}`, { secs: def.roundMs / 1000 })}</p>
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
        {levelMastered(bests, SPRINT_LEVELS, level) && (
          <span className="flex items-center gap-1 font-bold text-warn">
            <Star size={15} weight="fill" />
            {t('notation.level.mastered')}
          </span>
        )}
      </div>
    </div>
  )

  return (
    <div data-testid="square-sprint">
      <BoardLayout above={hud('')} board={board} side={side} />
    </div>
  )
}
