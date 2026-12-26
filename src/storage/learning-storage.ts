/**
 * Where the learners' work is kept. The rest of the app only uses this interface:
 *   desktop app: the SQLite database, through the bridge
 *   web version: the browser's localStorage (browser-storage.ts)
 * Each save says whether it worked. See docs/SAVING.md.
 */
import type { DesktopBridge } from '../../shared/desktop-bridge'
import { BrowserStorage } from './browser-storage'

export type LearningStorage = Omit<
  DesktopBridge,
  'isDesktop' | 'platform' | 'savePdf' | 'dataPath' | 'onShowAbout'
>

/** The desktop bridge, or null in the web version. */
export const desktopBridge = (): DesktopBridge | null => window.bananDesktop ?? null

export const chooseStorage = (): LearningStorage => desktopBridge() ?? new BrowserStorage()

/** Which system this is: the desktop app knows, the web version asks the browser. */
export const systemName = (): string => desktopBridge()?.platform ?? navigator.platform
