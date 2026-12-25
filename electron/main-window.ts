/** The app's one window: creating it and keeping it safe. */
import { join } from 'node:path'
import { BrowserWindow, shell } from 'electron'
import { addContextMenu } from './context-menu'
import { APP_NAME } from './strings'

export function createMainWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1000,
    minHeight: 700,
    title: APP_NAME,
    // the page's pale green, so the window never flashes white while it opens
    backgroundColor: '#e6eee8',
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      // Security: the page cannot use Node.js; it only sees what preload.ts exposes.
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false,
      // the learner's own music may begin with the app; a browser waits for a click
      autoplayPolicy: 'no-user-gesture-required',
    },
  })
  window.once('ready-to-show', () => window.show())
  openLinksInBrowser(window)
  addContextMenu(window)
  // During `npm run dev` the page is served by Vite (with live reload); otherwise from disk.
  if (process.env.ELECTRON_RENDERER_URL) void window.loadURL(process.env.ELECTRON_RENDERER_URL)
  else void window.loadFile(join(__dirname, '../renderer/index.html'))
  return window
}

const isExternalLink = (url: string) => /^(https?|mailto):/i.test(url)

/** Links to websites open in the user's browser, never inside the app window. */
function openLinksInBrowser(window: BrowserWindow): void {
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalLink(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('file:') || url === process.env.ELECTRON_RENDERER_URL) return
    event.preventDefault()
    if (isExternalLink(url)) void shell.openExternal(url)
  })
}
