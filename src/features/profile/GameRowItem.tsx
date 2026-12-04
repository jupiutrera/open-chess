import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Trash, CaretRight, Robot, Users, Globe, FileText, SquaresFour, Trophy, Handshake, XCircle } from '@phosphor-icons/react'
import type { GameRow } from '../../db/db'
import { TimeAgo } from '../../ui/kit'
import { useSettings } from '../../settings'
import { fmtDecimal } from '../../i18n/format'
import { formatResult, gameOutcome, gameSpeed, userAccuracy, type Outcome } from './gameFilter'
import { playerName } from '../play/playerName'
import { variantReplayUrl } from '../variants/links'

const SOURCE_ICON = { bot: Robot, local: Users, chesscom: Globe, lichess: Globe, pgn: FileText }
const SOURCE_NAME = { bot: 'games.srcBot', local: 'games.srcLocal', chesscom: 'games.srcChesscom', lichess: 'games.srcLichess', pgn: 'games.srcPgn' } as const

const OUTCOME_STYLE: Record<Outcome, { tint: string; icon: typeof Trophy; word: string }> = {
  win: { tint: 'bg-accent/20 text-win-text', icon: Trophy, word: 'games.resultWon' },
  loss: { tint: 'bg-danger/20 text-loss-text', icon: XCircle, word: 'games.resultLost' },
  draw: { tint: 'bg-raise text-fg-2', icon: Handshake, word: 'games.resultDraw' },
}

/**
 * The result of a game: the score with the outcome in words and a glyph, so colour is never the only
 * signal. Without an outcome (someone else's game) it is the score alone.
 */
export function ResultChip({ result, outcome }: { result: string; outcome: Outcome | null }) {
  const { t } = useTranslation()
  const score = formatResult(result)
  if (!outcome) return <span className="tabular min-w-16 shrink-0 rounded bg-raise px-1.5 py-1 text-center text-sm font-bold text-fg-2">{score}</span>
  const { tint, icon: Glyph, word } = OUTCOME_STYLE[outcome]
  return (
    <span className={`flex min-w-16 shrink-0 flex-col items-center rounded px-1.5 py-1 text-center ${tint}`}>
      <span className="tabular text-sm leading-tight font-bold">{score}</span>
      <span className="flex items-center gap-1 text-xs leading-tight font-semibold">
        <Glyph size={12} weight="bold" aria-hidden />
        {t(word)}
      </span>
    </span>
  )
}

/** "White (1500) vs Black (1480)"; `unknownElo` stands in for a missing rating. */
export function Players({
  white,
  black,
  whiteElo,
  blackElo,
  unknownElo,
}: {
  white: string
  black: string
  whiteElo?: number
  blackElo?: number
  unknownElo?: string
}) {
  const { t } = useTranslation()
  const elo = (n: number | undefined) => (n ? n : unknownElo)
  return (
    <>
      {white}
      {elo(whiteElo) ? <span className="tabular font-normal text-fg-3"> ({elo(whiteElo)})</span> : null}
      <span className="font-normal text-fg-3"> {t('games.vs')} </span>
      {black}
      {elo(blackElo) ? <span className="tabular font-normal text-fg-3"> ({elo(blackElo)})</span> : null}
    </>
  )
}

export function GameRowItem({ game, onDelete }: { game: GameRow; onDelete?: () => void }) {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  // a variant game opens on its own board; Stockfish's review is for standard chess
  const Icon = game.variant ? SquaresFour : SOURCE_ICON[game.source]
  const to = game.variant ? variantReplayUrl({ id: game.id, variant: game.variant }) : `/review/${game.id}`
  const variantName = game.variant ? t(`variants.v.${game.variant}.name`) : null
  const sourceName = variantName ?? t(SOURCE_NAME[game.source])
  const outcome = gameOutcome(game)
  const acc = userAccuracy(game)
  const white = playerName(game.white, game.source, t)
  const black = playerName(game.black, game.source, t)
  const speed = gameSpeed(game.timeControl)
  const played = game.source === 'bot' || game.source === 'local'
  // a game played here without a clock says so; an imported one with an unknown clock says nothing
  const clock = speed ? t(`games.${speed}`) : played ? t('games.untimed') : null
  const detail = variantName ?? game.opening
  const meta = [clock, detail, acc !== null ? t('games.accuracy', { value: fmtDecimal(acc) }) : null].filter(Boolean)
  const opponent = game.userColor === 'w' ? black : game.userColor === 'b' ? white : null
  const deleteLabel = opponent ? t('games.deleteVs', { name: opponent }) : t('games.deleteBetween', { white, black })
  return (
    <div className="flex items-center gap-1 pr-2 transition-colors duration-150 hover:bg-raise/50">
      {/* the link holds the whole row, so a tap anywhere on it opens the game */}
      <Link to={to} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4">
        <span role="img" aria-label={sourceName} title={sourceName} className="shrink-0 text-fg-3">
          <Icon size={20} weight="bold" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold wrap-anywhere">
            <Players white={white} black={black} whiteElo={game.whiteElo} blackElo={game.blackElo} />
          </span>
          <span className="block text-sm text-fg-3 wrap-anywhere">
            <TimeAgo ts={game.date} lang={lang} />
            {meta.length ? ` · ${meta.join(' · ')}` : ''}
          </span>
        </span>
        <ResultChip result={game.result} outcome={outcome} />
      </Link>
      {onDelete ? (
        <button className="btn btn-ghost btn-icon shrink-0" onClick={onDelete} aria-label={deleteLabel} title={deleteLabel}>
          <Trash size={20} weight="bold" />
        </button>
      ) : (
        <CaretRight size={20} weight="bold" className="mr-2 shrink-0 text-fg-3" aria-hidden />
      )}
    </div>
  )
}
