import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useTranslation } from 'react-i18next'
import { BookOpen, DownloadSimple, Plus } from '@phosphor-icons/react'
import { Chess } from 'chess.js'
import { Sheet, Segmented, toast } from '../../ui/kit'
import { PieceIcon } from '../../board/PieceIcon'
import { Board } from '../../board/Board'
import { STARTER_PACKS, installPack, validLines, type StarterPack } from './starterPacks'
import { packTheory } from './theory'
import { localize, localizeList } from '../../i18n/content'
import type { Lang } from '../../settings'
import { importPgn } from './pgnImport'
import { suggestLines, type GameLineInput } from './suggestLines'
import { addLine } from './repertoire'
import { parseGame } from '../review/analyze'
import { db } from '../../db/db'

/** The zero-setup onboarding: one tap installs a curated repertoire and the drill has content. */
export function StarterPacks({ onInstalled }: { onInstalled?: () => void }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<string | null>(null)
  const [theoryPack, setTheoryPack] = useState<StarterPack | null>(null)

  const install = async (pack: StarterPack) => {
    setBusy(pack.id)
    try {
      const added = await installPack(pack)
      toast(t('openings.packs.added', { count: added }))
      onInstalled?.()
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mt-4">
      <h2 className="mb-1 text-sm font-extrabold uppercase tracking-wide text-fg-3">{t('openings.packs.title')}</h2>
      <p className="mb-3 text-sm text-fg-2">{t('openings.packs.blurb')}</p>
      <ul className="grid gap-2">
        {STARTER_PACKS.map((pack) => (
          <li key={pack.id} className="flex items-center gap-3 rounded-lg bg-panel-2 p-3">
            <PieceIcon piece="k" color={pack.color} size={30} />
            <div className="min-w-0 flex-1">
              <div className="font-bold">{t(`openings.packs.${pack.nameKey}`)}</div>
              <div className="text-sm text-fg-3">
                {t(`openings.packs.${pack.descKey}`)}{' '}
                <span className="tabular">
                  · {t('openings.packs.lines', { count: validLines(pack).length })}
                </span>
              </div>
            </div>
            <button
              className="btn btn-ghost shrink-0"
              onClick={() => setTheoryPack(pack)}
              aria-label={t('openings.theory.button')}
              title={t('openings.theory.button')}
            >
              <BookOpen size={18} weight="bold" />
            </button>
            <button className="btn btn-primary" disabled={busy !== null} onClick={() => void install(pack)}>
              <Plus size={16} weight="bold" /> {busy === pack.id ? '…' : t('openings.packs.add')}
            </button>
          </li>
        ))}
      </ul>
      <TheorySheet pack={theoryPack} onClose={() => setTheoryPack(null)} />
    </div>
  )
}

/** The position a system is recognized by: the first line of its pack, a few moves in. */
function signatureFen(pack: StarterPack, ply: number): string | null {
  const line = validLines(pack)[0]
  if (!line) return null
  const chess = new Chess()
  try {
    for (const san of line.split(' ').filter(Boolean).slice(0, ply)) chess.move(san)
    return chess.fen()
  } catch {
    return null
  }
}

/**
 * Goals-and-plans sheet for one starter pack: what the system tries to achieve, both sides'
 * plans, and the mistakes that ruin it — the layer of understanding the drillable lines assume.
 */
export function TheorySheet({ pack, onClose }: { pack: StarterPack | null; onClose: () => void }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const theory = pack ? packTheory(pack.id) : null
  const fen = useMemo(() => (pack && theory ? signatureFen(pack, theory.signaturePly) : null), [pack, theory])
  if (!pack || !theory) return <Sheet open={false} onClose={onClose}>{null}</Sheet>

  const bullets = (titleKey: string, items: string[]) => (
    <section>
      <h3 className="mb-1 text-xs font-extrabold uppercase tracking-wide text-fg-3">{t(titleKey)}</h3>
      <ul className="grid gap-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm leading-snug text-fg-2">
            <span className="text-accent" aria-hidden>•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )

  return (
    <Sheet open onClose={onClose} title={t(`openings.packs.${pack.nameKey}`)}>
      <div className="grid gap-4 pb-2">
        {fen && (
          <figure className="grid gap-1.5">
            <div className="mx-auto w-44 max-w-full overflow-hidden rounded-lg">
              <Board fen={fen} orientation={pack.color} movable="none" />
            </div>
            <figcaption className="text-center text-xs text-fg-3">{t('openings.theory.signatureTitle')}</figcaption>
          </figure>
        )}
        <section>
          <h3 className="mb-1 text-xs font-extrabold uppercase tracking-wide text-fg-3">{t('openings.theory.goalTitle')}</h3>
          <p className="text-sm leading-snug text-fg-2">{localize(theory.goal, lang, `theory.${pack.id}.goal`)}</p>
        </section>
        {bullets('openings.theory.plansTitle', localizeList(theory.plans, lang, `theory.${pack.id}.plans`))}
        {bullets('openings.theory.opponentTitle', localizeList(theory.opponent, lang, `theory.${pack.id}.opponent`))}
        {bullets('openings.theory.mistakesTitle', localizeList(theory.mistakes, lang, `theory.${pack.id}.mistakes`))}
      </div>
    </Sheet>
  )
}

/** Paste-a-study repertoire import: every game in the PGN becomes one drillable line. */
export function ImportPgnSheet({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone?: () => void }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [color, setColor] = useState<'w' | 'b'>('w')
  const [busy, setBusy] = useState(false)

  const go = async () => {
    setBusy(true)
    try {
      const result = await importPgn(text, color)
      if (result.linesAdded) {
        toast(t('openings.import.done', { count: result.linesAdded }))
        setText('')
        onClose()
        onDone?.()
      } else {
        toast(t('openings.import.none'))
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={t('openings.import.title')}>
      <Segmented
        value={color}
        onChange={(c) => setColor(c === 'b' ? 'b' : 'w')}
        label={t('openings.import.side')}
        options={[
          { value: 'w', label: t('common.white') },
          { value: 'b', label: t('common.black') },
        ]}
      />
      <label className="mb-1.5 mt-3 block text-sm font-bold text-fg-2" htmlFor="pgn-paste">
        {t('openings.import.label')}
      </label>
      <textarea
        id="pgn-paste"
        data-autofocus
        className="field mb-1 h-40 w-full font-mono text-xs"
        placeholder={'[Event "My repertoire"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 *'}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <p className="mb-3 text-xs text-fg-3">{t('openings.import.hint')}</p>
      <button className="btn btn-primary btn-lg w-full" disabled={busy || !text.trim()} onClick={() => void go()}>
        <DownloadSimple size={18} weight="bold" /> {busy ? '…' : t('openings.import.go')}
      </button>
    </Sheet>
  )
}

/**
 * Repertoire suggestions mined from the user's own games: sequences at least three games share,
 * still untrained. One tap makes the habit deliberate — the easiest yes in the whole hub, because
 * the line is already theirs.
 */
export function SuggestedLines({ onAdded }: { onAdded?: () => void }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())

  const suggestions = useLiveQuery(async () => {
    const rows = await db.games.toArray()
    const games: GameLineInput[] = []
    for (const row of rows) {
      if (row.deleted || row.variant || !row.userColor) continue
      try {
        const parsed = parseGame(row.pgn)
        // standard-start games only: a scan over chess960 or setup positions teaches nothing reusable
        if (parsed.startFen !== 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') continue
        games.push({ sans: parsed.moves.map((m) => m.san), color: row.userColor })
      } catch {
        // a pgn that does not parse is skipped, never fatal — the same mercy the review queue shows
      }
    }
    if (games.length < 3) return []
    const trained = (await db.repertoire.toArray()).filter((r) => !r.deleted && !r.inactive)
    return suggestLines(games, trained)
  }, [])

  const visible = useMemo(
    () => (suggestions ?? []).filter((sg) => !dismissed.has(sg.sans.join(' ') + sg.color)),
    [suggestions, dismissed],
  )
  if (!visible.length) return null

  const add = async (sg: (typeof visible)[number]) => {
    const key = sg.sans.join(' ') + sg.color
    setBusy(key)
    try {
      const added = await addLine(sg.sans, sg.color)
      toast(t('openings.packs.added', { count: added }))
      // whether or not cards were new, the suggestion has served its purpose here
      setDismissed((d) => new Set(d).add(key))
      onAdded?.()
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mt-4">
      <h2 className="mb-1 text-sm font-extrabold uppercase tracking-wide text-fg-3">{t('openings.suggestTitle')}</h2>
      <p className="mb-3 text-sm text-fg-2">{t('openings.suggestBlurb')}</p>
      <ul className="grid gap-2">
        {visible.map((sg) => (
          <li key={sg.sans.join(' ') + sg.color} className="flex items-center gap-3 rounded-lg bg-panel-2 p-3">
            <PieceIcon piece="p" color={sg.color} size={30} />
            <div className="min-w-0 flex-1">
              <div className="truncate font-bold">{sg.sans.slice(0, 7).join(' ')}{sg.sans.length > 7 ? '…' : ''}</div>
              <div className="text-sm text-fg-3 tabular">{t('openings.suggestGames', { count: sg.games })}</div>
            </div>
            <button className="btn btn-primary" disabled={busy !== null} onClick={() => void add(sg)}>
              <Plus size={16} weight="bold" /> {busy === sg.sans.join(' ') + sg.color ? '…' : t('openings.packs.add')}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
