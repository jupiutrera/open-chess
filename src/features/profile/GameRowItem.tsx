import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Trash, CaretRight, Robot, Users, Globe, FileText, SquaresFour } from '@phosphor-icons/react'
import type { GameRow } from '../../db/db'
import { TimeAgo } from '../../ui/kit'
import { useSettings } from '../../settings'
import { fmtDecimal } from '../../i18n/format'
import { gameOutcome, userAccuracy } from './gameFilter'
import { playerName } from '../play/playerName'
import { variantReplayUrl } from '../variants/links'

const SOURCE_ICON = { bot: Robot, local: Users, chesscom: Globe, lichess: Globe, pgn: FileText }

export function GameRowItem({ game, onDelete }: { game: GameRow; onDelete?: () => void }) {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  // a variant game opens on its own board; Stockfish's review is for standard chess
  const Icon = game.variant ? SquaresFour : SOURCE_ICON[game.source]
  const to = game.variant ? variantReplayUrl({ id: game.id, variant: game.variant }) : `/review/${game.id}`
  const detail = game.variant ? t(`variants.v.${game.variant}.name`) : game.opening
  const outcome = gameOutcome(game)
  const acc = userAccuracy(game)
  return (
    <div className="flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-raise/50">
      <Icon size={20} className="shrink-0 text-fg-3" />
      <Link to={to} className="min-w-0 flex-1">
        <div className="truncate font-semibold">
          {playerName(game.white, game.source, t)}
          {game.whiteElo ? <span className="tabular font-normal text-fg-3"> ({game.whiteElo})</span> : null}
          <span className="font-normal text-fg-3"> {t('games.vs')} </span>
          {playerName(game.black, game.source, t)}
          {game.blackElo ? <span className="tabular font-normal text-fg-3"> ({game.blackElo})</span> : null}
        </div>
        <div className="truncate text-sm text-fg-3">
          <TimeAgo ts={game.date} lang={lang} />
          {detail ? ` · ${detail}` : ''}
        </div>
      </Link>
      {acc !== null && <span className="tabular hidden text-sm font-semibold text-fg-2 sm:block">{fmtDecimal(acc)}%</span>}
      <span
        className={`tabular w-14 rounded px-1.5 py-0.5 text-center text-sm font-bold ${
          outcome === 'win' ? 'bg-accent/20 text-accent' : outcome === 'loss' ? 'bg-danger/20 text-danger' : 'bg-raise text-fg-2'
        }`}
      >
        {game.result.replace('1/2-1/2', '½-½')}
      </span>
      {onDelete ? (
        <button className="btn btn-ghost btn-icon -mr-2" onClick={onDelete} aria-label={t('games.delete')}>
          <Trash size={18} />
        </button>
      ) : (
        <CaretRight size={18} className="text-fg-3" />
      )}
    </div>
  )
}
