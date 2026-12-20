import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chess } from 'chess.js'
import { CaretLeft, CaretRight, Lightbulb } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { PageHeader, Panel, Segmented, Toggle } from '../../ui/kit'
import { FIND_PUZZLES, JUDGE_CASES, applyUci, formatLine, lineFens } from './data'
import { ENGINEER_CANDIDATE, engineerFen, engineerVerdict, type EngineerState } from './engineer'

type Mode = 'judge' | 'find' | 'engineer'
type Attempt = (id: string, correct: boolean) => void

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

function JudgeDrill({ onAttempt }: { onAttempt: Attempt }) {
  const { t } = useTranslation()
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const c = JUDGE_CASES[idx]
  const correctKey: string = c.verdict === 'great' ? 'sound' : c.verdict
  const options: { key: string; title: string; sub: string }[] = [
    { key: 'brilliant', title: t('brilliancy.judge.optBrilliant'), sub: t('brilliancy.judge.optBrilliantSub') },
    { key: 'sound', title: t('brilliancy.judge.optSound'), sub: t('brilliancy.judge.optSoundSub') },
    { key: 'blunder', title: t('brilliancy.judge.optBlunder'), sub: t('brilliancy.judge.optBlunderSub') },
  ]
  const highlights = new Map<string, string>([
    [c.candidate.slice(0, 2), 'hint-from'],
    [c.candidate.slice(2, 4), 'hint-to'],
  ])
  const pick = (key: string) => {
    if (picked) return
    setPicked(key)
    onAttempt(`judge-${c.id}`, key === correctKey)
  }
  return (
    <div className="flex flex-col gap-4">
      <Panel className="p-4">
        <p className="text-sm text-fg-2">{t('brilliancy.judge.prompt', { move: c.candidateSan })}</p>
        <div className="mt-3">
          <Board fen={c.fen} orientation="w" movable="none" highlights={highlights} />
        </div>
      </Panel>
      <div className="flex flex-col gap-2">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            data-testid={`judge-option-${o.key}`}
            disabled={!!picked}
            onClick={() => pick(o.key)}
            className={`btn w-full flex-col items-stretch whitespace-normal text-left ${
              picked ? (o.key === correctKey ? 'btn-primary' : o.key === picked ? 'btn-danger' : 'opacity-60') : ''
            }`}
          >
            <span className="block w-full text-left font-bold">{o.title}</span>
            <span className="block w-full text-left text-sm font-normal opacity-80">{o.sub}</span>
          </button>
        ))}
      </div>
      {picked && (
        <Panel className="p-4" data-testid="judge-reveal">
          <h2 className="text-base font-extrabold">{t(`brilliancy.judge.reveal${cap(c.verdict)}Title` as never)}</h2>
          <p className="mt-2 text-sm text-fg-2">{t(`brilliancy.judge.reveal${cap(c.verdict)}Body` as never)}</p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-fg-3">{t('brilliancy.judge.lineLabel')}</p>
          <p className="mt-1 font-mono text-sm" data-testid="judge-line">
            {formatLine(c.fen, c.line)}
          </p>
          <button
            type="button"
            data-testid="judge-next"
            className="btn btn-primary mt-4 w-full"
            onClick={() => {
              setPicked(null)
              setIdx((idx + 1) % JUDGE_CASES.length)
            }}
          >
            {t('brilliancy.nextCase')}
          </button>
        </Panel>
      )}
    </div>
  )
}

