import { useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { useTranslation } from 'react-i18next'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { formatScore, sharedEngine, type Score } from '../../engine/engine'

const toCp = (s: Score) =>
  s.mate !== undefined ? Math.sign(s.mate) * (100000 - Math.abs(s.mate) * 100) : (s.cp ?? 0)

function pvSans(fen: string, pv: string[], n: number): string {
  const board = new Chess(fen)
  const out: string[] = []
  for (const uci of pv.slice(0, n)) {
    const m = board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), ...(uci[4] ? { promotion: uci[4] } : {}) })
    if (!m) break
    out.push(m.san)
  }
  return out.join(' ')
}

/**
 * Stockfish verdict on a puzzle attempt: the engine best line from the
 * position the learner faced, and how the move they played scores against it.
 * `mode` only changes the label ("your move" on a frozen mistake, "solution
 * move" after a solve) — the analysis itself is identical.
 */
export function AnalysePanel({ fen, userUci, mode }: { fen: string; userUci?: string; mode: 'yours' | 'solution' }) {
  const { t } = useTranslation()
  const [phase, setPhase] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle')
  const [lines, setLines] = useState<string[]>([])
  const runId = useRef(0)

  if (!fen) return null

  const within = async <T,>(p: Promise<T>): Promise<T> =>
    Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('engine timeout')), 30000))])

  const run = async () => {
    const id = ++runId.current
    setPhase('busy')
    setLines([])
    try {
      const engine = sharedEngine()
      const root = await within(engine.search(fen, { depth: 14, multipv: 3 }))
      const top = root.lines[0]
      if (!top) throw new Error('no lines')
      const moverWhite = fen.split(' ')[1] === 'w'
      const evalText = (s: Score) =>
        formatScore(moverWhite ? s : { cp: s.cp !== undefined ? -s.cp : undefined, mate: s.mate !== undefined ? -s.mate : undefined })
      const bestCp = toCp(top.score)
      const out: string[] = [
        t('lessons.analyse.bestLine', { move: pvSans(fen, top.pv, 1), eval: evalText(top.score) }),
        t('lessons.analyse.line', { line: pvSans(fen, top.pv, 8) }),
      ]
      if (userUci) {
        const board = new Chess(fen)
        const played = board.move({ from: userUci.slice(0, 2), to: userUci.slice(2, 4), ...(userUci[4] ? { promotion: userUci[4] } : {}) })
        if (played) {
          let delta = 0
          let userScore: Score = top.score
          const mine = root.lines.find((l) => l.pv[0] === userUci)
          if (mine) {
            delta = Math.abs(bestCp - toCp(mine.score))
            userScore = mine.score
          } else if (board.isCheckmate()) {
            userScore = moverWhite ? { mate: 1 } : { mate: -1 }
          } else {
            const after = await within(engine.search(board.fen(), { depth: 13, multipv: 1 }))
            if (!after.lines[0]) throw new Error('no lines')
            delta = Math.abs(bestCp - toCp(after.lines[0].score))
            userScore = after.lines[0].score
          }
          out.push(t(mode === 'yours' ? 'lessons.analyse.yours' : 'lessons.analyse.solution', { move: played.san, eval: evalText(userScore) }))
          const deltaText = (Math.round(delta) / 100).toFixed(1)
          out.push(
            t(delta <= 50 ? 'lessons.analyse.agrees' : delta <= 200 ? 'lessons.analyse.slight' : 'lessons.analyse.refuted', {
              delta: deltaText,
            }),
          )
        }
      }
      if (runId.current !== id) return
      setLines(out)
      setPhase('done')
    } catch {
      if (runId.current !== id) return
      setPhase('failed')
    }
  }

  return (
    <div className="mt-2" data-testid="analyse-panel">
      {phase === 'idle' && (
        <button type="button" className="btn btn-ghost w-full" onClick={() => void run()} data-testid="analyse-run">
          <MagnifyingGlass size={18} weight="bold" /> {t('lessons.analyse.run')}
        </button>
      )}
      {phase === 'busy' && <p className="text-sm font-semibold text-fg-2">{t('lessons.analyse.thinking')}</p>}
      {phase === 'failed' && <p className="text-sm font-semibold text-danger">{t('lessons.analyse.failed')}</p>}
      {phase === 'done' && (
        <div className="rounded-xl border border-line bg-panel-2 px-3 py-2.5" data-testid="analyse-result">
          {lines.map((line, i) => (
            <p key={i} className="text-sm font-semibold leading-snug text-fg">
              {line}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
