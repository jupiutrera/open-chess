import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowsClockwise, Trash, UsersThree } from '@phosphor-icons/react'
import { ConfirmSheet, EmptyState, ErrorNotice, PageHeader, Panel, Segmented, SectionTitle, toast, useOnline } from '../../ui/kit'
import { useUrlState } from '../../ui/useUrlState'
import { db, type CloneRow } from '../../db/db'
import { sharedEngine } from '../../engine/engine'
import { fmtDecimal } from '../../i18n/format'
import { BotAvatar } from '../play/BotAvatar'
import { loadLiveGame, type LiveGame } from '../play/liveGame'
import { useReplaceSaved } from '../play/ReplaceSaved'
import { botGameUrl, resumeUrl } from '../play/resume'
import { NotFoundError, RateLimitError, rememberUser, rememberedUser } from '../import/sources'
import { NoGamesError, buildClone, type BuildOptions, type BuildProgress } from './build'
import { PERIODS, cloneBot, errorRates, favourites, type ClonePeriod, type CloneSource } from './clone'

const SOURCES: readonly CloneSource[] = ['chesscom', 'lichess', 'local']

/** The usernames the import screen remembers, as a starting point. */
const remembered = (source: CloneSource) => (source === 'local' ? '' : rememberedUser(source))

export default function CloneManager() {
  const { t } = useTranslation()
  const online = useOnline()
  const clones = useLiveQuery(() => db.clones.orderBy('createdAt').reverse().toArray(), [])
  // the chosen source lives in the URL, so a reload opens the same tab (as in Play and Games)
  const [source, setSource] = useUrlState<CloneSource>('tab', 'chesscom', SOURCES)
  const [username, setUsername] = useState(() => remembered(source))
  const [period, setPeriod] = useState<ClonePeriod>('year')
  const [progress, setProgress] = useState<BuildProgress | null>(null)
  /** what failed; `retry` repeats the build that failed */
  const [error, setError] = useState<{ text: string; retry?: () => void } | null>(null)
  const [removing, setRemoving] = useState<CloneRow | null>(null)
  const abort = useRef<AbortController | null>(null)
  /** how far the build had got, so a failure is blamed on the right step */
  const step = useRef<BuildProgress['step']>('download')
  // leaving the screen must not leave a build hogging the shared engine
  useEffect(() => () => abort.current?.abort(), [])
  const nav = useNavigate()
  // playing a clone starts a new game: a saved one against another bot is only replaced after asking
  const { guard, sheet: replaceSheet } = useReplaceSaved()
  const [saved] = useState(() => loadLiveGame('bot'))

  // the tab can also change from the address: each source starts with its own name and no old error (as in Import)
  useEffect(() => {
    setUsername(remembered(source))
    setError(null)
  }, [source])

  // a missing player or an empty period cannot be fixed by repeating the request: the name or the period is what to change
  const failure = (e: unknown, opts: BuildOptions): { text: string; retry?: () => void } => {
    if (e instanceof NoGamesError) return { text: t('clone.noGames') }
    if (e instanceof NotFoundError) return { text: t('import.notFound') }
    const retry = () => void run(opts)
    if (e instanceof RateLimitError) return { text: t('import.rateLimited'), retry }
    // past the download the site is not to blame: the analysis or the saving failed
    if (opts.source === 'local' || step.current !== 'download') return { text: t('common.error'), retry }
    if (!online) return { text: t('common.offline'), retry }
    return { text: t('import.fetchFailed', { source: opts.source === 'lichess' ? t('import.lichess') : t('import.chesscom') }), retry }
  }

  const run = async (opts: BuildOptions) => {
    abort.current?.abort()
    const ctrl = new AbortController()
    abort.current = ctrl
    step.current = 'download'
    setError(null)
    setProgress({ step: 'download', done: 0, total: 1 })
    const report = (p: BuildProgress) => {
      if (ctrl.signal.aborted) return
      step.current = p.step
      setProgress(p)
    }
    try {
      const row = await buildClone(opts, sharedEngine(), report, ctrl.signal)
      if (ctrl.signal.aborted) return
      await db.clones.put(row)
      toast(t('clone.ready', { name: row.name }), 'success')
    } catch (e) {
      if (ctrl.signal.aborted) return
      setError(failure(e, opts))
    } finally {
      if (abort.current === ctrl) {
        abort.current = null
        setProgress(null)
      }
    }
  }

  const nameFor = (s: CloneSource, user: string, p: ClonePeriod) => (s === 'local' ? t(`clone.selfName.${p}`) : user.trim())
  const create = () => {
    if (source !== 'local') rememberUser(source, username.trim())
    void run({ source, username: source === 'local' ? 'local' : username.trim(), period, name: nameFor(source, username, period) })
  }
  const busy = !!progress

  return (
    <div className="mx-auto max-w-3xl pb-8">
      <PageHeader title={t('clone.title')} back="/play?tab=clones" />
      <div className="grid gap-4 px-4 lg:px-6">
        <Panel className="p-4">
          {/* a form, so Enter in the username field creates the clone */}
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!busy && (source === 'local' || username.trim())) create()
            }}
          >
            <p className="text-fg-2">{t('clone.intro')}</p>
            {/* a disabled fieldset locks every choice (source buttons too) while a clone is built */}
            <fieldset disabled={busy} className="min-w-0 space-y-4">
              <Segmented
                className={busy ? 'opacity-45 [&_button]:cursor-not-allowed' : ''}
                label={t('clone.source')}
                value={source}
                onChange={setSource}
                options={[
                  { value: 'chesscom', label: t('import.chesscom') },
                  { value: 'lichess', label: t('import.lichess') },
                  { value: 'local', label: t('clone.local') },
                ]}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                {source !== 'local' && (
                  <label className="text-sm font-semibold text-fg-3">
                    {t('import.username')}
                    <input
                      className="field mt-1"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value)
                        // the notice and its Retry were about the request that failed, not the one being written now
                        setError(null)
                      }}
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                    />
                  </label>
                )}
                <label className="text-sm font-semibold text-fg-3">
                  {t('clone.period')}
                  <select
                    className="field mt-1"
                    value={period}
                    onChange={(e) => {
                      setPeriod(e.target.value as ClonePeriod)
                      setError(null)
                    }}
                  >
                    {PERIODS.map((p) => (
                      <option key={p} value={p}>
                        {t(`clone.periods.${p}`)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>
            {progress ? (
              <div className="flex flex-wrap items-center gap-3" role="status">
                <span className="min-w-0 flex-1 text-ui text-fg-2">
                  {progress.step === 'download' ? t('clone.downloading', { count: progress.done }) : t('clone.analysing', { done: progress.done + 1, total: progress.total })}
                </span>
                <button type="button" className="btn" onClick={() => abort.current?.abort()}>
                  {t('common.cancel')}
                </button>
              </div>
            ) : (
              <button type="submit" className="btn btn-primary" disabled={source !== 'local' && !username.trim()}>
                <UsersThree size={20} weight="bold" /> {t('clone.create')}
              </button>
            )}
            {error && <ErrorNotice text={error.text} onRetry={error.retry} />}
            <p className="text-xs text-fg-3">{t('clone.note')}</p>
          </form>
        </Panel>

        <section>
          <SectionTitle className="mb-2">{t('clone.yours')}</SectionTitle>
          {clones && clones.length === 0 ? (
            <Panel>
              <EmptyState text={t('clone.empty')} />
            </Panel>
          ) : (
            <div className="grid gap-3">
              {(clones ?? []).map((c) => (
                <CloneCard
                  key={c.id}
                  clone={c}
                  busy={busy}
                  saved={saved}
                  onPlay={(to) => guard(`clone-${c.id}`, () => nav(to))}
                  onUpdate={() => void run({ source: c.source, username: c.username, period: c.period, name: c.name, id: c.id })}
                  onDelete={() => setRemoving(c)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
      {replaceSheet}
      <ConfirmSheet
        open={!!removing}
        title={t('clone.deleteTitle')}
        body={t('clone.deleteConfirm', { name: removing?.name ?? '' })}
        confirmLabel={t('common.delete')}
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) void db.clones.delete(removing.id)
          setRemoving(null)
        }}
      />
    </div>
  )
}

function CloneCard({
  clone,
  busy,
  saved,
  onPlay,
  onUpdate,
  onDelete,
}: {
  clone: CloneRow
  busy: boolean
  /** the saved bot game, if any */
  saved: LiveGame | null
  onPlay: (to: string) => void
  onUpdate: () => void
  onDelete: () => void
}) {
  const { t } = useTranslation()
  const bot = cloneBot(clone, '')
  // the game saved against this very clone is continued, not replaced
  const resuming = saved?.botId === bot.id
  const playUrl = resuming ? resumeUrl(bot.id, saved) : botGameUrl(bot.id)
  const fav = favourites(clone.book)
  const rates = errorRates(clone.errors)
  return (
    <Panel className="p-4">
      <div className="flex items-center gap-3">
        <BotAvatar bot={bot} size={48} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-extrabold">
            {clone.name} <span className="tabular font-semibold text-fg-3">{clone.elo}</span>
          </div>
          <div className="text-sm text-fg-3">
            {t(`clone.sources.${clone.source}`)} · {t(`clone.periods.${clone.period}`)} · {t('clone.games', { count: clone.games })}
          </div>
        </div>
      </div>
      <dl className="mt-3 grid gap-1 text-ui">
        {fav.white.length > 0 && <Fact label={t('clone.asWhite')} value={fav.white.join(', ')} />}
        {fav.vsE4.length > 0 && <Fact label={t('clone.vsE4')} value={fav.vsE4.join(', ')} />}
        {fav.vsD4.length > 0 && <Fact label={t('clone.vsD4')} value={fav.vsD4.join(', ')} />}
        <Fact
          label={t('clone.errors')}
          value={rates ? t('clone.errorRates', { blunders: fmtDecimal(rates.blunder * 100), mistakes: fmtDecimal(rates.mistake * 100) }) : t('clone.noErrors')}
        />
      </dl>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={() => onPlay(playUrl)}>
          {resuming ? t('play.continue') : t('clone.play')}
        </button>
        <button className="btn" onClick={onUpdate} disabled={busy}>
          <ArrowsClockwise size={18} weight="bold" /> {t('clone.update')}
        </button>
        <button className="btn btn-ghost ml-auto" onClick={onDelete} aria-label={t('common.delete')}>
          <Trash size={18} weight="bold" />
        </button>
      </div>
    </Panel>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 text-fg-3">{label}</dt>
      <dd className="min-w-0 font-semibold">{value}</dd>
    </div>
  )
}
