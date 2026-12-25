/** The menu under the right button: in a field that is written in, or on chosen text. */
import { Menu, type BrowserWindow, type MenuItemConstructorOptions } from 'electron'
import { editItems } from './menu'

export function addContextMenu(window: BrowserWindow): void {
  window.webContents.on('context-menu', (_event, { isEditable, selectionText }) => {
    const copy = editItems().filter((item) => item.role === 'copy')
    const items: MenuItemConstructorOptions[] = isEditable ? editItems() : selectionText ? copy : []
    if (items.length) Menu.buildFromTemplate(items).popup({ window })
  })
}
