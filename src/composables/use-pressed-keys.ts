/** The keys held down on the real keyboard, so that the drawn ones can go down with them. */
import { onMounted, onUnmounted, ref, type Ref } from 'vue'

export function usePressedKeys(): Ref<ReadonlySet<string>> {
  const pressed = ref<ReadonlySet<string>>(new Set())

  const down = (event: KeyboardEvent) => {
    if (!event.repeat) pressed.value = new Set([...pressed.value, event.code])
  }
  const clear = () => {
    pressed.value = new Set()
  }
  const up = (event: KeyboardEvent) => {
    // while ⌘ is held, a Mac doesn't say when other keys come up: let them all go with it
    if (event.key === 'Meta') clear()
    else pressed.value = new Set([...pressed.value].filter((code) => code !== event.code))
  }

  onMounted(() => {
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    // a key let go in another window is never heard here
    window.addEventListener('blur', clear)
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', clear)
  })
  return pressed
}
