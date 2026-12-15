import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  ArrowsClockwise,
  CircleNotch,
  DownloadSimple,
  EnvelopeSimple,
  Fire,
  GoogleLogo,
  SignOut,
  Trophy,
  UploadSimple,
  WarningCircle,
} from '@phosphor-icons/react'
import { EmptyState, LinkRow, PageHeader, Panel, RowChevron, SectionTitle, Skeleton, SkeletonText, TimeAgo, toast, timeAgo } from '../../ui/kit'
import { db, kvGet } from '../../db/db'
import { botGameDays } from '../../db/games'
import { getPuzzleRating } from '../puzzles/puzzlesData'
import { BOTS, botName, resolveBot, type Bot } from '../play/bots'
import { BotAvatar } from '../play/BotAvatar'
import { Avatar } from '../../board/PlayerBar'
import { cloneBot } from '../clone/clone'
import { useLeague } from '../league/store'
import { isProvisional } from '../league/league'
import { goalProgress } from '../goals/progress'
import { RatingChart } from './RatingChart'
import { useSettings } from '../../settings'
import { exportBackup, importBackup, signInWithEmail, signInWithGoogle, signOut, syncConfigured, syncNow, useSync } from '../../sync/sync'
import { saveTextFile } from '../../ui/files'
import { fmtDecimal, localDay } from '../../i18n/format'
import { PieceIcon } from '../../board/PieceIcon'
import { addOutcome, emptyWdl, gameOutcome, gameSpeed, outcomeScore, SPEEDS, userAccuracy, wdlGames, type Wdl } from './gameFilter'

/** The one sign for "no figure yet", everywhere on the page. */
const NONE = '–'

/** A row of "Against bots": a built-in bot, a clone, or every league rival together. */
type VsRow = Wdl & { key: string; kind: 'bot' | 'clone' | 'league'; bot?: Bot; name: string; rank: number }

/** Locale-aware integers and percentages (ratings are written without a thousands separator). */
function useNumbers(lang: string) {
  return useMemo(() => {
    const int = new Intl.NumberFormat(lang, { maximumFractionDigits: 0, useGrouping: false })
    const pct = new Intl.NumberFormat(lang, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })
    return { int: (n: number) => int.format(n), pct: (n: number) => pct.format(n / 100) }
  }, [lang])
}

