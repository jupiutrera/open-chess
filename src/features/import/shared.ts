import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { create } from 'zustand'

/**
 * A game that another Android app shares with this one ("Share", then Open Chess): the native
 * side (SharedTextPlugin.java) keeps it until it is asked for, and the import screen shows it.
 */

export type SharedError = 'tooLarge' | 'unreadable'

interface NativeShare {
  text?: string
  error?: SharedError
}

interface SharedTextPlugin {
  /** The pending share, taken out so it is read once; empty when there is none. */
  take(): Promise<NativeShare>
  addListener(event: 'shared', listener: () => void): Promise<PluginListenerHandle>
}

const SharedText = registerPlugin<SharedTextPlugin>('SharedText')

/** What to do with what the native side returned: nothing, show the text, or report a problem. */
export function readShare(share: NativeShare): { text: string } | { error: SharedError } | null {
  if (share.error) return { error: share.error }
  if (share.text === undefined) return null
  // blank text is nothing a game can be read from
  return share.text.trim() ? { text: share.text } : { error: 'unreadable' }
}

/** The shared text on its way to the import screen, which takes it and clears it. */
export const useSharedPgn = create<{ text: string | null }>(() => ({ text: null }))

/**
 * Calls back with every share: the one the app was opened with, and the ones that arrive while
 * it runs. Returns how to stop. Only Android has the plugin.
 */
export function onShare(listener: (share: { text: string } | { error: SharedError }) => void): () => void {
  if (Capacitor.getPlatform() !== 'android') return () => {}
  const pull = () =>
    void SharedText.take()
      .then((share) => {
        const read = readShare(share)
        if (read) listener(read)
      })
      // an older native build without the plugin: there is nothing to receive
      .catch(() => {})
  const handle = SharedText.addListener('shared', pull)
  pull()
  return () => void handle.then((h) => h.remove()).catch(() => {})
}
