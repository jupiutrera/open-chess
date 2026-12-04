import { useDeferredValue, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, put, softDelete, type GameRow } from '../../db/db'
import { EmptyState, PageHeader, Panel, Segmented, SkeletonRows, focusPageHeading, toast } from '../../ui/kit'
import { useUrlRecord } from '../../ui/useUrlState'
import { DownloadSimple, MagnifyingGlass } from '@phosphor-icons/react'
import { GameRowItem } from './GameRowItem'
import { gameMatcher, NO_FILTER, SPEEDS, UNTIMED, type GameFilter } from './gameFilter'
import { gamesPgn } from '../review/pgnExport'
import { playerName } from '../play/playerName'
import { localDay } from '../../i18n/format'
import { saveTextFile } from '../../ui/files'

const PAGE = 50

const URL_DEFAULTS = { source: 'all', result: 'all', color: 'all', speed: 'all', q: '' }
const URL_ALLOWED = {
  source: ['all', 'bot', 'imported'],
  result: ['all', 'win', 'draw', 'loss'],
  color: ['all', 'w', 'b'],
  speed: ['all', ...SPEEDS, UNTIMED],
}

export default function Games() {
  const { t } = useTranslation()
  // the filters live in the URL, so Back from a review returns to the same list
  const [params, setParams] = useUrlRecord(URL_DEFAULTS, URL_ALLOWED)
  // the search box keeps its own state: URL updates run in a transition and would lag behind typing
  const [typed, setTyped] = useState(params.q)
  const filter: GameFilter = {
    source: params.source as GameFilter['source'],
    result: params.result as GameFilter['result'],
    color: params.color as GameFilter['color'],
    speed: params.speed as GameFilter['speed'],
    query: typed,
  }
  const [limit, setLimit] = useState(PAGE)
  // typing shouldn't re-scan the table on every keystroke before React catches up
  const query = useDeferredValue(filter.query)
  const { source, result, color, speed } = filter
  const match = useMemo(
    () => gameMatcher({ source, result, color, speed, query }, (name, g) => playerName(name, g.source, t), (id) => t(`variants.v.${id}.name`)),
    [source, result, color, speed, query, t],
  )
  const filtered = filter.source !== 'all' || filter.result !== 'all' || filter.color !== 'all' || filter.speed !== 'all' || !!filter.query.trim()

  // deleted at once; Undo writes the row back with a newer stamp, which also wins over the synced tombstone
  const remove = async (game: GameRow) => {
    // the row and its delete button are about to go
    focusPageHeading()
    await softDelete('games', game.id)
    toast(t('games.deleted'), 'info', { undo: () => void put<GameRow>('games', game) })
  }

  // one extra row tells whether there is another page
  const page = useLiveQuery(() => db.games.orderBy('date').reverse().filter(match).limit(limit + 1).toArray(), [match, limit])
  const games = page?.slice(0, limit)
  const more = !!page && page.length > limit
  // every match, not only the pages loaded, so the count and the export agree
  const total = useLiveQuery(() => db.games.filter(match).count(), [match])

  const change = (patch: Partial<GameFilter>) => {
    const { query, ...rest } = patch
    if (query !== undefined) setTyped(query)
    setParams(query === undefined ? rest : { ...rest, q: query })
    setLimit(PAGE)
  }

  /** Every game matching the filters, not just the pages on screen. */
  const exportPgn = async () => {
    try {
      const all = await db.games.orderBy('date').reverse().filter(match).toArray()
      if (all.length) await saveTextFile(`open-chess-${localDay()}.pgn`, gamesPgn(all), 'application/x-chess-pgn')
    } catch {
      toast(t('common.error'), 'error')
    }
  }

  return (
    <div className="mx-auto max-w-4xl pb-8">
      <PageHeader
        title={t('games.title')}
        right={
          games?.length ? (
            <button className="btn" aria-label={total !== undefined ? t('games.exportCount', { count: total }) : t('review.exportPgn')} onClick={() => void exportPgn()}>
              <DownloadSimple size={18} weight="bold" /> <span className="hidden sm:inline">{t('review.exportPgn')}</span>
            </button>
          ) : undefined
        }
      />
      <div className="px-4 lg:px-6">
        <div className="mb-3 flex flex-wrap gap-2">
          <Segmented
            className="w-full sm:w-auto sm:min-w-72"
            label={t('games.source')}
            value={filter.source}
            onChange={(source) => change({ source })}
            options={[
              { value: 'all', label: t('games.all') },
              { value: 'bot', label: t('games.sourcePlayed') },
              { value: 'imported', label: t('games.sourceImported') },
            ]}
          />
          <Segmented
            className="w-full sm:w-auto sm:min-w-80"
            label={t('games.result')}
            value={filter.result}
            onChange={(result) => change({ result })}
            options={[
              { value: 'all', label: t('games.all') },
              { value: 'win', label: t('games.wins') },
              { value: 'draw', label: t('games.draws') },
              { value: 'loss', label: t('games.losses') },
            ]}
          />
          <Segmented
            className="w-full sm:w-auto sm:min-w-64"
            label={t('games.color')}
            value={filter.color}
            onChange={(color) => change({ color })}
            options={[
              { value: 'all', label: t('games.all') },
              { value: 'w', label: t('common.white') },
              { value: 'b', label: t('common.black') },
            ]}
          />
        </div>
        <div className="mb-3 flex flex-wrap gap-2">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">{t('games.search')}</span>
            <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-3" />
            <input
              type="search"
              className="field pl-9"
              value={filter.query}
              onChange={(e) => change({ query: e.target.value })}
              placeholder={t('games.search')}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </label>
          <select
            className="field w-full sm:w-auto"
            aria-label={t('games.speed')}
            value={filter.speed}
            onChange={(e) => change({ speed: e.target.value as GameFilter['speed'] })}
          >
            <option value="all">{t('games.anySpeed')}</option>
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {t(`games.${s}`)}
              </option>
            ))}
            <option value={UNTIMED}>{t('games.untimed')}</option>
          </select>
        </div>
        {total !== undefined && (
          <p className="tabular mb-2 text-sm text-fg-3" role="status">
            {t('games.count', { count: total })}
          </p>
        )}
        <Panel className="overflow-hidden">
          {games?.length === 0 &&
            (filtered ? (
              <EmptyState text={t('games.noMatch')}>
                <button className="btn" onClick={() => change(NO_FILTER)}>
                  {t('games.clearFilters')}
                </button>
              </EmptyState>
            ) : (
              <EmptyState text={t('games.empty')}>
                <Link to="/play" className="btn btn-primary">
                  {t('nav.play')}
                </Link>
                <Link to="/import" className="btn">
                  {t('nav.import')}
                </Link>
              </EmptyState>
            ))}
          <div className="divide-y divide-line">
            {games ? games.map((g) => <GameRowItem key={g.id} game={g} onDelete={() => void remove(g)} />) : <SkeletonRows count={6} />}
          </div>
          {more && (
            <div className="border-t border-line p-3 text-center">
              <button className="btn" onClick={() => setLimit((n) => n + PAGE)}>
                {t('games.loadMore')}
              </button>
            </div>
          )}
        </Panel>
      </div>
    </div>
  )
}
