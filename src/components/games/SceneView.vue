<script setup lang="ts">
// The scene behind a game, as large as the window. It moves with the game, stands still with it, and
// shakes when a life is lost. Where the computer is set to little motion, it is a picture that
// changes only with the game.
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'
import type { GameId } from '../../../shared/learning'
import { SCENES } from '@/scenery/scenes'
import { useGameStore } from '@/stores/game-store'

const props = defineProps<{ id: GameId }>()
const store = useGameStore()
const canvas = useTemplateRef('canvas')
const scene = SCENES[props.id]()
const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches

/** Sharper than this is not seen behind a game, and costs a slow computer its smoothness. */
const SHARPEST = 1.5
const LONGEST_STEP = 100
const SHAKE = 420
/** Long enough for everything in the scene to come to where it is going. */
const SETTLED = 20_000

let brush: CanvasRenderingContext2D | null = null
let frame = 0
let before = 0
let shaking = 0

function fit() {
  const element = canvas.value
  brush = element?.getContext('2d') ?? null
  if (!element || !brush) return
  const size = { width: innerWidth, height: innerHeight }
  const sharpness = Math.min(devicePixelRatio, SHARPEST)
  element.width = size.width * sharpness
  element.height = size.height * sharpness
  scene.fit(size, sharpness)
  brush.setTransform(sharpness, 0, 0, sharpness, 0, 0)
  show()
}

function show() {
  if (!brush) return
  brush.save()
  if (shaking > 0) {
    const reach = 11 * (shaking / SHAKE) ** 2
    // a little larger, so that no edge is seen
    brush.translate(innerWidth / 2, innerHeight / 2)
    brush.scale(1.03, 1.03)
    brush.translate(Math.sin(shaking * 0.09) * reach, Math.cos(shaking * 0.071) * reach)
    brush.translate(-innerWidth / 2, -innerHeight / 2)
  }
  scene.show(brush)
  brush.restore()
}

function step(now: number) {
  const ms = before ? Math.min(now - before, LONGEST_STEP) : 0
  before = now
  if (store.game && !store.isPaused) {
    shaking = Math.max(shaking - ms, 0)
    scene.move(ms, store.game)
    show()
  }
  frame = requestAnimationFrame(step)
}

watch(
  () => store.game?.lives,
  (lives, last) => {
    if (!isStill && lives !== undefined && last !== undefined && lives < last) shaking = SHAKE
  },
)
/** A still scene changes when something is done, not as time passes. */
watch(
  () => isStill && [store.game?.lives, store.game?.score],
  () => {
    if (!isStill || !store.game) return
    scene.move(SETTLED, store.game)
    show()
  },
)

onMounted(() => {
  fit()
  addEventListener('resize', fit)
  if (!isStill) frame = requestAnimationFrame(step)
})
onUnmounted(() => {
  removeEventListener('resize', fit)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <canvas ref="canvas" class="game-scene" aria-hidden="true" />
</template>
