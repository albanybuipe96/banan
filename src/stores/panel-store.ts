/** The side panel, opened from the icons in the bar. One is open at a time, over any page. */
import { defineStore } from 'pinia'

export type PanelId =
  | 'progress'
  | 'texts'
  | 'games'
  | 'certificates'
  | 'help'
  | 'sound'
  | 'settings'
  | 'account'
  | 'about'

export const usePanelStore = defineStore('panel', {
  state: () => ({ open: null as PanelId | null }),
  actions: {
    show(panel: PanelId) {
      this.open = panel
    },
    close() {
      this.open = null
    },
  },
})
