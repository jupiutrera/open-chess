import { useTranslation } from 'react-i18next'
import { DownloadSimple, ArrowsClockwise, FilmStrip } from '@phosphor-icons/react'
import { QualityIcon, qualityColor } from '../../board/QualityIcon'
import type { GameRow } from '../../db/db'
import { fmtDecimal } from '../../i18n/format'
import { EvalGraph } from './EvalGraph'
import { MIN_RATED_MOVES, QUALITY_ORDER, countQualities, estimateRating, type MoveReview, type Quality } from './classify'
import { moveNumberLabel } from './moveNumber'

/** The game at a glance: graph, accuracy, move counts, rating, key moments and what to do next. */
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
  startFen,
  onExport,
  onReanalyze,
  onVideo,
}: {
  keyMoments: MoveReview[]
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
      <EvalGraph curve={curve} moves={moves} ply={ply} onSelect={onSelect} startFen={startFen} height={72} />
      <div className="mt-4 grid grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-2">
        <span />
        <span className="w-[76px] truncate text-center text-[13px] font-bold">{whiteName}</span>
        <span className="w-[76px] truncate text-center text-[13px] font-bold">{blackName}</span>

        <span className="font-semibold text-fg-2">{t('review.accuracy')}</span>
        <span className={`tabular rounded-md bg-side-white py-1.5 text-center text-[20px] font-extrabold text-side-white-fg ${userColor === 'w' ? 'ring-2 ring-accent' : ''}`}>
          {fmtDecimal(accuracy.white)}
        </span>
        <span className={`tabular rounded-md bg-side-black py-1.5 text-center text-[20px] font-extrabold text-side-black-fg ${userColor === 'b' ? 'ring-2 ring-accent' : ''}`}>
          {fmtDecimal(accuracy.black)}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-3 gap-y-1">
        {QUALITY_ORDER.map((q) => (
          <QualityRow key={q} q={q} w={w[q]} b={b[q]} />
        ))}
      </div>

      {(ratedW || ratedB) && (
        <div className="mt-3 grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-t border-line pt-3">
          <span className="font-semibold text-fg-2">{t('review.gameRating')}</span>
          <span className="tabular w-[76px] rounded-md border border-line py-1 text-center text-[17px] font-extrabold">{ratedW ? estimateRating(accuracy.white) : '–'}</span>
          <span className="tabular w-[76px] rounded-md border border-line py-1 text-center text-[17px] font-extrabold">{ratedB ? estimateRating(accuracy.black) : '–'}</span>
        </div>
      )}
      {game.opening && (
        <p className="mt-3 text-[13px] text-fg-3">
          {t('review.opening')}: <span className="text-fg-2">{game.opening}</span>
        </p>
      )}
      {keyMoments.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <h2 className="mb-1.5 text-[13px] font-bold text-fg-3">{t('review.keyMoments')}</h2>
          <ul className="grid gap-1">
            {keyMoments.slice(0, 8).map((m) => (
              <li key={m.ply}>
                <button className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-raise" onClick={() => onSelect(m.ply)}>
                  <QualityIcon quality={m.quality} size={20} />
                  <span className="tabular w-10 text-[13px] text-fg-3">
                    {moveNumberLabel(m.ply, startFen, '...')}
                  </span>
                  <span className="font-bold">{m.san}</span>
                  <span className="ml-auto truncate text-[13px]" style={{ color: qualityColor(m.quality) }}>
                    {t(`review.q.${m.quality}`)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button className="btn btn-primary btn-lg mt-4 w-full" onClick={onStart}>
        {t('review.start')}
      </button>
      <div className="mt-2 grid grid-cols-2 gap-2">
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
    </div>
  )
}

function QualityRow({ q, w, b }: { q: Quality; w: number; b: number }) {
  const { t } = useTranslation()
  return (
    <>
      <span className="text-[14px] font-semibold" style={{ color: qualityColor(q) }}>
        {t(`review.q.${q}`)}
      </span>
      <span className={`tabular w-[60px] text-center font-bold ${w ? '' : 'text-fg-3'}`}>{w}</span>
      <QualityIcon quality={q} size={22} />
      <span className={`tabular w-[60px] text-center font-bold ${b ? '' : 'text-fg-3'}`}>{b}</span>
    </>
  )
}
