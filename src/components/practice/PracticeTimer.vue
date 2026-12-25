<script setup lang="ts">
// How long the practice has lasted, from its first key, with buttons to pause it and to begin again.
import { computed, onUnmounted, ref, watch } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { withArabicDigits } from '@/domain/arabic-digits'
import { clockFace, timeOn } from '@/domain/typing/stopwatch'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

/** Often enough that no second is seen to be late. */
const TICK = 200

const practice = usePracticeStore()
const now = ref(performance.now())
let ticking = 0

watch(
  () => practice.watch.since !== null,
  (isOn) => {
    clearInterval(ticking)
    now.value = performance.now()
    if (isOn) ticking = window.setInterval(() => (now.value = performance.now()), TICK)
  },
  { immediate: true },
)
onUnmounted(() => clearInterval(ticking))

const time = computed(() => withArabicDigits(clockFace(timeOn(practice.watch, now.value))))
const isRunning = computed(() => practice.watch.since !== null)
const isBegun = computed(() => isRunning.value || practice.watch.counted > 0)

function toggle() {
  if (practice.isPaused) practice.resume(performance.now())
  else practice.pause(performance.now())
}
</script>

<template>
  <!-- the buttons don't take the focus from the page: Enter would press them again while typing -->
  <div class="practice-timer" @mousedown.prevent>
    <span role="timer" :aria-label="t.practice.time" class="timer-face" dir="ltr">{{ time }}</span>
    <button
      type="button"
      :aria-label="practice.isPaused ? t.practice.resume : t.practice.pause"
      :title="practice.isPaused ? t.practice.resume : t.practice.pause"
      :disabled="!isRunning && !practice.isPaused"
      @click="toggle"
    >
      <AppIcon :name="practice.isPaused ? 'play' : 'pause'" :size="18" />
    </button>
    <button
      type="button"
      :aria-label="t.practice.restart"
      :title="t.practice.restart"
      :disabled="!isBegun"
      @click="practice.restart()"
    >
      <AppIcon name="restart" :size="18" />
    </button>
  </div>
</template>
