/** Saves the page as it would print, as a PDF, where the learner chooses. */
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { app, BrowserWindow, dialog, type IpcMain } from 'electron'
import { CHANNELS, type SaveOutcome } from '../shared/desktop-bridge'

export function handlePdfRequests(ipc: IpcMain): void {
  ipc.handle(CHANNELS.savePdf, async (event, name: string): Promise<SaveOutcome> => {
    try {
      // asked first: a PDF takes a moment, and the answer may be no
      const options = {
        defaultPath: join(app.getPath('documents'), name),
        filters: [{ name: 'PDF', extensions: ['pdf'] }],
      }
      const window = BrowserWindow.fromWebContents(event.sender)
      const { filePath } = await (window
        ? dialog.showSaveDialog(window, options)
        : dialog.showSaveDialog(options))
      if (!filePath) return 'cancelled'
      const pdf = await event.sender.printToPDF({ printBackground: true, preferCSSPageSize: true })
      await writeFile(filePath, pdf)
      return 'saved'
    } catch (error) {
      console.error(error)
      return 'failed'
    }
  })
}
