// The Electron main process: builds the menus and opens the window. The page (src/) talks to it
// only through the bridge in preload.ts.
import { app, BrowserWindow, dialog, Menu } from 'electron'
import { createMainWindow } from './main-window'
import { buildMenuTemplate } from './menu'
import { APP_NAME, mainStrings } from './strings'

const mainWindow = (): BrowserWindow | undefined => BrowserWindow.getAllWindows()[0]

function showAbout(): void {
  void dialog.showMessageBox({
    type: 'info',
    title: APP_NAME,
    message: mainStrings.aboutTitle,
    detail: mainStrings.aboutDetail(app.getVersion()),
  })
}

/** Brings the window forward, opening it if there is none (as macOS allows). */
function showWindow(): void {
  const window = mainWindow() ?? createMainWindow()
  if (window.isMinimized()) window.restore()
  window.focus()
}

async function start(): Promise<void> {
  await app.whenReady()
  const isMac = process.platform === 'darwin'
  Menu.setApplicationMenu(Menu.buildFromTemplate(buildMenuTemplate({ about: showAbout }, isMac)))
  createMainWindow()
  // macOS: clicking the Dock icon with no window open opens a new one
  app.on('activate', () => {
    if (!mainWindow()) createMainWindow()
  })
}

app.setName(APP_NAME)

// Only one copy of the app may run: two would write the same learners' progress.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (app.isReady()) showWindow()
  })
  void start()
  app.on('window-all-closed', () => app.quit())
}
