/** The keys are heard while a practice is on the screen, going down and coming up. */
import { onMounted, onUnmounted } from 'vue'
import { playKey } from '@/audio/key-player'
import { gainOf } from '@/domain/sounds/loudness'
import { useLearningStore } from '@/stores/learning-store'

export function useKeySounds(isSilent: () => boolean): void {
  const learning = useLearningStore()
  const down = new Set<string>()
  const play = (move: 'down' | 'up', code: string) =>
    playKey(learning.sounds.keys, move, code, gainOf(learning.sounds.keysVolume))

  const onDown = (event: KeyboardEvent) => {
    // as with typing (use-typing-keys.ts): panels and shortcuts are not part of the practice
    if (event.repeat || event.ctrlKey || event.metaKey || isSilent()) return
    if (document.querySelector('dialog[open]')) return
    down.add(event.code)
    play('down', event.code)
  }
  const onUp = ({ code }: KeyboardEvent) => {
    if (down.delete(code)) play('up', code)
  }
  onMounted(() => {
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', onDown)
    window.removeEventListener('keyup', onUp)
  })
}
