import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Crown, ArrowCounterClockwise, Question, Eye } from '@phosphor-icons/react'
import { QualityIcon } from '../../board/QualityIcon'
import { formatScore } from '../../engine/engine'
import { isBestLike, type MoveReview } from './classify'
import type { Explanation } from './explain'
import type { RetryPhase } from './overlay'
import { qualityText } from './qualityText'

/** The viewed move: its quality, why, and the best move or a retry. */
export function Coach({
  move,
  why,
  retry,
  variation,
  onBest,
  onRetry,
  onReveal,
  opening,
}: {
  move?: MoveReview
  /** named at the start position, where there is no move to judge yet */
  opening?: string
  why: Explanation | null
  retry: RetryPhase | null
  variation: boolean
  onBest: () => void
  onRetry?: () => void
  /** abandons the hunt and shows the verdict — the escape the blind review needs */
  onReveal?: () => void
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
  const showBestLine = !retry && move.bestSan && !isBestLike(move.quality)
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
  }
}
