/** The learner's choices. Kept only while the app is open, until saving arrives (piece 4). */
import { defineStore } from 'pinia'
import { BRIDGE_NAME, type DesktopBridge } from '../../shared/desktop-bridge'
import { LAYOUTS, suggestLayout } from '@/domain/layouts/layouts'
import type { KeyboardLayout, LayoutId } from '@/domain/layouts/types'

/** The desktop app says which system it runs on; the web version asks the browser. */
function systemName(): string {
  const bridge = (window as unknown as Record<string, DesktopBridge | undefined>)[BRIDGE_NAME]
  return bridge?.platform ?? navigator.platform
}

export const useSettingsStore = defineStore('settings', {
  state: () => ({ layoutId: suggestLayout(systemName()) as LayoutId }),
  getters: {
    layout: (state): KeyboardLayout => LAYOUTS[state.layoutId],
  },
  actions: {
    chooseLayout(id: LayoutId) {
      this.layoutId = id
    },
  },
})
