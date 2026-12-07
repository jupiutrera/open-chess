import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { CaretRight, Crown, LockIcon } from '@phosphor-icons/react'
import { PageHeader, Panel } from '../../ui/kit'
import { db, type EndgameRow } from '../../db/db'
import { PATTERNS, type EndgamePattern } from './patterns'
import { buildPath, pathKey, type PathNode } from './path'
import { PieceIcon } from '../../board/PieceIcon'
import { dueNow, endgameRowId, patternMastery } from './schedule'

/** Five dots of mastery: they fill in as the pattern's SM-2 cards belt up. */
function Belt({ tier, label }: { tier: number; label: string }) {
  return (
    <span className="flex items-center gap-1" aria-label={label} title={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${i <= tier ? 'bg-accent' : 'bg-raise-2'}`} aria-hidden />
      ))}
    </span>
  )
}

export default function Endgames() {
  const { t } = useTranslation()
  const rows = useLiveQuery(() => db.endgames.toArray(), [])
  const byId = useMemo(() => new Map((rows ?? []).map((r) => [r.id, r])), [rows])

  const sidesOf = (p: EndgamePattern): (EndgameRow | null)[] => [byId.get(endgameRowId(p.id, 'w')) ?? null, byId.get(endgameRowId(p.id, 'b')) ?? null]
  const isDue = (p: EndgamePattern) => sidesOf(p).some((r) => dueNow(r))
  const due = rows ? PATTERNS.filter(isDue) : []
  // due patterns first inside their category, then by curriculum order
  const sortPatterns = (list: EndgamePattern[]) => [...list].sort((a, b) => Number(isDue(b)) - Number(isDue(a)))

  return (
    <div className="mx-auto max-w-5xl pb-8">
      <PageHeader title={t('endgames.title')} />
      <div className="px-4 lg:px-6">
        <p className="mb-5 max-w-[65ch] text-fg-2">{t('endgames.intro')}</p>

        {rows && due.length > 0 && (
          <section className="mb-5" aria-label={t('endgames.dueSection')}>
            <h2 className="mb-2 text-base font-extrabold">
              {t('endgames.dueSection')} <span className="tabular text-sm font-semibold text-fg-3">{t('endgames.dueCount', { count: due.length })}</span>
            </h2>
            <Panel className="divide-y divide-line overflow-hidden">
              {sortPatterns(due).map((p) => (
                <PatternRow key={p.id} pattern={p} sides={sidesOf(p)} />
              ))}
            </Panel>
          </section>
        )}
        {rows && due.length === 0 && <p className="mb-5 rounded-ui-lg bg-panel p-4 text-ui text-fg-2">{t('endgames.nothingDue')}</p>}

        {rows && (
          <section aria-label={t('endgames.path')}>
            <h2 className="mb-4 text-base font-extrabold">{t('endgames.path')}</h2>
            <EndgamePath rows={rows} />
          </section>
        )}
      </div>
    </div>
  )
}

function PatternRow({ pattern, sides }: { pattern: EndgamePattern; sides: (EndgameRow | null)[] }) {
  const { t } = useTranslation()
  const tier = patternMastery(sides)
  const due = sides.some((r) => dueNow(r))
  return (
    <Link to={`/endgames/train/${pattern.id}`} className="flex items-center gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-raise">
      <Crown size={22} weight={tier >= 4 ? 'fill' : 'bold'} className={tier >= 4 ? 'shrink-0 text-accent' : 'shrink-0 text-fg-3'} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 font-bold">
          <span className="truncate">{t(`endgames.patterns.${pattern.id}.name`)}</span>
          {pattern.hard && <span className="rounded-full bg-raise px-2 py-0.5 text-xs font-bold text-fg-3">{t('endgames.hard')}</span>}
        </div>
        <div className="truncate text-sm text-fg-3">{t(`endgames.patterns.${pattern.id}.idea`)}</div>
      </div>
      {due && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" title={t('endgames.dueSection')} />}
      <Belt tier={tier} label={t('endgames.masteryLabel', { tier })} />
      <CaretRight size={18} className="text-fg-3" />
    </Link>
  )
}

/** Zigzag offsets of the snake: the eye walks down the road instead of scanning a shelf. */
const ZIGZAG = ['justify-start pl-2', 'justify-center', 'justify-end pr-2', 'justify-center'] as const

/**
 * The endgame path: every technique a node on one ordered road. Mastery fills the belt pips;
 * the frontier glows; sealed nodes show exactly what opens them. Free practice is still possible
 * for anything open — the road orders first exposure, it never cages.
 */
function EndgamePath({ rows }: { rows: EndgameRow[] }) {
  const nodes = useMemo(() => buildPath(pathKey(rows)), [rows])
  return (
    <ol className="grid gap-2 pb-4">
      {nodes.map((node, i) => (
        <li key={node.pattern.id} className={`flex ${ZIGZAG[i % ZIGZAG.length]}`}>
          <PathNodeCard node={node} />
        </li>
      ))}
    </ol>
  )
}

function PathNodeCard({ node }: { node: PathNode }) {
  const { t } = useTranslation()
  const { pattern, belt, state } = node
  const locked = state === 'locked'
  const piece = pattern.material.attacker[0] ?? 'p'
  const name = t(`endgames.patterns.${pattern.id}.name`)

  const circle = (
    <span
      className={`relative grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 transition-all ${
        state === 'mastered'
          ? 'border-accent bg-accent/15'
          : state === 'frontier'
            ? 'pop border-accent bg-panel shadow-[0_0_0_4px] shadow-accent/20'
            : locked
              ? 'border-line bg-panel-2'
              : 'border-line-strong bg-panel'
      }`}
    >
      {locked ? (
        <LockIcon size={20} weight="bold" className="text-fg-3" />
      ) : (
        <PieceIcon piece={piece} color={pattern.goal === 'hold' ? 'b' : 'w'} size={34} />
      )}
    </span>
  )

  const meta = (
    <span className="grid min-w-0">
      <span className={`text-sm font-bold leading-tight ${locked ? 'text-fg-3' : ''}`}>
        {name}
        {state === 'frontier' && <span className="ml-2 inline-block rounded-full bg-accent/15 px-2 py-0.5 text-xs font-bold whitespace-nowrap text-accent">{t('endgames.startHere')}</span>}
      </span>
      <span className="flex items-center gap-2">
        <Belt tier={belt} label={t('endgames.masteryLabel', { tier: belt })} />
        <span className="tabular text-xs text-fg-3">{t('endgames.eloFrom', { elo: pattern.baseElo })}</span>
      </span>
      {locked && <span className="text-xs text-fg-3">{t('endgames.lockedHint')}</span>}
    </span>
  )

  const cls = `flex items-center gap-3 rounded-2xl p-2 pe-4 ${locked ? 'opacity-70' : 'transition-colors hover:bg-raise'}`
  if (locked) {
    return (
      <div className={cls} aria-disabled title={t('endgames.lockedHint')}>
        {circle}
        {meta}
      </div>
    )
  }
  return (
    <Link to={`/endgames/train/${pattern.id}`} className={cls}>
      {circle}
      {meta}
    </Link>
  )
}
