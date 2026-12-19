import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Crown, ArrowCounterClockwise, Question, Eye, CaretLeft, CaretRight, Play, Pause } from '@phosphor-icons/react'
import { QualityIcon } from '../../board/QualityIcon'
import { formatScore } from '../../engine/engine'
import { isBestLike, type MoveReview } from './classify'
import type { BrilliantDetail, BrilliantLine, BrilliantMotif, Explanation } from './explain'
import type { RetryPhase } from './overlay'
import { qualityText } from './qualityText'

/** The viewed move: its quality, why, and the best move or a retry. */
export function Coach({
  move,
  why,
  brilliant,
  retry,
  variation,
  onBest,
  onRetry,
  onReveal,
  opening,
  linePicked,
  lineStep,
  onLinePly,
  onLineStep,
  onLinePlay,
  linePlaying,
}: {
  move?: MoveReview
  /** named at the start position, where there is no move to judge yet */
  opening?: string
  why: Explanation | null
  /** what makes a brilliant move brilliant — the in-depth coach panel */
  brilliant?: BrilliantDetail | null
  retry: RetryPhase | null
  variation: boolean
  onBest: () => void
  onRetry?: () => void
  /** abandons the hunt and shows the verdict — the escape the blind review needs */
  onReveal?: () => void
  /** stored-line index (0 main, 1 runner-up) the board is stepping through, if any */
  linePicked?: number | null
  /** moves of the picked line the board has played out */
  lineStep?: number
  /** play the picked line out to `ply` moves (1-based) on the board */
  onLinePly?: (index: number, ply: number) => void
  /** step the picked line one move back or forward */
  onLineStep?: (d: number) => void
  /** start or pause the step-by-step board walk of line `index` */
  onLinePlay?: (index: number) => void
  /** a line walk is auto-stepping on the board */
  linePlaying?: boolean
}) {
  const { t, i18n } = useTranslation()
  if (!move)
    return (
      <div className="border-b border-line p-4">
        <p className="font-bold">{t('review.graphStart')}</p>
        {opening && (
          <p className="mt-0.5 text-ui text-fg-2">
            {t('review.opening')}: {opening}
          </p>
        )}
      </div>
    )
  const text = coachSentence(move, retry, move.san, t)
  const whyText = why && !retry ? describeWhy(why, t, i18n.language) : null
  const brilliantLines = brilliant && !retry ? describeBrilliant(brilliant, t, i18n.language) : []
  const showBrilliant = !!brilliant && !retry && (brilliantLines.length > 0 || !!brilliant.main)
  const showBestLine = !retry && move.bestSan && !isBestLike(move.quality)
  // each SAN in the panel's lines is a chip-button: tapping it puts that move on the board,
  // and the play button walks the whole line out on the board one move at a time
  const brilliantLine = (line: BrilliantLine, index: number) => {
    const walking = !!linePlaying && linePicked === index
    const atEnd = linePicked === index && (lineStep ?? 0) >= line.plies.length
    const playLabel = walking ? t('review.linePause') : atEnd ? t('review.lineReplay') : t('review.lineWalk')
    return onLinePly ? (
      <span className="font-mono" data-testid="coach-line">
        {onLinePlay && (
          <button
            className="btn btn-ghost btn-icon mr-1 align-middle"
            aria-label={playLabel}
            title={playLabel}
            aria-pressed={walking}
            onClick={() => onLinePlay(index)}
          >
            {walking ? <Pause size={17} weight="bold" /> : <Play size={17} weight="fill" />}
          </button>
        )}
        {line.plies.map((p, j) => (
          <span key={j}>
            {j > 0 && ' '}
            {p.label && <span className="text-fg-3">{p.label} </span>}
            <button
              className={
                linePicked === index && lineStep === j + 1
                  ? 'rounded-md bg-accent px-1.5 py-1 font-bold text-white'
                  : linePicked === index && (lineStep ?? 0) > j + 1
                    ? 'rounded-md bg-panel px-1.5 py-1 font-bold text-fg ring-1 ring-line'
                    : 'rounded-md bg-panel px-1.5 py-1 text-fg-2 ring-1 ring-line hover:text-fg'
              }
              aria-pressed={linePicked === index && lineStep === j + 1}
              onClick={() => onLinePly(index, j + 1)}
            >
              {p.san}
            </button>
          </span>
        ))}
      </span>
    ) : (
      <span className="font-mono">{line.text}</span>
    )
  }
  const pickedBrilliantLine = brilliant && linePicked != null ? (linePicked === 1 ? brilliant.alt : brilliant.main) : undefined
  return (
    <div key={move.ply + (retry ?? '')} className="enter border-b border-line p-4">
      <div className="flex items-start gap-3">
        {retry === 'waiting' ? (
          <Question size={30} weight="bold" className="shrink-0 text-fg-3" />
        ) : (
          <QualityIcon quality={retry === 'right' ? 'best' : retry === 'wrong' ? 'mistake' : move.quality} size={30} />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold leading-snug" style={{ color: retry ? undefined : qualityText(move.quality) }}>
            {text}
          </p>
          {whyText && <p className="mt-0.5 text-ui text-fg">{whyText}</p>}
          {showBestLine && <p className="mt-0.5 text-ui text-fg-2">{t('review.bestWas', { san: move.bestSan })}</p>}
          {retry === 'waiting' && onReveal && (
            <button className="btn btn-ghost mt-2 -ml-2 text-sm" onClick={onReveal}>
              <Eye size={16} weight="bold" /> {t('review.reveal')}
            </button>
          )}
        </div>
        {retry !== 'waiting' && (
          <span className="tabular rounded bg-panel-2 px-2 py-1 font-mono text-sm font-bold">{formatScore(move.scoreAfter)}</span>
        )}
      </div>
      {showBrilliant && (
        <div className="mt-3 rounded-ui border border-line bg-panel-2 p-3">
          <p className="text-sm font-bold" style={{ color: qualityText(brilliant.great ? 'great' : 'brilliant') }}>
            {t(brilliant.great ? 'review.brilliant.greatTitle' : 'review.brilliant.title')}
          </p>
          {brilliantLines.length > 0 && (
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-ui text-fg">
              {brilliantLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}
          {brilliant.main && (
            <p className="mt-2 text-ui text-fg">
              <span className="font-semibold text-fg-2">{t('review.brilliant.mainLine')} </span>
              {brilliantLine(brilliant.main, 0)}
            </p>
          )}
          {brilliant.alt && (
            <p className="mt-1 text-ui text-fg">
              <span className="font-semibold text-fg-2">{t('review.brilliant.altLine', { reply: brilliant.alt.plies[0]?.san ?? '' })} </span>
              {brilliantLine(brilliant.alt, 1)}
            </p>
          )}
          {pickedBrilliantLine && onLineStep && (
            <div className="mt-2 flex items-center gap-1 text-xs text-fg-3">
              <span className="tabular" aria-live="polite">
                {t('review.lineStep', { n: lineStep ?? 0, total: pickedBrilliantLine.plies.length })}
              </span>
              {onLinePlay && linePicked != null && (
                <button
                  className="btn btn-ghost btn-icon ml-auto"
                  aria-label={
                    linePlaying
                      ? t('review.linePause')
                      : (lineStep ?? 0) >= pickedBrilliantLine.plies.length
                        ? t('review.lineReplay')
                        : t('review.lineWalk')
                  }
                  title={
                    linePlaying
                      ? t('review.linePause')
                      : (lineStep ?? 0) >= pickedBrilliantLine.plies.length
                        ? t('review.lineReplay')
                        : t('review.lineWalk')
                  }
                  aria-pressed={!!linePlaying}
                  onClick={() => onLinePlay(linePicked)}
                >
                  {linePlaying ? <Pause size={18} weight="bold" /> : <Play size={18} weight="fill" />}
                </button>
              )}
              <button
                className={`btn btn-ghost btn-icon ${onLinePlay ? '' : 'ml-auto'}`}
                aria-label={t('review.linePrev')}
                title={t('review.linePrev')}
                disabled={(lineStep ?? 0) <= 0}
                onClick={() => onLineStep(-1)}
              >
                <CaretLeft size={18} weight="bold" />
              </button>
              <button
                className="btn btn-ghost btn-icon"
                aria-label={t('review.lineNext')}
                title={t('review.lineNext')}
                disabled={(lineStep ?? 0) >= pickedBrilliantLine.plies.length}
                onClick={() => onLineStep(1)}
              >
                <CaretRight size={18} weight="bold" />
              </button>
            </div>
          )}
        </div>
      )}
      {showBestLine && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button className={`btn ${variation ? 'ring-2 ring-accent' : ''}`} onClick={onBest}>
            <Crown size={18} weight="fill" style={{ color: 'var(--q-best)' }} /> {t('review.showBest')}
          </button>
          {onRetry && (
            <button className="btn" onClick={onRetry}>
              <ArrowCounterClockwise size={18} weight="bold" /> {t('review.retry')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** The coach's headline for a move, or the retry prompt; `san` is how the move is written (or spoken). */
export function coachSentence(move: MoveReview, retry: RetryPhase | null, san: string, t: TFunction): string {
  if (retry === 'waiting') return t('review.retryPrompt')
  if (retry === 'wrong') return t('review.retryWrong')
  if (retry === 'right') return move.bestSan ? t('review.explain.best', { san: move.bestSan }) : t('review.retryRight')
  return t(`review.explain.${move.quality}`, { san })
}

/** The coach's sentence for an explanation, with pieces named as "the knight on c6" in each language. */
export function describeWhy(why: Explanation, t: TFunction, lang: string): string {
  const on = (x: { piece: string; square: string }) => t(`review.pieceOn.${x.piece}`, { square: x.square })
  switch (why.key) {
    case 'hangs':
      return t('review.why.hangs', { piece: on(why) })
    case 'allowsMate':
    case 'backRank':
      return t(`review.why.${why.key}`, { count: why.n })
    case 'missedMate':
      return t('review.why.missedMate', { count: why.n, san: why.best })
    case 'allowsFork':
    case 'missedFork':
      return t(`review.why.${why.key}`, { san: why.san, targets: new Intl.ListFormat(lang, { type: 'conjunction' }).format(why.targets.map(on)) })
    case 'allowsPin':
    case 'missedPin':
      return t(`review.why.${why.key}`, { san: why.san, pinned: on(why.pinned), behind: on(why.behind) })
    case 'trapped':
      return t('review.why.trapped', { san: why.san, piece: on(why.piece) })
    case 'losingTrade':
      return t('review.why.losingTrade')
    case 'exposesKing':
      return t('review.why.exposesKing')
    case 'weakensPawns':
      return t(`review.why.weakensPawns.${why.kind}`, { square: why.square })
    case 'punish':
      return t('review.why.punish', { san: why.san })
    case 'betterMove':
      return t(`review.why.betterMove.${why.nature}`, { san: why.san })
    case 'evalSwing':
      return t('review.why.evalSwing', { pawns: new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(why.pawns) })
  }
}

/** One follow-up motif as a coach sentence: what the stunning next move actually does. */
function describeBrilliantMotif(san: string, motif: BrilliantMotif, t: TFunction, lang: string): string {
  const on = (x: { piece: string; square: string }) => t(`review.pieceOn.${x.piece}`, { square: x.square })
  switch (motif.key) {
    case 'mate':
      return t('review.brilliant.motif.mate', { san })
    case 'fork':
      return t('review.brilliant.motif.fork', {
        san,
        targets: new Intl.ListFormat(lang, { type: 'conjunction' }).format(motif.targets.map(on)),
      })
    case 'pin':
      return t('review.brilliant.motif.pin', { san, pinned: on(motif.pinned), behind: on(motif.behind) })
    case 'discovered':
      return t('review.brilliant.motif.discovered', { san, sniper: on(motif.sniper), target: on(motif.target) })
    case 'sacrifice':
      return t('review.brilliant.motif.sacrifice', { san, piece: on(motif) })
    case 'trap':
      return t('review.why.trapped', { san, piece: on(motif.piece) })
    case 'check':
      return t('review.brilliant.motif.check', { san })
  }
}

/**
 * The in-depth coach sentences for a brilliant move: what was given up and for what,
 * the enemy king's stripped cover, a forced mate already on the board, and the
 * follow-ups that keep the brilliancy going. The lines themselves render separately.
 */
export function describeBrilliant(detail: BrilliantDetail, t: TFunction, lang: string): string[] {
  const on = (x: { piece: string; square: string }) => t(`review.pieceOn.${x.piece}`, { square: x.square })
  const out: string[] = []
  if (detail.sacrifice) {
    const s = detail.sacrifice
    const pawns = new Intl.NumberFormat(lang).format(s.netLoss)
    out.push(
      s.captured
        ? t('review.brilliant.sacrificeCapture', { piece: on(s), captured: on({ piece: s.captured, square: s.square }), pawns })
        : t('review.brilliant.sacrificePlain', { piece: on(s), pawns }),
    )
  }
  if (detail.kingCoverStripped) out.push(t('review.brilliant.kingCover'))
  if (detail.mateIn !== undefined) out.push(t('review.brilliant.mateThreat', { count: detail.mateIn }))
  for (const f of detail.followUps) out.push(describeBrilliantMotif(f.san, f.motif, t, lang))
  return out
}