export default function Profile() {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  const fmt = useNumbers(lang)
  const league = useLeague()
  const streak = useLiveQuery(async () => goalProgress(await db.puzzleAttempts.toArray(), await botGameDays()).streak, [])
  const data = useLiveQuery(async () => {
    // rows are streamed with each() and reduced to a few numbers, so the PGNs and
    // reviews of every game are never held in memory at once
    // distinct puzzles, as in the puzzles hub
    const solvedIds = new Set<string>()
    const history: { date: number; rating: number }[] = []
    const attemptsDone = db.puzzleAttempts.orderBy('date').each((a) => {
      if (a.deleted) return
      if (a.solved) solvedIds.add(a.puzzleId)
      if (a.ratingAfter !== undefined) history.push({ date: a.date, rating: a.ratingAfter })
    })
    let gamesPlayed = 0
    let accSum = 0
    let accN = 0
    const botResults = new Map<string, Wdl>()
    // the opponent's name as the game recorded it, for clones deleted since
    const botNames = new Map<string, string>()
    // the user's results overall, by colour and by speed
    const results = { all: emptyWdl(), w: emptyWdl(), b: emptyWdl(), ...Object.fromEntries(SPEEDS.map((sp) => [sp, emptyWdl()])) } as Record<string, Wdl>
    // results by opening (family name before the colon), for games where we know the user's side
    const byOpening = new Map<string, { n: number; points: number; accSum: number; accN: number; color: 'w' | 'b' }>()
    const gamesDone = db.games.each((g) => {
      if (g.deleted) return
      const uc = g.userColor
      // imported games of other players have no side and are not the user's; two-player games on this device are
      if (uc || g.source === 'local') gamesPlayed++
      if (!uc) return
      // the average is of standard chess, like the tables below: a variant's review is graded by another engine
      const acc = g.variant ? null : userAccuracy(g)
      if (acc !== null) {
        accSum += acc
        accN++
      }
      const outcome = gameOutcome(g)
      if (!outcome) return
      addOutcome(results.all, outcome)
      addOutcome(results[uc], outcome)
      // the per-speed and per-bot tables are about standard chess; variant games count only in the totals
      if (g.variant) return
      const speed = gameSpeed(g.timeControl)
      if (speed) addOutcome(results[speed], outcome)
      if (g.botId) {
        botResults.set(g.botId, addOutcome(botResults.get(g.botId) ?? emptyWdl(), outcome))
        botNames.set(g.botId, uc === 'w' ? g.black : g.white)
      }
      if (!g.opening) return
      // "B20 Sicilian Defense: …" and "B27 Sicilian Defense" are one family: the ECO code goes too
      const key = `${uc}|${g.opening.split(':')[0].replace(/^[A-E]\d\d\s+/, '').trim()}`
      const row = byOpening.get(key) ?? { n: 0, points: 0, accSum: 0, accN: 0, color: uc }
      row.n++
      row.points += outcomeScore(outcome)
      if (acc !== null) {
        row.accSum += acc
        row.accN++
      }
      byOpening.set(key, row)
    })
    const [rating, rush, , , cloneRows] = await Promise.all([
      getPuzzleRating(),
      kvGet<Record<string, number>>('rushBest', {}),
      attemptsDone,
      gamesDone,
      db.clones.toArray(),
    ])
    // every opponent with a botId, resolved as the game screen does: built-in bots in their usual order,
    // then clones, then the league's rivals in one row (each rival is met a few times at most)
    const clones = new Map(cloneRows.map((c) => [c.id, c]))
    const order = new Map(BOTS.map((b, i) => [b.id, i]))
    const rivals = emptyWdl()
    const vsBots: VsRow[] = []
    for (const [id, r] of botResults) {
      const ref = resolveBot(id)
      if (ref?.kind === 'rival') {
        rivals.w += r.w
        rivals.d += r.d
        rivals.l += r.l
      } else if (ref?.kind === 'builtin') {
        vsBots.push({ ...r, key: id, kind: 'bot', bot: ref.bot, name: ref.bot.name, rank: order.get(id) ?? BOTS.length })
      } else {
        const c = ref?.kind === 'clone' ? clones.get(ref.cloneId) : undefined
        vsBots.push({ ...r, key: id, kind: 'clone', bot: c ? cloneBot(c, '') : undefined, name: c?.name ?? botNames.get(id) ?? id, rank: BOTS.length })
      }
    }
    vsBots.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name))
    if (wdlGames(rivals)) vsBots.push({ ...rivals, key: 'league', kind: 'league', name: '', rank: BOTS.length + 1 })
    const openings = [...byOpening.entries()]
      .map(([key, r]) => ({ name: key.slice(2), n: r.n, color: r.color, score: (r.points / r.n) * 100, avgAcc: r.accN ? r.accSum / r.accN : null }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 10)
    return {
      rating: rating.rating,
      solved: solvedIds.size,
      gamesPlayed,
      avgAcc: accN ? accSum / accN : null,
      reviewed: accN,
      // the Puzzle Streak record shares the rushBest row but isn't a Rush score
      rushBest: Math.max(0, ...Object.entries(rush).flatMap(([k, v]) => (k === 'streak' ? [] : [v]))),
      history,
      vsBots,
      openings,
      results,
    }
  }, [])

  // Settings links here to the backup panel: bring it into view once the stats above it are laid out
  const { hash } = useLocation()
  const loaded = data !== undefined
  useEffect(() => {
    if (hash !== '#backup' || !loaded) return
    const el = document.getElementById('backup')
    el?.scrollIntoView({ block: 'start' })
    el?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }, [hash, loaded])

  const leagueValue =
    league === undefined ? undefined : league ? `${fmt.int(league.rating.rating)}${isProvisional(league.rating) ? '?' : ''}` : NONE
  const leagueSub = league === null ? t('profile.leagueNone') : league && isProvisional(league.rating) ? t('league.provisional') : undefined
  const hasResults = !!data && wdlGames(data.results.all) > 0

  return (
    <div className="mx-auto max-w-4xl pb-8">
      <PageHeader title={t('profile.title')} />
      <div className="grid gap-4 px-4 lg:px-6">
        <Panel className="grid grid-cols-2 divide-x divide-line overflow-hidden">
          <RatingBlock to="/puzzles" label={t('profile.puzzleRating')} value={data ? fmt.int(data.rating) : undefined} />
          <RatingBlock to="/league" label={t('profile.leagueRating')} value={leagueValue} sub={leagueSub} />
        </Panel>

        <Panel className="p-4">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
            <Stat label={t('profile.puzzlesSolved')} value={data && fmt.int(data.solved)} />
            <Stat label={t('profile.gamesPlayed')} value={data && fmt.int(data.gamesPlayed)} />
            <Stat
              label={t('profile.avgAccuracy')}
              value={data && (data.avgAcc != null ? fmt.pct(data.avgAcc) : NONE)}
              sub={data && data.reviewed > 0 ? t('profile.accuracyBasis', { count: data.reviewed }) : undefined}
            />
            <Stat label={t('profile.rushBest')} value={data && fmt.int(data.rushBest)} />
          </dl>
        </Panel>

        <LinkRow
          to="/goals"
          size="compact"
          icon={<Fire size={20} weight="fill" className="shrink-0 text-fg-3" aria-hidden />}
          title={t('goals.title')}
          sub={streak === undefined ? undefined : t('goals.streak', { count: streak })}
        />

        <Panel className="p-4">
          <SectionTitle className="mb-3">{t('profile.puzzleRatingHistory')}</SectionTitle>
          {!data ? (
            <Skeleton className="h-40 rounded-ui" />
          ) : data.history.length > 1 ? (
            <RatingChart points={data.history} lang={lang} label={t('profile.puzzleRating')} />
          ) : (
            <EmptyState className="p-0" text={t('profile.chartEmpty')}>
              <Link to="/puzzles/rated" className="btn">
                {t('profile.chartEmptyAction')}
              </Link>
            </EmptyState>
          )}
        </Panel>

        {data && !hasResults && (
          <Panel>
            <EmptyState text={t('profile.noGames')}>
              <Link to="/play" className="btn btn-primary">
                {t('home.playBot')}
              </Link>
            </EmptyState>
          </Panel>
        )}

        {data && hasResults && (
          <Panel className="overflow-hidden">
            <SectionTitle className="border-b border-line px-4 py-3">{t('profile.results')}</SectionTitle>
            <table className="w-full text-ui">
              <thead>
                <tr className="text-left text-xs font-bold text-fg-3">
                  <td className="w-full py-2 pl-4 sm:w-auto" />
                  <ColHead>{t('profile.colGames')}</ColHead>
                  <td className="hidden w-full sm:table-cell" aria-hidden />
                  <WdlHeads />
                </tr>
              </thead>
              <tbody>
                {(['all', 'w', 'b', ...SPEEDS] as const).map((k) => (
                  <ResultRow
                    key={k}
                    label={k === 'all' ? t('profile.overall') : k === 'w' ? t('profile.withWhite') : k === 'b' ? t('profile.withBlack') : t(`games.${k}`)}
                    r={data.results[k]}
                    int={fmt.int}
                  />
                ))}
              </tbody>
            </table>
          </Panel>
        )}

        {data && data.vsBots.length > 0 && (
          <Panel className="overflow-hidden">
            <SectionTitle className="border-b border-line px-4 py-3">{t('profile.vsBots')}</SectionTitle>
            <table className="w-full text-ui">
              <thead>
                <tr className="text-left text-xs font-bold text-fg-3">
                  <td className="w-full py-2 pl-4" />
                  <WdlHeads />
                </tr>
              </thead>
              <tbody>
                {data.vsBots.map((r) => (
                  <tr key={r.key} className="border-t border-line">
                    <th scope="row" className="py-2 pl-4 text-left font-semibold">
                      <span className="flex items-center gap-3">
                        <VsAvatar row={r} />
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          {r.kind === 'league' ? t('profile.leagueRivals') : r.bot && r.kind === 'bot' ? botName(r.bot, lang) : r.name}
                          {r.bot && <span className="tabular ml-1.5 font-normal text-fg-3">{fmt.int(r.bot.elo)}</span>}
                        </span>
                      </span>
                    </th>
                    <WdlCells r={r} int={fmt.int} />
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        )}

        {data && data.openings.length > 0 && (
          <Panel className="overflow-hidden">
            <SectionTitle className="border-b border-line px-4 py-3">{t('profile.byOpening')}</SectionTitle>
            <table className="w-full text-ui">
              <thead>
                <tr className="text-left text-xs font-bold text-fg-3">
                  <td className="w-full py-2 pl-4" />
                  <ColHead>{t('profile.colGames')}</ColHead>
                  <ColHead>{t('profile.colScore')}</ColHead>
                  <ColHead last>{t('profile.colAccuracy')}</ColHead>
                </tr>
              </thead>
              <tbody>
                {data.openings.map((o) => (
                  <tr key={o.color + o.name} className="border-t border-line">
                    <th scope="row" className="py-2.5 pl-4 text-left font-semibold">
                      <span className="flex items-center gap-3">
                        <PieceIcon piece="k" color={o.color} size={22} />
                        <span className="min-w-0 [overflow-wrap:anywhere]">{o.name}</span>
                      </span>
                    </th>
                    <td className="tabular px-2 text-right text-fg-2">{fmt.int(o.n)}</td>
                    <td className="tabular px-2 text-right font-bold">{fmt.int(o.score)}</td>
                    <td className="tabular pr-4 pl-2 text-right text-fg-2">{o.avgAcc !== null ? fmtDecimal(o.avgAcc) : NONE}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        )}

        {/* without a Supabase project there is nothing the player can set up here, so the panel is left out */}
        {syncConfigured && <SyncPanel lang={lang} />}
        <BackupPanel />
      </div>
    </div>
  )
}

/** One of the two ratings: the big number, its name, and the screen where it moves. */
function RatingBlock({ to, label, value, sub }: { to: string; label: string; value: string | undefined; sub?: string }) {
  return (
    <Link to={to} className="row-link group relative block p-4 hover:bg-raise">
      <span className="flex items-center justify-between gap-2 text-sm font-bold text-fg-3">
        {label}
        <RowChevron />
      </span>
      <span className="tabular mt-1 block text-display leading-none font-extrabold">{value ?? <SkeletonText width="3ch" />}</span>
      {sub && <span className="mt-2 block text-sm text-fg-2 text-pretty">{sub}</span>}
    </Link>
  )
}

function Stat({ label, value, sub }: { label: string; value: string | undefined; sub?: string }) {
  return (
    <div>
      <dt className="text-sm text-fg-3">{label}</dt>
      <dd className="tabular mt-0.5 text-xl leading-tight font-bold">{value ?? <SkeletonText width="2.5ch" />}</dd>
      {sub && <dd className="text-xs text-fg-3">{sub}</dd>}
    </div>
  )
}

function ColHead({ children, last = false }: { children: ReactNode; last?: boolean }) {
  return (
    <th scope="col" className={`py-2 text-right align-bottom whitespace-nowrap ${last ? 'pr-4 pl-2' : 'px-2'}`}>
      {children}
    </th>
  )
}

/** Won, drawn and lost headings; the swatch ties each word to its segment of the result bars. */
function WdlHeads() {
  const { t } = useTranslation()
  return (
    <>
      <ColHead>
        <Swatch className="bg-win-text" /> {t('profile.won')}
      </ColHead>
      <ColHead>
        <Swatch className="bg-side-draw" /> {t('profile.drawn')}
      </ColHead>
      <ColHead last>
        <Swatch className="bg-loss-text" /> {t('profile.lost')}
      </ColHead>
    </>
  )
}

const Swatch = ({ className }: { className: string }) => <span className={`inline-block h-2 w-2 rounded-full align-middle ${className}`} aria-hidden />

function WdlCells({ r, int }: { r: Wdl; int: (n: number) => string }) {
  return (
    <>
      <td className="tabular px-2 text-right font-bold text-win-text">{int(r.w)}</td>
      <td className="tabular px-2 text-right text-fg-2">{int(r.d)}</td>
      <td className="tabular pr-4 pl-2 text-right font-bold text-loss-text">{int(r.l)}</td>
    </>
  )
}

/** Won, drawn and lost as one bar, with a gap between segments so they part without colour. The table gives the figures. */
function WdlBar({ r }: { r: Wdl }) {
  return (
    <span className="flex h-2 w-full gap-0.5" aria-hidden>
      {r.w > 0 && <span className="rounded-full bg-win-text" style={{ flex: `${r.w} 0 0` }} />}
      {r.d > 0 && <span className="rounded-full bg-side-draw" style={{ flex: `${r.d} 0 0` }} />}
      {r.l > 0 && <span className="rounded-full bg-loss-text" style={{ flex: `${r.l} 0 0` }} />}
    </span>
  )
}

/** One line of the results table. On a phone the bar takes a line of its own, at full width. Empty speeds are skipped. */
function ResultRow({ label, r, int }: { label: string; r: Wdl; int: (n: number) => string }) {
  const n = wdlGames(r)
  if (!n) return null
  return (
    <>
      <tr className="border-t border-line">
        <th scope="row" className="pt-2.5 pb-1 pl-4 text-left font-semibold whitespace-nowrap sm:pb-2.5">
          {label}
        </th>
        <td className="tabular px-2 text-right text-fg-2">{int(n)}</td>
        <td className="hidden px-2 sm:table-cell">
          <WdlBar r={r} />
        </td>
        <WdlCells r={r} int={int} />
      </tr>
      <tr className="sm:hidden" aria-hidden>
        <td colSpan={5} className="px-4 pb-2.5">
          <WdlBar r={r} />
        </td>
      </tr>
    </>
  )
}

function VsAvatar({ row }: { row: VsRow }) {
  if (row.bot) return <BotAvatar bot={row.bot} size={32} />
  if (row.kind === 'league')
    return (
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-ui bg-raise text-fg-2" aria-hidden>
        <Trophy size={18} weight="bold" />
      </span>
    )
  return <Avatar label={row.name} size={32} />
}

function SyncPanel({ lang }: { lang: string }) {
  const { t } = useTranslation()
  const { user, syncing, lastSync, error } = useSync()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  return (
    <Panel className="p-4">
      <SectionTitle className="mb-2">{t('profile.sync')}</SectionTitle>
      {user ? (
        <div className="grid gap-3">
          <p className="text-ui text-fg-2 [overflow-wrap:anywhere]">{t('profile.signedAs', { email: user.email })}</p>
          <p className="text-sm text-fg-3">
            <Trans i18nKey="profile.lastSync" values={{ when: lastSync ? timeAgo(lastSync, lang) : t('profile.never') }} components={{ time: lastSync ? <TimeAgo ts={lastSync} lang={lang} /> : <span /> }} />
          </p>
          {error && <p className="text-sm font-semibold text-danger">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => void syncNow()} disabled={syncing}>
              <ArrowsClockwise size={18} weight="bold" className={syncing ? 'animate-spin motion-reduce:animate-none' : ''} /> {t('profile.syncNow')}
            </button>
            <button className="btn" onClick={() => void signOut()}>
              <SignOut size={18} weight="bold" /> {t('profile.signOut')}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          <form
            className="grid gap-2"
            onSubmit={async (e) => {
              e.preventDefault()
              // one request per tap: a second tap while the first is on its way would send a second email
              if (sending) return
              setSending(true)
              try {
                await signInWithEmail(email)
                setSent(true)
              } catch (err) {
                toast(err instanceof Error ? err.message : t('common.error'), 'error')
              } finally {
                setSending(false)
              }
            }}
          >
            <label htmlFor="sync-email" className="text-sm font-bold text-fg-3">
              {t('profile.email')}
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="sync-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                className="field min-w-0 flex-1 basis-56"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button className="btn btn-primary" disabled={sending} aria-busy={sending}>
                {sending ? (
                  <CircleNotch size={18} weight="bold" className="animate-spin motion-reduce:animate-none" />
                ) : (
                  <EnvelopeSimple size={18} weight="bold" />
                )}{' '}
                {sending ? t('profile.sending') : t('profile.sendLink')}
              </button>
            </div>
            {sent && (
              <p className="text-sm text-fg-2" role="status">
                {t('profile.linkSent')}
              </p>
            )}
          </form>
          <button className="btn" onClick={() => void signInWithGoogle().catch((e) => toast(String(e.message ?? e), 'error'))}>
            <GoogleLogo size={18} weight="bold" /> {t('profile.google')}
          </button>
        </div>
      )}
    </Panel>
  )
}

function BackupPanel() {
  const { t } = useTranslation()
  const file = useRef<HTMLInputElement>(null)
  // a failed export or restore stays on screen, with its cause, until the next attempt
  const [error, setError] = useState<string | null>(null)
  const download = async () => {
    setError(null)
    try {
      await saveTextFile(`open-chess-${localDay()}.json`, await exportBackup(), 'application/json')
    } catch {
      // saveTextFile already ignores the share sheet being closed
      setError(t('profile.exportError'))
    }
  }
  const restore = async (f: File) => {
    setError(null)
    try {
      await importBackup(await f.text())
      toast(t('profile.restored'), 'success')
    } catch (e) {
      // importBackup checks the whole file before writing, so a bad file leaves everything as it was
      const msg = e instanceof Error ? e.message : ''
      setError(
        e instanceof SyntaxError || msg === 'not an Open Chess backup'
          ? t('profile.backupNotOurs')
          : msg.startsWith('bad ')
            ? t('profile.backupDamaged')
            : t('profile.backupReadError'),
      )
    }
  }
  return (
    <Panel className="p-4">
      <div id="backup" className="scroll-mt-4">
        <SectionTitle className="mb-3 outline-none" tabIndex={-1}>
          {t('profile.backup')}
        </SectionTitle>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => void download()}>
            <DownloadSimple size={18} weight="bold" /> {t('profile.export')}
          </button>
          {/* a real button, so the focus ring shows; it opens the hidden file input */}
          <button className="btn" onClick={() => file.current?.click()}>
            <UploadSimple size={18} weight="bold" /> {t('profile.importBackup')}
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) void restore(f)
            }}
          />
        </div>
        {error && (
          <p role="alert" className="mt-3 flex items-start gap-2 text-sm font-semibold text-danger">
            <WarningCircle size={18} weight="bold" className="mt-px shrink-0" aria-hidden />
            {error}
          </p>
        )}
      </div>
    </Panel>
  )
}
