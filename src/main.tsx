import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './pieces.css'
import { i18nReady } from './i18n'
import { App } from './App'
import { Capacitor } from '@capacitor/core'
import { registerSW } from 'virtual:pwa-register'
import { useUpdate } from './ui/UpdateBanner'
import { reloadOnce } from './ui/ErrorBoundary'
import { applyInitialDocumentSettings } from './settings'

// before waiting for the language chunk: App only applies the theme after its first render
applyInitialDocumentSettings()

// a lazy screen whose chunk vanished with a new deploy: reload once onto the new version
window.addEventListener('vite:preloadError', (e) => {
  if (reloadOnce()) e.preventDefault()
})

if (Capacitor.isNativePlatform()) {
  // a service worker inside the WebView would serve stale assets after an update
  void navigator.serviceWorker?.getRegistrations().then((rs) => rs.forEach((r) => void r.unregister()))
} else if (import.meta.env.PROD) {
  // registered here rather than from a lazy chunk, so the worker is already there when the page finishes loading
  const update = registerSW({
    immediate: true,
    onNeedRefresh: () => useUpdate.setState({ apply: () => void update(true) }),
    // an installed app can stay open for days: look for a new version when it comes back and every hour
    onRegisteredSW: (_url, reg) => {
      if (!reg) return
      const check = () => void reg.update().catch(() => {})
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && navigator.onLine && check())
      setInterval(() => navigator.onLine && check(), 60 * 60 * 1000)
    },
  })
}

void i18nReady.then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
)
