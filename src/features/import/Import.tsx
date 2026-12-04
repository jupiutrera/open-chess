import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MagnifyingGlass, DownloadSimple, CheckCircle, FileArrowUp, WarningCircle } from '@phosphor-icons/react'
import { EmptyState, PageHeader, Panel, Segmented, Skeleton, toast, useOnline } from '../../ui/kit'
import {
  chesscomArchives,
  chesscomMonth,
  importPgnText,
  importRemote,
  importedIds,
  lichessGames,
  NotFoundError,
  RateLimitError,
  rememberedUser,
  rememberUser,
  type RemoteGame,
} from './sources'
import { useSettings } from '../../settings'
import { useSharedPgn } from './shared'
import { Players, ResultChip } from '../profile/GameRowItem'
import { userOutcome } from '../play/game/result'

type Source = 'chesscom' | 'lichess' | 'pgn'

// a pasted PGN has no account behind it
const remembered = (source: Source) => (source === 'pgn' ? '' : rememberedUser(source))

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError'

export default function Import() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const lang = useSettings((s) => s.lang)
  const online = useOnline()
  const [source, setSource] = useState<Source>('chesscom')
  const [user, setUser] = useState(remembered('chesscom'))
  /** the username the list was fetched for: editing the field afterwards must not change whose games these are */
  const [fetchedUser, setFetchedUser] = useState('')
  const [archives, setArchives] = useState<string[]>([])
  const [month, setMonth] = useState<string>('')
  const [games, setGames] = useState<RemoteGame[] | null>(null)
  const [loading, setLoading] = useState(false)
  /** what failed, shown under the username field; `retry` repeats the request that failed */
  const [error, setError] = useState<{ text: string; retry?: () => void } | null>(null)
  const [have, setHave] = useState<Set<string>>(new Set())
  const [pgn, setPgn] = useState('')
  // a game shared from another Android app lands in the PGN box, for the user to check and import
  const shared = useSharedPgn((s) => s.text)
  const [fromShare, setFromShare] = useState(false)
  useEffect(() => {
    if (shared === null) return
    setSource('pgn')
    setPgn(shared)
    setFromShare(true)
    useSharedPgn.setState({ text: null })
  }, [shared])
  /** `until` cursor for the next page of Lichess games */
  const [lichessNext, setLichessNext] = useState<number | undefined>(undefined)
  const [loadingMore, setLoadingMore] = useState(false)
  /** the request in flight; a newer one aborts it so a stale response can't overwrite the list */
  const request = useRef<AbortController | null>(null)
  /** an import running (games stored / to store); the ref stops a second one starting before React re-renders */
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null)
  const busyRef = useRef(false)
  /** set by Cancel: the import loop stops between games and keeps what is already stored */
  const cancelRef = useRef(false)

  /** Runs one import at a time; a second tap while one runs is ignored. */
  const exclusive = async (job: () => Promise<void>) => {
    if (busyRef.current) return
    busyRef.current = true
    cancelRef.current = false
    setBusy({ done: 0, total: 0 })
    try {
      await job()
    } finally {
      busyRef.current = false
      setBusy(null)
    }
  }

  const begin = () => {
    request.current?.abort()
    const ctrl = new AbortController()
    request.current = ctrl
    return ctrl
  }

  const sourceName = source === 'lichess' ? t('import.lichess') : t('import.chesscom')
  const failure = (e: unknown, retry: () => void): { text: string; retry?: () => void } => {
    // an unknown user cannot be retried: the name is what to fix
    if (e instanceof NotFoundError) return { text: t('import.notFound') }
    if (e instanceof RateLimitError) return { text: t('import.rateLimited'), retry }
    return { text: online ? t('import.fetchFailed', { source: sourceName }) : t('common.offline'), retry }
  }
  const errorText = (e: unknown) => failure(e, () => undefined).text

  useEffect(() => {
    let live = true
    void importedIds(games?.map((g) => g.externalId) ?? []).then((s) => live && setHave(s))
    return () => {
      live = false
    }
  }, [games])

  useEffect(() => {
    request.current?.abort()
    setUser(remembered(source))
    setFetchedUser('')
    setGames(null)
    setArchives([])
    setLichessNext(undefined)
    setError(null)
    setLoading(false)
    setLoadingMore(false)
  }, [source])

  useEffect(() => () => request.current?.abort(), [])

  const fetchGames = async () => {
    const u = user.trim()
    if (!u) {
      setError({ text: t('import.userRequired') })
      document.getElementById('imp-user')?.focus()
      return
    }
    if (source !== 'pgn') rememberUser(source, u)
    const ctrl = begin()
    setFetchedUser(u)
    setLoading(true)
    setLoadingMore(false)
    setError(null)
    setGames(null)
    setArchives([])
    setLichessNext(undefined)
    try {
      if (source === 'chesscom') {
        const a = await chesscomArchives(u, ctrl.signal)
        if (ctrl.signal.aborted) return
        setArchives(a)
        if (!a.length) {
          setGames([])
          return
        }
        setMonth(a[0])
        const gs = await chesscomMonth(a[0], ctrl.signal)
        if (!ctrl.signal.aborted) setGames(gs)
      } else {
        const page = await lichessGames(u, undefined, ctrl.signal)
        if (ctrl.signal.aborted) return
        setGames(page.games)
        setLichessNext(page.next)
      }
    } catch (e) {
      if (!ctrl.signal.aborted && !isAbort(e)) setError(failure(e, () => void fetchGames()))
    } finally {
      if (request.current === ctrl) setLoading(false)
    }
  }

  const changeMonth = async (m: string) => {
    const ctrl = begin()
    setMonth(m)
    setLoading(true)
    setError(null)
    try {
      const gs = await chesscomMonth(m, ctrl.signal)
      if (!ctrl.signal.aborted) setGames(gs)
    } catch (e) {
      if (!ctrl.signal.aborted && !isAbort(e)) setError(failure(e, () => void changeMonth(m)))
    } finally {
      if (request.current === ctrl) setLoading(false)
    }
  }

  const loadMoreLichess = async () => {
    if (!lichessNext) return
    const ctrl = begin()
    setLoadingMore(true)
    try {
      const page = await lichessGames(fetchedUser, lichessNext, ctrl.signal)
      if (ctrl.signal.aborted) return
      setGames((gs) => [...(gs ?? []), ...page.games])
      setLichessNext(page.next)
    } catch (e) {
      if (!ctrl.signal.aborted && !isAbort(e)) toast(errorText(e), 'error')
    } finally {
      if (request.current === ctrl) setLoadingMore(false)
    }
  }

  const review = async (g: RemoteGame) => {
    try {
      const row = await importRemote(g, fetchedUser)
      nav(`/review/${row.id}`)
    } catch {
      // its PGN didn't load
      toast(t('import.failed', { count: 1 }), 'error')
    }
  }

  const importAll = () =>
    exclusive(async () => {
      if (!games) return
      const list = games
      const username = fetchedUser
      let n = 0
      let failed = 0
      let already = 0
      for (const [i, g] of list.entries()) {
        if (cancelRef.current) break
        if (i % 10 === 0) setBusy({ done: i, total: list.length })
        if (have.has(g.externalId)) {
          already++
          continue
        }
        // one unreadable game must not stop the rest
        try {
          await importRemote(g, username)
          n++
        } catch {
          failed++
        }
      }
      setHave(await importedIds(list.map((g) => g.externalId)))
      if (n || !already) toast(t('import.imported', { count: n }), 'success')
      if (already) toast(t('import.alreadyHad', { count: already }))
      if (failed) toast(t('import.failed', { count: failed }), 'error')
    })

  const importPgn = (text: string) =>
    exclusive(async () => {
      // the names remembered from chess.com and Lichess tell which side is the user's
      const { rows, existing, failed } = await importPgnText(text, {
        usernames: [remembered('chesscom'), remembered('lichess')],
        onProgress: (done, total) => setBusy({ done, total }),
      })
      if (failed && rows.length) toast(t('import.failed', { count: failed }), 'error')
      if (!rows.length) {
        toast(t('analysis.invalidPgn'), 'error')
        return
      }
      if (rows.length > existing) toast(t('import.imported', { count: rows.length - existing }), 'success')
      if (existing) toast(t('import.alreadyHad', { count: existing }))
      setPgn('')
      setFromShare(false)
      if (rows.length === 1) nav(`/review/${rows[0].id}`)
      else nav('/games')
    })

  const progress = busy && busy.total > 1 && (
    <span className="tabular text-sm font-semibold text-fg-3" role="status">
      {t('import.importing', { done: busy.done, total: busy.total })}
    </span>
  )

  const monthLabel = (url: string) => {
    const [y, m] = url.split('/').slice(-2)
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(lang, { month: 'long', year: 'numeric' })
  }

  return (
    <div className="mx-auto max-w-3xl pb-8">
      <PageHeader title={t('import.title')} />
      <div className="px-4 lg:px-6">
        <Segmented
          className="mb-3"
          value={source}
          onChange={setSource}
          options={[
            { value: 'chesscom', label: t('import.chesscom') },
            { value: 'lichess', label: t('import.lichess') },
            { value: 'pgn', label: t('import.pgn') },
          ]}
        />

        {source !== 'pgn' ? (
          <>
            <Panel className="p-4">
              <label htmlFor="imp-user" className="mb-1.5 block text-sm font-bold text-fg-2">
                {t('import.username')}
              </label>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  void fetchGames()
                }}
              >
                <input
                  id="imp-user"
                  className="field"
                  value={user}
                  onChange={(e) => {
                    setUser(e.target.value)
                    // a reminder to type a name goes away once typing starts; a failed request keeps its Retry
                    if (error && !error.retry) setError(null)
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'imp-user-error' : undefined}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder={source === 'chesscom' ? 'hikaru' : 'DrNykterstein'}
                />
                {/* enabled when empty: submitting says what is missing instead of a silent grey button */}
                <button className="btn btn-primary shrink-0" disabled={loading}>
                  <MagnifyingGlass size={20} weight="bold" /> {t('import.fetch')}
                </button>
              </form>
              {error && (
                <div id="imp-user-error" role="alert" className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p className="flex items-start gap-1.5 text-ui font-semibold text-danger wrap-anywhere">
                    <WarningCircle size={18} weight="bold" className="mt-0.5 shrink-0" aria-hidden />
                    {error.text}
                  </p>
                  {error.retry && (
                    <button type="button" className="btn min-h-9 px-3 text-ui" onClick={error.retry}>
                      {t('common.retry')}
                    </button>
                  )}
                </div>
              )}
              {archives.length > 0 && (
                <div className="mt-3 flex items-center gap-2">
                  <label htmlFor="imp-month" className="text-sm font-bold text-fg-3">
                    {t('import.month')}
                  </label>
                  <select id="imp-month" className="field max-w-[240px] capitalize" value={month} onChange={(e) => void changeMonth(e.target.value)}>
                    {archives.map((a) => (
                      <option key={a} value={a}>
                        {monthLabel(a)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </Panel>

            {loading && (
              <div className="mt-3 grid gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            )}

            {games && !loading && (
              <Panel className="mt-3 overflow-hidden">
                <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                  <span className="tabular text-ui font-semibold text-fg-2">{games.length}</span>
                  {games.length > 0 && (
                    <div className="flex items-center gap-3">
                      {progress}
                      {busy ? (
                        <button className="btn btn-ghost -mr-2 min-h-9 text-ui" onClick={() => (cancelRef.current = true)}>
                          {t('common.cancel')}
                        </button>
                      ) : (
                        <button className="btn btn-ghost -mr-2 min-h-9 text-ui" onClick={() => void importAll()}>
                          <DownloadSimple size={18} weight="bold" /> {t('import.importAll')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {games.length === 0 && <EmptyState text={archives.length > 0 ? t('import.noneMonth') : t('import.none')} />}
                <ul className="divide-y divide-line">
                  {games.map((g) => {
                    const u = fetchedUser.toLowerCase()
                    const mine = g.white.toLowerCase() === u ? 'w' : g.black.toLowerCase() === u ? 'b' : null
                    const outcome = mine && g.result !== '*' ? userOutcome(g.result, mine) : null
                    return (
                      <li key={g.externalId} className="flex items-center gap-3 px-4 py-3">
                        <div className="min-w-0 flex-1">
                          <div className="text-base font-semibold wrap-anywhere">
                            <Players white={g.white} black={g.black} whiteElo={g.whiteElo} blackElo={g.blackElo} unknownElo="?" />
                          </div>
                          <div className="tabular text-sm text-fg-3">
                            {new Date(g.date).toLocaleDateString(lang)} {g.timeControl ? `· ${g.timeControl}` : ''}
                          </div>
                        </div>
                        <ResultChip result={g.result} outcome={outcome} />
                        <button className="btn min-h-10 px-3 text-ui" disabled={!!busy} onClick={() => void review(g)}>
                          {have.has(g.externalId) && <CheckCircle size={18} weight="fill" className="text-accent" />}
                          {t('games.review')}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                {source === 'lichess' && lichessNext && (
                  <div className="border-t border-line p-3 text-center">
                    <button className="btn" disabled={loadingMore} onClick={() => void loadMoreLichess()}>
                      {t('import.loadMore')}
                    </button>
                  </div>
                )}
              </Panel>
            )}
          </>
        ) : (
          <Panel className="p-4">
            {fromShare && pgn && (
              <p className="mb-3 text-ui text-fg-2" role="status">
                {t('import.sharedNote')}
              </p>
            )}
            <label htmlFor="imp-pgn" className="mb-1.5 block text-sm font-bold text-fg-3">
              {t('import.pastePgn')}
            </label>
            <textarea
              id="imp-pgn"
              className="field min-h-48 py-2 font-mono text-sm"
              value={pgn}
              onChange={(e) => setPgn(e.target.value)}
              placeholder={'[Event "?"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6'}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button className="btn btn-primary" disabled={!pgn.trim() || !!busy} onClick={() => void importPgn(pgn)}>
                {t('import.importPgn')}
              </button>
              <label className={`btn ${busy ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`} aria-disabled={!!busy}>
                <FileArrowUp size={20} weight="bold" /> {t('import.file')}
                <input
                  type="file"
                  accept=".pgn,text/plain"
                  className="sr-only"
                  disabled={!!busy}
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    // cleared first: picking the same file again must fire onChange
                    e.target.value = ''
                    if (f) await importPgn(await f.text())
                  }}
                />
              </label>
              {progress}
            </div>
          </Panel>
        )}
      </div>
    </div>
  )
}
