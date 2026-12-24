/**
 * The contract between the desktop app (electron/) and the page (src/): the only things the page
 * may ask of the computer. The web version has no bridge.
 */
export interface DesktopBridge {
  isDesktop: true
  /** Node's name for the system: 'darwin' on a Mac, 'win32' on Windows. */
  platform: string
}

/** The bridge's name on the page's `window`. */
export const BRIDGE_NAME = 'bananDesktop'
