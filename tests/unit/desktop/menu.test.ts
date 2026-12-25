import type { MenuItemConstructorOptions } from 'electron'
import { describe, expect, it, vi } from 'vitest'
import { buildMenuTemplate } from '../../../electron/menu'
import { APP_NAME, mainStrings, speak } from '../../../electron/strings'

const labels = (isMac: boolean) =>
  buildMenuTemplate({ about: vi.fn() }, isMac).map((menu) => menu.label)

describe('the menus', () => {
  it('start with the app menu on a Mac, and end with Help on Windows', () => {
    const { edit, view, window, help } = mainStrings().menu
    expect(labels(true)).toEqual([APP_NAME, edit, view, window])
    expect(labels(false)).toEqual([edit, view, window, help])
  })

  it('have what a Mac needs for ⌘C, ⌘V and the like to work in a field', () => {
    for (const isMac of [true, false]) {
      const menu = buildMenuTemplate({ about: vi.fn() }, isMac)
      const edit = menu.find(({ label }) => label === mainStrings().menu.edit)!
      const roles = (edit.submenu as MenuItemConstructorOptions[]).map(({ role }) => role)
      expect(roles).toEqual(
        expect.arrayContaining(['undo', 'redo', 'cut', 'copy', 'paste', 'selectAll']),
      )
    }
  })

  it('are in the language chosen, but for the name of the app', () => {
    speak('en')
    expect(labels(true)).toEqual(['Banan', 'Edit', 'View', 'Window'])
    speak('ar')
    expect(labels(true)).toEqual(['Banan', 'تحرير', 'العرض', 'النافذة'])
  })

  it('keep the name of the data folder', () => {
    expect(APP_NAME).toBe('Banan')
  })
})