function FindDrill({ onAttempt }: { onAttempt: Attempt }) {
  const { t } = useTranslation()
  const [idx, setIdx] = useState(0)
  const [hintUsed, setHintUsed] = useState(false)
  const [firstDone, setFirstDone] = useState(false)
  const [solved, setSolved] = useState(false)
  const [wrongTo, setWrongTo] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const p = FIND_PUZZLES[idx]
  const fens = useMemo(() => lineFens(p.fen, p.line), [p])
  const fen = solved && step > 0 ? fens[step - 1] : p.fen
  const highlights = new Map<string, string>()
  if (hintUsed && !solved) highlights.set(p.solution.slice(0, 2), 'hint-from')
  if (wrongTo && !solved) highlights.set(wrongTo, 'wrong')
  const onMove = (from: string, to: string) => {
    if (solved) return
    if (from + to === p.solution) {
      setSolved(true)
      setStep(1)
      setWrongTo(null)
      onAttempt(`find-${p.id}`, !hintUsed && !firstDone)
      setFirstDone(true)
    } else {
      setWrongTo(to)
      if (!firstDone) {
        onAttempt(`find-${p.id}`, false)
        setFirstDone(true)
      }
    }
  }
  const nextPuzzle = () => {
    setIdx((idx + 1) % FIND_PUZZLES.length)
    setHintUsed(false)
    setFirstDone(false)
    setSolved(false)
    setWrongTo(null)
    setStep(0)
  }
  return (
    <div className="flex flex-col gap-4">
      <Panel className="p-4">
        <p className="text-sm text-fg-2">{t('brilliancy.find.prompt')}</p>
        <div className="mt-3">
          <Board fen={fen} orientation="w" movable={solved ? 'none' : 'w'} onMove={onMove} highlights={highlights} />
        </div>
        {!solved && (
          <>
            <p className="mt-3 min-h-5 text-sm font-semibold text-danger" aria-live="polite" data-testid="find-feedback">
              {wrongTo ? t('brilliancy.find.wrongTry') : ''}
            </p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                data-testid="find-hint"
                className="btn flex-1"
                disabled={hintUsed}
                onClick={() => setHintUsed(true)}
              >
                <Lightbulb size={18} weight="bold" aria-hidden />
                {hintUsed ? t('brilliancy.find.hintUsed') : t('brilliancy.find.hint')}
              </button>
            </div>
          </>
        )}
      </Panel>
      {solved && (
        <Panel className="border-l-4 border-accent p-4">
          <h2 className="text-base font-extrabold text-accent">{t('brilliancy.find.solvedTitle')}</h2>
          <p className="mt-2 text-sm text-fg-2">{t(`brilliancy.find.body${cap(p.bodyKey)}` as never)}</p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-fg-3">{t('brilliancy.find.lineLabel')}</p>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              className="btn btn-icon"
              aria-label={t('common.back')}
              disabled={step <= 0}
              onClick={() => setStep(step - 1)}
            >
              <CaretLeft size={18} weight="bold" aria-hidden />
            </button>
            <span className="min-w-12 text-center text-sm font-semibold tabular-nums">
              {step}/{p.line.length}
            </span>
            <button
              type="button"
              className="btn btn-icon"
              aria-label={t('common.next')}
              disabled={step >= p.line.length}
              onClick={() => setStep(step + 1)}
            >
              <CaretRight size={18} weight="bold" aria-hidden />
            </button>
            <span className="font-mono text-sm">{formatLine(p.fen, p.line.slice(0, step))}</span>
          </div>
          <button type="button" data-testid="find-next" className="btn btn-primary mt-4 w-full" onClick={nextPuzzle}>
            {t('brilliancy.find.nextPuzzle')}
          </button>
        </Panel>
      )}
    </div>
  )
}

