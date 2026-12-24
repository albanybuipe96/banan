import { describe, expect, it, vi } from 'vitest'
import { buildMenuTemplate } from '../../../electron/menu'
import { APP_NAME, mainStrings } from '../../../electron/strings'

const labels = (isMac: boolean) =>
  buildMenuTemplate({ about: vi.fn() }, isMac).map((menu) => menu.label)

describe('the menus', () => {
  it('start with the app menu on a Mac, and end with Help on Windows', () => {
    const { view, window, help } = mainStrings.menu
    expect(labels(true)).toEqual([APP_NAME, view, window])
    expect(labels(false)).toEqual([view, window, help])
  })

  it('keep the name of the data folder', () => {
    expect(APP_NAME).toBe('Banan')
  })
})
