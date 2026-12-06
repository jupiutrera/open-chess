import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DownloadSimple, Plus } from '@phosphor-icons/react'
import { Sheet, Segmented, toast } from '../../ui/kit'
import { PieceIcon } from '../../board/PieceIcon'
import { STARTER_PACKS, installPack, validLines, type StarterPack } from './starterPacks'
import { importPgn } from './pgnImport'

/** The zero-setup onboarding: one tap installs a curated repertoire and the drill has content. */
export function StarterPacks({ onInstalled }: { onInstalled?: () => void }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<string | null>(null)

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
            <button className="btn btn-primary" disabled={busy !== null} onClick={() => void install(pack)}>
              <Plus size={16} weight="bold" /> {busy === pack.id ? '…' : t('openings.packs.add')}
            </button>
          </li>
        ))}
      </ul>
    </div>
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
