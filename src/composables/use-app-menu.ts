/** What is chosen in the desktop app's own menus and is shown by the page. */
import { desktopBridge } from '@/storage/learning-storage'
import { usePanelStore } from '@/stores/panel-store'

export function useAppMenu(): void {
  const panel = usePanelStore()
  desktopBridge()?.onShowAbout(() => panel.show('about'))
}
