import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { DownloadSimple, ArrowsClockwise, FilmStrip, BookOpen, GraduationCap } from '@phosphor-icons/react'
import type { EndgameHandoff } from './endgameHandoff'
import type { RepertoireReport } from './repertoireCheck'
import { QualityIcon } from '../../board/QualityIcon'
import type { GameRow } from '../../db/db'
import { fmtDecimal } from '../../i18n/format'
import { EvalGraph } from './EvalGraph'
import { MIN_RATED_MOVES, QUALITY_ORDER, countQualities, estimateRating, type MoveReview, type Quality } from './classify'
import { moveNumberLabel } from './moveNumber'
import { qualityText } from './qualityText'

// the two players' columns; both tables share them so the figures line up
const COL = 'w-[88px] pl-3 text-center'

/** The game at a glance: accuracy, what to do next, graph, move counts, rating and key moments. */
export function Summary({
  game,
  whiteName,
  blackName,
  moves,
  accuracy,
  userColor,
  onStart,
  curve,
  ply,
  onSelect,
  keyMoments,
  endgameHandoffs = [],
  repertoire = null,
  startFen,
  onExport,
  onReanalyze,
  onVideo,
}: {
  keyMoments: MoveReview[]
  endgameHandoffs?: EndgameHandoff[]
  repertoire?: RepertoireReport | null
  startFen: string
  onExport: () => void
  onReanalyze: () => void
  /** absent where the browser cannot record video */
  onVideo?: () => void
  game: GameRow
  whiteName: string
  blackName: string
  moves: MoveReview[]
  accuracy: { white: number; black: number }
  userColor?: 'w' | 'b'
  onStart: () => void
  curve: number[]
  ply: number
  onSelect: (p: number) => void
}) {
  const { t } = useTranslation()
  const w = countQualities(moves, 'w')
  const b = countQualities(moves, 'b')
  // a side with only a few moves gets no rating (see MIN_RATED_MOVES)
  const rated = (c: 'w' | 'b') => moves.filter((m) => m.color === c).length >= MIN_RATED_MOVES
  const ratedW = rated('w')
  const ratedB = rated('b')
  return (
    <div className="enter flex-1 overflow-y-auto p-4">
      <table className="w-full">
        <thead>
          <tr>
            <td />
            <th scope="col" className={`${COL} pb-2`}>
              <span className="block truncate text-sm font-bold">{whiteName}</span>
            </th>
            <th scope="col" className={`${COL} pb-2`}>
              <span className="block truncate text-sm font-bold">{blackName}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="text-left font-semibold text-fg-2">
              {t('review.accuracy')}
            </th>
            <td className={COL}>
              <span className={`tabular block rounded-md bg-side-white py-1.5 text-xl font-extrabold text-side-white-fg ${userColor === 'w' ? 'ring-2 ring-accent' : ''}`}>
                {fmtDecimal(accuracy.white)}
              </span>
            </td>
            <td className={COL}>
              <span className={`tabular block rounded-md bg-side-black py-1.5 text-xl font-extrabold text-side-black-fg ${userColor === 'b' ? 'ring-2 ring-accent' : ''}`}>
                {fmtDecimal(accuracy.black)}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      {/* right under the accuracy, so on phones the next step is on the first screen */}
      <button className="btn btn-primary btn-lg mt-4 w-full" onClick={onStart}>
        {t('review.start')}
      </button>

      <div className="mt-4">
        <EvalGraph curve={curve} moves={moves} ply={ply} onSelect={onSelect} startFen={startFen} height={72} />
      </div>

      <table className="mt-3 w-full">
        <caption className="sr-only">{t('review.qualityTable')}</caption>
        {/* the names are shown once, above the accuracy; screen readers still need them as this table's headers */}
        <thead>
          <tr>
            <td className="p-0" />
            <th scope="col" className="p-0">
              <span className="sr-only">{whiteName}</span>
            </th>
            <th scope="col" className="p-0">
              <span className="sr-only">{blackName}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {QUALITY_ORDER.map((q) => (
            <QualityRow key={q} q={q} w={w[q]} b={b[q]} />
          ))}
        </tbody>
        {(ratedW || ratedB) && (
          <tfoot>
            <tr className="border-t border-line">
              <th scope="row" className="pt-3 text-left font-semibold text-fg-2">
                {t('review.gameRating')}
              </th>
              <td className={`${COL} pt-3`}>
                <span className="tabular block rounded-md border border-line py-1 text-lg font-extrabold">{ratedW ? estimateRating(accuracy.white) : '–'}</span>
              </td>
              <td className={`${COL} pt-3`}>
                <span className="tabular block rounded-md border border-line py-1 text-lg font-extrabold">{ratedB ? estimateRating(accuracy.black) : '–'}</span>
              </td>
            </tr>
          </tfoot>
        )}
      </table>
      {game.opening && (
        <p className="mt-3 text-sm text-fg-3">
          {t('review.opening')}: <span className="text-fg-2">{game.opening}</span>
        </p>
      )}
      {keyMoments.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <h2 className="mb-1.5 text-sm font-bold text-fg-3">{t('review.keyMoments')}</h2>
          <ul className="grid gap-1">
            {keyMoments.slice(0, 8).map((m) => (
              <li key={m.ply}>
                <button className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-raise" onClick={() => onSelect(m.ply)}>
                  <QualityIcon quality={m.quality} size={20} />
                  <span className="tabular w-10 text-sm text-fg-3">
                    {moveNumberLabel(m.ply, startFen, '...')}
                  </span>
                  <span className="font-bold">{m.san}</span>
                  <span className="ml-auto truncate text-sm" style={{ color: qualityText(m.quality) }}>
                    {t(`review.q.${m.quality}`)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {repertoire && userColor && (
        <div className="mt-4 border-t border-line pt-3">
          <h2 className="mb-1.5 text-sm font-bold text-fg-3">{t('review.repTitle')}</h2>
          {repertoire.streak > 0 && (
            <p className="mb-1 text-sm text-fg-2">
              {t('review.repFollowed', { count: repertoire.streak })}
              {repertoire.deviations.length === 0 && <span className="text-accent"> — {t('review.repPerfect')}</span>}
            </p>
          )}
          <ul className="grid gap-1">
            {repertoire.deviations.slice(0, 2).map((d) => (
              <li key={d.ply}>
                <Link
                  to={`/openings/trainer/${userColor}`}
                  className="flex w-full items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-left font-semibold text-accent hover:bg-accent/20"
                >
                  <BookOpen size={20} weight="bold" className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {t('review.repDeviated', { played: d.san, trained: d.trained.join(' / ') })}
                  </span>
                  <span className="shrink-0 text-sm font-normal text-fg-2">{t('review.repDrill')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {endgameHandoffs.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <h2 className="mb-1.5 text-sm font-bold text-fg-3">{t('review.endgameHandoffTitle')}</h2>
          <ul className="grid gap-1">
            {endgameHandoffs.slice(0, 2).map((h) => (
              <li key={h.patternId}>
                <Link
                  to={`/endgames/train/${h.patternId}`}
                  className="flex w-full items-center gap-2 rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-left font-semibold text-accent hover:bg-accent/20"
                >
                  <GraduationCap size={20} weight="bold" className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{t(`endgames.patterns.${h.patternId}.name`)}</span>
                  <span className="shrink-0 text-sm font-normal text-fg-2">{t('review.endgameHandoff')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ReviewActions className="mt-4" onExport={onExport} onReanalyze={onReanalyze} onVideo={onVideo} />
    </div>
  )
}

/** Export PGN, analyze again and export video: in the summary, and in the moves view's sheet. */
export function ReviewActions({
  onExport,
  onReanalyze,
  onVideo,
  className = '',
}: {
  onExport: () => void
  onReanalyze: () => void
  onVideo?: () => void
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <div className={`grid grid-cols-2 gap-2 ${className}`}>
      <button className="btn" onClick={onExport}>
        <DownloadSimple size={18} weight="bold" /> {t('review.exportPgn')}
      </button>
      <button className="btn" onClick={onReanalyze}>
        <ArrowsClockwise size={18} weight="bold" /> {t('review.reanalyze')}
      </button>
      {onVideo && (
        <button className="btn col-span-2" onClick={onVideo}>
          <FilmStrip size={18} weight="bold" /> {t('review.video.button')}
        </button>
      )}
    </div>
  )
}

function QualityRow({ q, w, b }: { q: Quality; w: number; b: number }) {
  const { t } = useTranslation()
  return (
    <tr>
      {/* the colour stays on the icon; the label is text that has to read at 4.5:1 */}
      <th scope="row" className="py-1 text-left">
        <span className="flex items-center gap-2 text-ui font-semibold" style={{ color: qualityText(q) }}>
          <QualityIcon quality={q} size={22} />
          {t(`review.q.${q}`)}
        </span>
      </th>
      <td className={`tabular py-1 font-bold ${COL} ${w ? '' : 'text-fg-3'}`}>{w}</td>
      <td className={`tabular py-1 font-bold ${COL} ${b ? '' : 'text-fg-3'}`}>{b}</td>
    </tr>
  )
}
