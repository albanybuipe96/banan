// The Electron main process: opens the SQLite database, builds the menus and opens the window.
// The page (src/) talks to it only through the bridge in preload.ts.
import { app, BrowserWindow, dialog, ipcMain, Menu } from 'electron'
import initSqlJs from 'sql.js'
// electron-vite copies the WebAssembly file next to the built main.js and gives its path
import sqlWasmPath from 'sql.js/dist/sql-wasm.wasm?asset'
import { CHANNELS } from '../shared/desktop-bridge'
import { handleLearningRequests } from './learning-ipc'
import { readLearning } from './library/learning'
import { openDatabaseFile, type DatabaseFile } from './library/database-file'
import { createMainWindow } from './main-window'
import { buildMenuTemplate } from './menu'
import { handlePdfRequests } from './pdf-ipc'
import { APP_NAME, mainStrings, speak } from './strings'

let databaseFile: DatabaseFile | null = null

const mainWindow = (): BrowserWindow | undefined => BrowserWindow.getAllWindows()[0]

async function openDatabase(): Promise<void> {
  const SQL = await initSqlJs({ locateFile: () => sqlWasmPath })
  const today = new Date().toISOString().slice(0, 10)
  databaseFile = openDatabaseFile(SQL, app.getPath('userData'), today)
  if (databaseFile.unreadableFileMovedTo) {
    dialog.showErrorBox(
      APP_NAME,
      mainStrings().databaseUnreadable(databaseFile.unreadableFileMovedTo),
    )
  }
  const { learners, lastLearnerId } = readLearning(databaseFile.connection)
  speak(learners.find(({ id }) => id === lastLearnerId)?.choices.language ?? 'ar')
  handleLearningRequests(ipcMain, databaseFile.connection)
}

/** Writes the database file now, if anything is waiting. */
function writeDatabase(): void {
  try {
    databaseFile?.writeNow()
  } catch (error) {
    console.error(error)
  }
}

/** Brings the window forward, opening it if there is none (as macOS allows). */
function showWindow(): BrowserWindow {
  const window = mainWindow() ?? createMainWindow()
  if (window.isMinimized()) window.restore()
  window.focus()
  return window
}

/** The page has «حول بَنان»; a window that has just been opened is waited for. */
function showAbout(): void {
  const { webContents } = showWindow()
  const show = () => webContents.send(CHANNELS.showAbout)
  if (webContents.isLoading()) webContents.once('did-finish-load', show)
  else show()
}

async function start(): Promise<void> {
  await app.whenReady()
  try {
    await openDatabase()
  } catch (error) {
    dialog.showErrorBox(APP_NAME, mainStrings().databaseFailed(String((error as Error)?.message)))
    app.quit()
    return
  }
  const isMac = process.platform === 'darwin'
  Menu.setApplicationMenu(Menu.buildFromTemplate(buildMenuTemplate({ about: showAbout }, isMac)))
  handlePdfRequests(ipcMain)
  ipcMain.handle(CHANNELS.dataPath, () => databaseFile?.path ?? '')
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
  app.on('before-quit', writeDatabase)
}
