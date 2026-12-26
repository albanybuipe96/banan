<script setup lang="ts">
// What is behind the app: the family's stars or the valley, as the learner chose. It lives by itself
// and answers what is typed. The games have scenes of their own, and it rests while one is played.
// Where the computer is set to little motion, it is a picture.
import { computed, onMounted, onUnmounted, ref, watch, watchEffect } from 'vue'
import { useCanvas } from '@/composables/use-canvas'
import type { Backdrop } from '@/scenery/backdrop'
import { Pace } from '@/scenery/pace'
import type { Size } from '@/scenery/paint'
import { Stars } from '@/scenery/stars'
import { Valley } from '@/scenery/valley'
import { hourAt, isDim, type HourId } from '@/scenery/valley-hours'
import { useGameStore } from '@/stores/game-store'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'

const learning = useLearningStore()
const practice = usePracticeStore()
const game = useGameStore()
const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches

const LONGEST_STEP = 100
const A_MINUTE = 60_000

const clock = ref(new Date())
/** The hour of the valley; null for the stars, which have none. */
const hour = computed<HourId | null>(() => {
  const { background } = learning
  if (background === 'stars') return null
  return background === 'clock' ? hourAt(clock.value) : background
})

const stars = new Stars()
const valley = new Valley()
const backdrop = computed<Backdrop>(() => (hour.value === null ? stars : valley))
let size: Size | null = null
let sharpness = 1

const paintOn = useCanvas('canvas', (now, sharp) => {
  size = now
  sharpness = sharp
  backdrop.value.fit(now, sharp)
  show()
})
const show = () => paintOn((brush) => backdrop.value.show(brush))

if (hour.value) valley.turnTo(hour.value)
watch(hour, (now, last) => {
  if (now) valley.turnTo(now)
  // the other one was not kept to the window's size while it was out of sight
  if (size && (now === null) !== (last === null)) backdrop.value.fit(size, sharpness)
  // a still one comes at once to where a living one would go
  if (isStill) {
    backdrop.value.move(20_000)
    show()
  }
})
watch(
  () => learning.choices.theme,
  (theme) => {
    stars.wear(theme)
    if (isStill) show()
  },
  { immediate: true },
)
watch(
  () => learning.choices,
  ({ birds, fish }) => {
    for (const each of [stars, valley]) each.keep({ birds, fish })
    if (isStill) show()
  },
  { immediate: true },
)
watchEffect(() => {
  document.documentElement.dataset.light = hour.value && isDim(hour.value) ? 'dim' : 'bright'
})

/** Characters typed in this practice, all its lines together. */
const typed = computed(() => practice.sessions.reduce((sum, one) => sum + one.position, 0))
watch(typed, (now, last) => {
  if (now > last) backdrop.value.travel(now - last)
})
/** A line finished, or the whole practice. */
watch(
  () => practice.sessions.length + (practice.result ? 1 : 0),
  (now, last) => {
    if (now > last && last > 0) backdrop.value.shine()
  },
)
watch(
  () => practice.wrongCode,
  (code) => code && backdrop.value.shade(),
)

let frame = 0
const pace = new Pace()
function step(now: number) {
  frame = requestAnimationFrame(step)
  if (game.id) return
  const ms = pace.next(now, backdrop.value.isLively)
  if (ms === null) return
  backdrop.value.move(Math.min(ms, LONGEST_STEP))
  show()
}

let minute = 0
onMounted(() => {
  minute = window.setInterval(() => (clock.value = new Date()), A_MINUTE)
  if (!isStill) frame = requestAnimationFrame(step)
})
onUnmounted(() => {
  clearInterval(minute)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <canvas v-show="!game.id" ref="canvas" class="app-backdrop" aria-hidden="true" />
</template>
