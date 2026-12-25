/** Lets time pass in the game, from one picture of the screen to the next. */
import { onMounted, onUnmounted } from 'vue'
import { useGameStore } from '@/stores/game-store'

/** After a longer break (a slow moment, a page out of sight) time goes on from there. */
const LONGEST_STEP = 100

export function useGameLoop(): void {
  const game = useGameStore()
  let frame = 0
  let before = 0
  const step = (now: number) => {
    if (before) game.tick(Math.min(now - before, LONGEST_STEP))
    before = now
    frame = requestAnimationFrame(step)
  }
  onMounted(() => (frame = requestAnimationFrame(step)))
  onUnmounted(() => cancelAnimationFrame(frame))
}
