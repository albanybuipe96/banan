/** Listens to the physical keyboard while a practice is on the screen. */
import { onMounted, onUnmounted } from 'vue'
import type { KeyPress } from '@/domain/layouts/types'

/** @param onPress returns whether the key was used; if so, the browser leaves it alone. */
export function useTypingKeys(onPress: (press: KeyPress, now: number) => boolean): void {
  const listen = (event: KeyboardEvent) => {
    // an open panel has the keyboard to itself
    if (document.querySelector('dialog[open]')) return
    // shortcuts (⌘Q, Ctrl+R …) belong to the computer
    if (event.ctrlKey || event.metaKey) return
    const press = { code: event.code, shift: event.shiftKey, option: event.altKey }
    // a key held down repeats by itself: not typing, but Space must still not scroll the page.
    // Backspace held down goes on erasing, as everywhere
    if ((event.repeat && event.code !== 'Backspace') || onPress(press, event.timeStamp))
      event.preventDefault()
  }
  onMounted(() => window.addEventListener('keydown', listen))
  onUnmounted(() => window.removeEventListener('keydown', listen))
}
