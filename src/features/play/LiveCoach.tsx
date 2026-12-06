import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSettings } from '../../settings'
import type { Move } from 'chess.js'
import { QualityIcon } from '../../board/QualityIcon'
import { isBestLike, type MoveReview } from '../review/classify'
import { explainMove } from '../review/explain'
import { coachSentence, describeWhy } from '../review/Coach'
import { qualityText } from '../review/qualityText'
import type { Score } from '../../engine/engine'

export interface CoachEntry {
  review: MoveReview
  fenBefore: string
  before: Score | undefined
  line: string[] | undefined
}

/**
 * The Dr-Wolf voice inside a live game: the moment a move is graded, the coach says how it was
 * and — when it went wrong — exactly why, in principle terms ("the knight on c6 is attacked").
 * Book moves stay silent: opening theory is not a teaching moment here. Everything is reused from
 * the post-game review, so the voice and its translations are one thing, not two.
 */
export function LiveCoach({ entry }: { entry: CoachEntry | null | undefined }) {
  const { t, i18n } = useTranslation()
  const voice = useSettings((s) => s.coachVoice)
  const soundOn = useSettings((s) => s.sound)
  const why = entry && entry.review.quality !== 'book' ? explainMove(entry.review, entry.fenBefore, entry.before, entry.line) : null
  const whyText = why && entry ? describeWhy(why, t, i18n.language) : null
  const spoken = entry && entry.review.quality !== 'book' ? `${coachSentence(entry.review, null, entry.review.san, t)}${whyText ? ` ${whyText}` : ''}` : null
  // the Dr-Wolf voice, literally: the line is read aloud in the app's language, once per move
  useEffect(() => {
    if (!voice || !soundOn || !spoken || typeof speechSynthesis === 'undefined') return
    const u = new SpeechSynthesisUtterance(spoken)
    u.lang = i18n.language
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
    return () => speechSynthesis.cancel()
  }, [spoken, voice, soundOn, i18n.language])
  if (!entry) return null
  const { review } = entry
  if (review.quality === 'book') return null
  return (
    <div key={review.ply} className="enter mx-auto mb-1.5 flex w-full max-w-[65ch] items-start gap-2 rounded-ui-lg border border-line bg-panel px-3 py-2">
      <QualityIcon quality={review.quality} size={22} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-snug" style={{ color: qualityText(review.quality) }}>
          {coachSentence(review, null, review.san, t)}
        </p>
        {whyText && <p className="text-xs text-fg">{whyText}</p>}
        {!isBestLike(review.quality) && review.bestSan && (
          <p className="text-xs text-fg-2">{t('review.bestWas', { san: review.bestSan })}</p>
        )}
      </div>
    </div>
  )
}

/** Qualities worth interrupting for in key-moments mode: the lessons and the brilliance. */
const KEY_MOMENTS = new Set(['brilliant', 'mistake', 'miss', 'blunder'])

/** The user's latest move's grading context, once rated — what the coach speaks about. */
export function coachEntryFor(
  moves: readonly Move[],
  userColor: 'w' | 'b',
  reviewOf: (m: Move | undefined) => CoachEntry | undefined,
  verbosity: 'off' | 'key' | 'full' = 'full',
): CoachEntry | null {
  if (verbosity === 'off') return null
  for (let i = moves.length - 1; i >= 0 && i >= moves.length - 2; i--) {
    const m = moves[i]
    if (m.color !== userColor) continue
    const entry = reviewOf(m)
    if (!entry) return null
    // key mode: routine moves pass in silence — commentary that never shuts up becomes invisible
    if (verbosity === 'key' && !KEY_MOMENTS.has(entry.review.quality)) return null
    return entry
  }
  return null
}
