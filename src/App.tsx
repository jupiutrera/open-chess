import { useEffect } from 'react'
import { HashRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { App as CapApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { useTranslation } from 'react-i18next'
import i18n from 'i18next'
import { StatusBar, Style } from '@capacitor/status-bar'
import { Layout } from './ui/Layout'
import { UpdateBanner } from './ui/UpdateBanner'
import { requestPersistentStorage } from './ui/files'
import { Toaster, closeTopOverlay, toast } from './ui/kit'
import { applyDocumentSettings, useResolvedTheme, useSettings } from './settings'
import { startSync } from './sync/sync'
import { startAutoSync } from './features/import/autoSync'
import { startAnalysisQueue } from './features/review/analysisQueue'
import { preloadSounds } from './chess/sounds'
import { onShare, useSharedPgn } from './features/import/shared'
import { APP_ROUTES } from './ui/routes'

/** Android hardware back button closes the open sheet or menu first, then follows router history. */
function BackButton() {
  const nav = useNavigate()
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const h = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (closeTopOverlay()) return
      if (canGoBack && location.hash !== '#/') nav(-1)
      else void CapApp.exitApp()
    })
    return () => void h.then((x) => x.remove())
  }, [nav])
  return null
}

/** A game shared from another Android app opens the import screen with it. */
function SharedGame() {
  const nav = useNavigate()
  const { t } = useTranslation()
  useEffect(
    () =>
      onShare((share) => {
        if ('error' in share) return void toast(t(share.error === 'tooLarge' ? 'import.sharedTooLarge' : 'import.sharedUnreadable'), 'error')
        useSharedPgn.setState({ text: share.text })
        nav('/import')
      }),
    [nav, t],
  )
  return null
}

export function App() {
  const theme = useResolvedTheme()
  const board = useSettings((s) => s.board)
  const lang = useSettings((s) => s.lang)
  const pieces = useSettings((s) => s.pieces)
  const highContrast = useSettings((s) => s.highContrast)
  useEffect(() => applyDocumentSettings({ theme, board, lang, pieces, highContrast }), [theme, board, lang, pieces, highContrast])
  useEffect(() => startSync(), [])
  // remembered chess.com/lichess accounts sync new games by themselves; the background queue
  // analyzes whatever the user played or imported, so training always learns from fresh games
  useEffect(() => {
    const stopSync = startAutoSync((total) => toast(i18n.t('import.autoSyncDone', { count: total }), 'success'))
    const stopQueue = startAnalysisQueue()
    return () => {
      stopSync()
      stopQueue()
    }
  }, [])
  useEffect(() => requestPersistentStorage(), [])
  const soundSet = useSettings((s) => s.soundSet)
  // sounds can only play after a user gesture anyway; fetching them then keeps startup light
  useEffect(() => {
    const go = () => preloadSounds(soundSet)
    if (navigator.userActivation?.hasBeenActive) return go()
    window.addEventListener('pointerdown', go, { once: true })
    window.addEventListener('keydown', go, { once: true })
    return () => {
      window.removeEventListener('pointerdown', go)
      window.removeEventListener('keydown', go)
    }
  }, [soundSet])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    void StatusBar.setStyle({ style: theme === 'dark' ? Style.Dark : Style.Light })
    // the rail colour of the theme from styles.css; applyDocumentSettings above has already set data-theme
    const rail = getComputedStyle(document.documentElement).getPropertyValue('--bg-rail').trim()
    if (rail) void StatusBar.setBackgroundColor({ color: rail }).catch(() => {})
  }, [theme])

  return (
    <HashRouter>
      <BackButton />
      <SharedGame />
        <Routes>
          <Route element={<Layout />}>
            {APP_ROUTES.map((r) =>
              r.path ? <Route key={r.path} path={r.path} element={r.element()} /> : <Route key="index" index element={r.element()} />,
            )}
          </Route>
        </Routes>
      <Toaster />
      <UpdateBanner />
    </HashRouter>
  )
}
