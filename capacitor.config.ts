import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.openchess.app',
  appName: 'Open Chess',
  webDir: 'dist',
  backgroundColor: '#302e2b',
  plugins: {
    // Capacitor 9 defaults to no fade-out; 200 ms keeps the launch as it was
    SplashScreen: { launchAutoHide: true, launchFadeOutDuration: 200, backgroundColor: '#302e2b', showSpinner: false },
    // styles.css pads the system bars itself from --safe-area-inset-*, which only the 'css' mode injects
    SystemBars: { insetsHandling: 'css' },
  },
}

export default config
