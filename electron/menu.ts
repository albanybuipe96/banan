/**
 * The app's menus. Without the Edit menu ⌘C, ⌘V and the like do nothing on a Mac, in any field: they
 * are its items' shortcuts there. The practice screen leaves every shortcut alone. Windows has no Services, Hide or Show All: those are Mac only.
 */
import type { MenuItemConstructorOptions } from 'electron'
import { APP_NAME, mainStrings } from './strings'

export interface MenuActions {
  about(): void
}

const words = () => mainStrings().menu
const separator: MenuItemConstructorOptions = { type: 'separator' }

const aboutItem = (actions: MenuActions): MenuItemConstructorOptions => ({
  label: words().about,
  click: () => actions.about(),
})

function appMenu(actions: MenuActions): MenuItemConstructorOptions {
  const m = words()
  return {
    label: APP_NAME,
    submenu: [
      aboutItem(actions),
      separator,
      { role: 'services', label: m.services },
      separator,
      { role: 'hide', label: m.hide },
      { role: 'hideOthers', label: m.hideOthers },
      { role: 'unhide', label: m.showAll },
      separator,
      { role: 'quit', label: m.quit },
    ],
  }
}

/** Also the menu under the right button (context-menu.ts). */
export const editItems = (m = words()): MenuItemConstructorOptions[] => [
  { role: 'undo', label: m.undo },
  { role: 'redo', label: m.redo },
  separator,
  { role: 'cut', label: m.cut },
  { role: 'copy', label: m.copy },
  { role: 'paste', label: m.paste },
  separator,
  { role: 'selectAll', label: m.selectAll },
]

const editMenu = (m = words()): MenuItemConstructorOptions => ({
  label: m.edit,
  submenu: editItems(m),
})

const viewMenu = (m = words()): MenuItemConstructorOptions => ({
  label: m.view,
  submenu: [
    { role: 'resetZoom', label: m.actualSize },
    { role: 'zoomIn', label: m.zoomIn },
    { role: 'zoomOut', label: m.zoomOut },
    separator,
    { role: 'togglefullscreen', label: m.fullScreen },
    separator,
    { role: 'toggleDevTools', label: m.developerTools },
  ],
})

const windowMenu = (isMac: boolean, m = words()): MenuItemConstructorOptions => ({
  label: m.window,
  submenu: [
    { role: 'minimize', label: m.minimize },
    isMac ? { role: 'close', label: m.close } : { role: 'quit', label: m.quit },
  ],
})

export function buildMenuTemplate(
  actions: MenuActions,
  isMac: boolean,
): MenuItemConstructorOptions[] {
  return [
    ...(isMac ? [appMenu(actions)] : []),
    editMenu(),
    viewMenu(),
    windowMenu(isMac),
    ...(isMac ? [] : [{ label: words().help, submenu: [aboutItem(actions)] }]),
  ]
}