function EngineerDrill() {
  const { t } = useTranslation()
  const [state, setState] = useState<EngineerState>({ knightGuard: true, rookGuard: false, targetPawn: true })
  const [played, setPlayed] = useState(false)
  const verdict = engineerVerdict(state)
  const baseFen = engineerFen(state)
  const fen = useMemo(() => {
    if (!played) return baseFen
    const chess = new Chess(baseFen)
    applyUci(chess, ENGINEER_CANDIDATE)
    return chess.fen()
  }, [played, baseFen])
  const highlights = new Map<string, string>()
  if (state.targetPawn && !played) {
    highlights.set('d3', 'hint-from')
    highlights.set('h7', 'hint-to')
  }
  const set = (patch: Partial<EngineerState>) => {
    setState((s) => ({ ...s, ...patch }))
    setPlayed(false)
  }
  const border =
    verdict.kind === 'blunder' ? 'border-danger' : verdict.kind === 'noTarget' ? 'border-line-strong' : 'border-accent'
  return (
    <div className="flex flex-col gap-4">
      <Panel className="p-4">
        <p className="text-sm text-fg-2">{t('brilliancy.engineer.intro')}</p>
        <div className="mt-3">
          <Board fen={fen} orientation="w" movable="none" highlights={highlights} />
        </div>
      </Panel>
      <Panel className="divide-y divide-line px-4">
        <div data-testid="engineer-toggle-knight">
          <Toggle
            checked={state.knightGuard}
            onChange={(v) => set({ knightGuard: v })}
            label={t('brilliancy.engineer.togKnight')}
            hint={t('brilliancy.engineer.togKnightHint')}
          />
        </div>
        <div data-testid="engineer-toggle-rook">
          <Toggle
            checked={state.rookGuard}
            onChange={(v) => set({ rookGuard: v })}
            label={t('brilliancy.engineer.togRook')}
            hint={t('brilliancy.engineer.togRookHint')}
          />
        </div>
        <div data-testid="engineer-toggle-pawn">
          <Toggle
            checked={state.targetPawn}
            onChange={(v) => set({ targetPawn: v })}
            label={t('brilliancy.engineer.togPawn')}
            hint={t('brilliancy.engineer.togPawnHint')}
          />
        </div>
      </Panel>
      <Panel className={`border-l-4 ${border} p-4`} data-testid="engineer-verdict">
        {played ? (
          <>
            <h2 className="text-base font-extrabold">{t('brilliancy.engineer.playedTitle', { move: 'Bxh7' })}</h2>
            <p className="mt-2 text-sm text-fg-2">{t('brilliancy.engineer.playedBody')}</p>
          </>
        ) : (
          <>
            <h2 className="text-base font-extrabold">{t(`brilliancy.engineer.verdict${cap(verdict.kind)}Title` as never)}</h2>
            <p className="mt-2 text-sm text-fg-2">{t(`brilliancy.engineer.verdict${cap(verdict.kind)}Body` as never)}</p>
          </>
        )}
      </Panel>
      <button
        type="button"
        data-testid="engineer-play"
        className="btn btn-primary w-full"
        disabled={played || verdict.kind === 'noTarget' || verdict.kind === 'blunder'}
        onClick={() => setPlayed(true)}
      >
        {verdict.kind === 'brilliant'
          ? t('brilliancy.engineer.playBrilliant', { move: 'Bxh7' })
          : t('brilliancy.engineer.playGreat', { move: 'Bxh7' })}
      </button>
      <Panel className="p-4">
        <h2 className="mb-2 text-base font-extrabold">{t('brilliancy.engineer.recipeTitle')}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">
          <li>{t('brilliancy.engineer.recipe1')}</li>
          <li>{t('brilliancy.engineer.recipe2')}</li>
          <li>{t('brilliancy.engineer.recipe3')}</li>
          <li>{t('brilliancy.engineer.recipe4')}</li>
        </ul>
      </Panel>
    </div>
  )
}

export default function BrilliancyTrainer() {
  const { t } = useTranslation()
  const [mode, setMode] = useState<Mode>('judge')
  const [score, setScore] = useState({ asked: 0, right: 0 })
  const counted = useRef<Set<string>>(new Set())
  const attempt: Attempt = (id, correct) => {
    if (counted.current.has(id)) return
    counted.current.add(id)
    setScore((s) => ({ asked: s.asked + 1, right: s.right + (correct ? 1 : 0) }))
  }
  return (
    <div className="mx-auto max-w-md pb-8">
      <PageHeader
        title={t('brilliancy.title')}
        right={
          score.asked > 0 ? (
            <span className="text-ui font-semibold tabular-nums text-fg-3">
              {t('brilliancy.score', { right: score.right, asked: score.asked })}
            </span>
          ) : undefined
        }
      />
      <div className="px-4 lg:px-6">
        <Segmented<Mode>
          value={mode}
          label={t('brilliancy.title')}
          onChange={setMode}
          options={[
            { value: 'judge', label: t('brilliancy.modeJudge') },
            { value: 'find', label: t('brilliancy.modeFind') },
            { value: 'engineer', label: t('brilliancy.modeEngineer') },
          ]}
        />
        <div className="mt-4">
          {mode === 'judge' && <JudgeDrill onAttempt={attempt} />}
          {mode === 'find' && <FindDrill onAttempt={attempt} />}
          {mode === 'engineer' && <EngineerDrill />}
        </div>
      </div>
    </div>
  )
}
