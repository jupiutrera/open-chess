import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { DownloadSimple, Eye, EyeSlash, Warning } from '@phosphor-icons/react'
import { ConfirmSheet, LinkRow, PageHeader, Panel, Segmented, Toggle } from '../../ui/kit'
import { resetTraining } from './resetTraining'
import { useSettings, BOARD_THEMES, PIECE_SETS, SOUND_SETS, LANGS, LANG_NAMES } from '../../settings'
import { play, preloadSounds } from '../../chess/sounds'
import { REPO_URL } from '../../ui/links'

const KNIGHTS = import.meta.glob('../../assets/pieces/*/wN.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const KINGS = import.meta.glob('../../assets/pieces/*/bK.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const pieceUrl = (all: Record<string, string>, set: string) => Object.entries(all).find(([k]) => k.includes(`/${set}/`))?.[1]

export default function SettingsPage() {
  const { t } = useTranslation()
  const s = useSettings()
  // the token is pasted from another page: showing it lets the player check what was pasted
  const [showToken, setShowToken] = useState(false)
  const [resetAsk, setResetAsk] = useState(false)
  const [resetGames, setResetGames] = useState(false)
  // arriving from the explorer's Lichess token popup: bring the token field into view and focus it
  const { hash } = useLocation()
  useEffect(() => {
    if (hash !== '#lichess-token') return
    const el = document.getElementById('lichess-token')
    el?.scrollIntoView({ block: 'center' })
    el?.focus({ preventScroll: true })
  }, [hash])
  return (
    <div className="mx-auto max-w-2xl pb-8">
      <PageHeader title={t('settings.title')} />
      <div className="grid gap-4 px-4 lg:px-6">
        <Panel className="grid gap-4 p-4">
          <div>
            <div className="mb-1.5 text-sm font-bold text-fg-3">{t('settings.language')}</div>
            <div className="grid grid-cols-3 gap-1.5">
              {LANGS.map((l) => (
                <button
                  key={l}
                  lang={l}
                  onClick={() => s.set({ lang: l })}
                  aria-pressed={s.lang === l}
                  className={`min-h-11 rounded-md text-ui font-bold ${
                    s.lang === l ? 'bg-raise-2 text-fg ring-2 ring-accent' : 'bg-panel-2 text-fg-2 hover:bg-raise'
                  }`}
                >
                  {LANG_NAMES[l]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-sm font-bold text-fg-3">{t('settings.theme')}</div>
            <Segmented
              value={s.theme}
              onChange={(theme) => s.set({ theme })}
              options={[
                { value: 'system', label: t('settings.system') },
                { value: 'dark', label: t('settings.dark') },
                { value: 'light', label: t('settings.light') },
                { value: 'paper', label: t('settings.paper') },
              ]}
            />
          </div>
          <div>
            <div className="mb-1.5 text-sm font-bold text-fg-3">{t('settings.board')}</div>
            <div className="grid grid-cols-5 gap-2">
              {BOARD_THEMES.map((b) => (
                // data-board gives the swatch that theme's square colours, the same ones the board uses
                <button
                  key={b}
                  data-board={b}
                  onClick={() => s.set({ board: b })}
                  className={`grid aspect-square grid-cols-2 overflow-hidden rounded-md transition-transform duration-150 active:scale-[0.97] ${
                    s.board === b ? 'ring-3 ring-accent ring-offset-2 ring-offset-panel' : ''
                  }`}
                  aria-label={t(`settings.boardColors.${b}`)}
                  aria-pressed={s.board === b}
                >
                  <span style={{ background: 'var(--sq-light)' }} />
                  <span style={{ background: 'var(--sq-dark)' }} />
                  <span style={{ background: 'var(--sq-dark)' }} />
                  <span style={{ background: 'var(--sq-light)' }} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-sm font-bold text-fg-3">{t('settings.pieces')}</div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {PIECE_SETS.map((p) => (
                <button
                  key={p}
                  onClick={() => s.set({ pieces: p })}
                  aria-pressed={s.pieces === p}
                  className={`flex flex-col items-center gap-1 rounded-lg p-2 transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                    s.pieces === p ? 'bg-raise-2 ring-2 ring-accent' : 'bg-panel-2 hover:bg-raise'
                  }`}
                >
                  <span className="flex">
                    <img src={pieceUrl(KNIGHTS, p)} width={38} height={38} alt="" />
                    <img src={pieceUrl(KINGS, p)} width={38} height={38} alt="" />
                  </span>
                  <span className="text-xs font-semibold capitalize text-fg-2">{p}</span>
                </button>
              ))}
            </div>
          </div>
        </Panel>

        <Panel className="divide-y divide-line px-4">
          <Toggle checked={s.sound} onChange={(v) => s.set({ sound: v })} label={t('settings.sound')} />
          {s.sound && (
            <div className="py-3">
              <div className="mb-1.5 text-sm font-bold text-fg-3">{t('settings.soundSet')}</div>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                {SOUND_SETS.map((set) => (
                  <button
                    key={set}
                    onClick={() => {
                      s.set({ soundSet: set })
                      preloadSounds(set)
                      // let the user hear it: a move, then a capture
                      play('move')
                      setTimeout(() => play('capture'), 380)
                    }}
                    aria-pressed={s.soundSet === set}
                    className={`min-h-11 rounded-md text-ui font-bold ${
                      s.soundSet === set ? 'bg-raise-2 text-fg ring-2 ring-accent' : 'bg-panel-2 text-fg-2 hover:bg-raise'
                    }`}
                  >
                    {t(`settings.soundSets.${set}`)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <Toggle checked={s.haptics} onChange={(v) => s.set({ haptics: v })} label={t('settings.haptics')} />
          <Toggle checked={s.coords} onChange={(v) => s.set({ coords: v })} label={t('settings.coords')} />
          <Toggle checked={s.showDests} onChange={(v) => s.set({ showDests: v })} label={t('settings.showDests')} />
          <Toggle checked={s.boardNotes} onChange={(v) => s.set({ boardNotes: v })} label={t('settings.boardNotes')} hint={t('settings.boardNotesHint')} />
          <Toggle checked={s.chatAssistant} onChange={(v) => s.set({ chatAssistant: v })} label={t('settings.chatAssistant')} hint={t('settings.chatAssistantHint')} />
          <Toggle checked={s.animation} onChange={(v) => s.set({ animation: v })} label={t('settings.animation')} />
          <Toggle checked={s.highContrast} onChange={(v) => s.set({ highContrast: v })} label={t('settings.highContrast')} hint={t('settings.highContrastHint')} />
          <Toggle checked={s.autoQueen} onChange={(v) => s.set({ autoQueen: v })} label={t('settings.autoQueen')} />
          <div>
            <div className="mb-1.5 text-sm font-bold text-fg-3">{t('settings.playAs')}</div>
            <Segmented
              value={s.playAs}
              onChange={(playAs) => s.set({ playAs })}
              options={[
                { value: 'any', label: t('settings.playAsAny') },
                { value: 'w', label: t('common.white') },
                { value: 'b', label: t('common.black') },
              ]}
            />
            <p className="mt-1 text-sm text-fg-3">{t('settings.playAsHint')}</p>
          </div>
        </Panel>

        <Panel className="grid gap-4 p-4">
          <div>
            <label htmlFor="depth" className="flex items-center justify-between font-semibold">
              {t('settings.reviewDepth')} <span className="tabular text-fg-2">{s.reviewDepth}</span>
            </label>
            <input
              id="depth"
              type="range"
              min={10}
              max={24}
              value={s.reviewDepth}
              onChange={(e) => s.set({ reviewDepth: Number(e.target.value) })}
              className="mt-2 w-full accent-[var(--accent)]"
            />
            <p className="text-sm text-fg-3">{t('settings.reviewDepthHelp')}</p>
          </div>
          <div>
            <label htmlFor="opponent-band" className="font-semibold">
              {t('settings.opponentModel')}
            </label>
            <select
              id="opponent-band"
              className="field mt-2 w-full"
              value={s.opponentBand}
              onChange={(e) => s.set({ opponentBand: e.target.value as typeof s.opponentBand })}
            >
              <option value="masters">{t('settings.bandMasters')}</option>
              {['1200', '1400', '1600', '1800', '2000', '2200', '2500'].map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <p className="mt-1 text-sm text-fg-3">{t('settings.opponentModelHelp')}</p>
          </div>
          <div>
            <label htmlFor="lichess-token" className="font-semibold">
              {t('settings.lichessToken')}
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="lichess-token"
                type={showToken ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                className="field min-w-0 flex-1 font-mono text-sm"
                value={s.lichessToken}
                onChange={(e) => s.set({ lichessToken: e.target.value })}
                placeholder="lip_…"
              />
              <button
                type="button"
                className="btn btn-icon"
                onClick={() => setShowToken((v) => !v)}
                aria-label={t(showToken ? 'settings.hideToken' : 'settings.showToken')}
                title={t(showToken ? 'settings.hideToken' : 'settings.showToken')}
                aria-controls="lichess-token"
              >
                {showToken ? <EyeSlash size={20} weight="bold" /> : <Eye size={20} weight="bold" />}
              </button>
            </div>
            <p className="mt-1 text-sm text-fg-3">
              {t('settings.lichessTokenHelp')}{' '}
              <a href="https://lichess.org/account/oauth/token" target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-2">
                lichess.org/account/oauth/token
              </a>
            </p>
          </div>
        </Panel>

        {/* the backup lives on the profile; this is the way to it from where people look for data tasks */}
        <LinkRow
          to="/profile#backup"
          size="compact"
          icon={<DownloadSimple size={20} weight="bold" className="shrink-0 text-fg-3" aria-hidden />}
          title={t('profile.backup')}
          sub={t('settings.backupSub')}
        />

        <Panel className="border-2 border-danger/50 p-4" data-testid="reset-training">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-danger">
            <Warning size={20} weight="fill" aria-hidden /> {t('settings.reset.title')}
          </h2>
          <p className="mt-1 text-sm text-fg-2">{t('settings.reset.body')}</p>
          <label className="mt-3 flex min-h-11 items-center gap-3 text-sm font-semibold">
            <input type="checkbox" className="h-5 w-5 accent-danger" checked={resetGames} onChange={(e) => setResetGames(e.target.checked)} data-testid="reset-games" />
            {t('settings.reset.games')}
          </label>
          <button className="btn btn-danger mt-2 w-full" onClick={() => setResetAsk(true)} data-testid="reset-open">
            {t('settings.reset.button')}
          </button>
        </Panel>
        <ConfirmSheet
          open={resetAsk}
          title={t('settings.reset.confirmTitle')}
          body={resetGames ? t('settings.reset.confirmBodyGames') : t('settings.reset.confirmBody')}
          confirmLabel={t('settings.reset.confirm')}
          onCancel={() => setResetAsk(false)}
          onConfirm={() => {
            setResetAsk(false)
            // a fresh start everywhere: the reload drops every in-memory copy of the old record
            void resetTraining({ games: resetGames }).then(() => window.location.reload())
          }}
        />

        <p className="px-1 text-sm text-fg-3">
          {t('settings.about')}{' '}
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-2">
            {t('settings.source')}
          </a>
        </p>
      </div>
    </div>
  )
}
