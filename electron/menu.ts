/**
 * The app's menus. There is no Edit menu: nothing in the app is edited yet, and the practice
 * screen reads the keys itself. Windows has no Services, Hide or Show All: those are Mac only.
 */
import type { MenuItemConstructorOptions } from 'electron'
import { APP_NAME, mainStrings } from './strings'

export interface MenuActions {
  about(): void
}

const m = mainStrings.menu
const separator: MenuItemConstructorOptions = { type: 'separator' }

const aboutItem = (actions: MenuActions): MenuItemConstructorOptions => ({
  label: m.about,
  click: () => actions.about(),
})

function appMenu(actions: MenuActions): MenuItemConstructorOptions {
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

const viewMenu: MenuItemConstructorOptions = {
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
}

const windowMenu = (isMac: boolean): MenuItemConstructorOptions => ({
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
    viewMenu,
    windowMenu(isMac),
    ...(isMac ? [] : [{ label: m.help, submenu: [aboutItem(actions)] }]),
  ]
}
