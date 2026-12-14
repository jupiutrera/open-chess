import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowClockwise, Eye, X } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { PageHeader, Panel, Skeleton } from '../../ui/kit'
import { quizField, type VisionField } from '../../chess/vision'
import { loadBucket, loadIndex, puzzleStartFen, type Puzzle } from './puzzlesData'

interface QuizPos {
  fen: string
  field: VisionField
  side: 'w' | 'b'
}

const FILES = 'abcdefgh'

function readStreak(): number {
  try {
    return Math.max(0, Number(localStorage.getItem('visionStreak')) || 0)
  } catch {
    return 0
  }
}

/**
 * Vision training: the heat field stays hidden and the learner clicks the square
 * they read as hottest for the side to move. Wrong picks cost nothing; a hit
 * extends the streak. Revealing shows the field with numbers.
 */
export default function VisionTrainer() {
  const { t } = useTranslation()
  const [pos, setPos] = useState<QuizPos | null>(null)
  const [wrong, setWrong] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [streak, setStreak] = useState(readStreak)
  const pool = useRef<Puzzle[]>([])
  const poolIdx = useRef(0)

  const draw = useCallback(async () => {
    setSolved(false)
    setRevealed(false)
    setWrong([])
    const idx = await loadIndex()
    if (!idx) return
    let found: QuizPos | null = null
    for (let round = 0; round < 5 && !found; round++) {
      if (poolIdx.current >= pool.current.length) {
        const count = Math.max(1, Math.floor((idx.max - idx.min) / idx.step))
        const bucket = idx.min + Math.floor(Math.random() * count) * idx.step
        const rows = await loadBucket(bucket)
        pool.current = rows.slice()
        for (let i = pool.current.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          const tmp = pool.current[i]
          pool.current[i] = pool.current[j]
          pool.current[j] = tmp
        }
        poolIdx.current = 0
      }
      while (poolIdx.current < pool.current.length && !found) {
        const p = pool.current[poolIdx.current++]
        const fen = puzzleStartFen(p)
        const field = quizField(fen)
        if (field) found = { fen, field, side: fen.split(' ')[1] === 'b' ? 'b' : 'w' }
      }
    }
    if (found) setPos(found)
  }, [])

  useEffect(() => {
    void draw()
  }, [draw])

  const pick = (sq: string) => {
    if (!pos || solved) return
    if (sq === pos.field.argmax) {
      setSolved(true)
      const next = streak + 1
      setStreak(next)
      try {
        localStorage.setItem('visionStreak', String(next))
      } catch {
        // storage unavailable: the streak just lasts for this visit
      }
    } else if (!wrong.includes(sq)) {
      setWrong([...wrong, sq])
    }
  }

  const highlights = useMemo(() => {
    const m = new Map<string, string>()
    for (const sq of wrong) m.set(sq, 'wrong')
    return m
  }, [wrong, solved, pos])

  const feedback = solved && pos ? t('puzzles.visionQuizRight', { square: pos.field.argmax }) : wrong.length ? t('puzzles.visionQuizWrong') : ''

  return (
    <div className="mx-auto max-w-md pb-8">
      <PageHeader title={t('puzzles.visionTrainer')} />
      <div className="px-4 lg:px-6">
        <Panel className="p-4">
          <h2 className="mb-2 text-base font-extrabold">{t('puzzles.visionHowTitle')}</h2>
          <ul className="mb-4 list-disc space-y-1.5 pl-5 text-sm text-fg-2">
            <li>{t('puzzles.visionHow1')}</li>
            <li>{t('puzzles.visionHow2')}</li>
            <li>{t('puzzles.visionHow3')}</li>
          </ul>
          <p className="mb-3 text-lg font-extrabold">{pos ? t(pos.side === 'w' ? 'puzzles.visionQuizWhite' : 'puzzles.visionQuizBlack') : ''}</p>
          {pos ? (
            <div className="relative">
              <Board fen={pos.fen} orientation={pos.side} movable="none" highlights={highlights} vision={revealed || solved ? 2 : 0} />
              {!solved && !revealed && (
                <div className="absolute inset-0 z-10 grid grid-cols-8" style={{ gridTemplateRows: 'repeat(8, minmax(0, 1fr))' }}>
                  {Array.from({ length: 64 }, (_, i) => {
                    const rank = pos.side === 'w' ? 8 - Math.floor(i / 8) : Math.floor(i / 8) + 1
                    const file = pos.side === 'w' ? i % 8 : 7 - (i % 8)
                    const sq = FILES[file] + rank
                    return (
                      <button key={sq} type="button" aria-label={sq} data-testid={`vision-square-${sq}`} className="flex items-center justify-center" onClick={() => pick(sq)}>
                        {wrong.includes(sq) && <X size={22} weight="bold" className="text-danger" aria-hidden />}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ) : (
            <Skeleton className="aspect-square w-full" />
          )}
          <p className="tabular mt-3 text-sm font-semibold text-fg-2">{t('puzzles.visionQuizStreak', { streak })}</p>
          <p className="mt-1 min-h-5 text-sm font-bold" aria-live="polite">
            {feedback}
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn flex-1" disabled={!pos || revealed} onClick={() => setRevealed(true)}>
              <Eye size={18} weight="bold" /> {t('puzzles.visionQuizReveal')}
            </button>
            <button type="button" className="btn flex-1" onClick={() => void draw()}>
              <ArrowClockwise size={18} weight="bold" /> {t('puzzles.visionQuizNew')}
            </button>
          </div>
        </Panel>
      </div>
    </div>
  )
}
