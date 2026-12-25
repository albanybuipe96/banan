<script setup lang="ts">
// What is behind the app, each choice in its own colours.
import type { BackgroundId } from '../../../shared/learning'
import { HOURS } from '@/scenery/valley-hours'
import { t } from '@/strings/ar'

const chosen = defineModel<BackgroundId>({ required: true })
const CHOICES = Object.keys(t.panels.backgrounds) as BackgroundId[]

const skyOf = (hour: keyof typeof HOURS) =>
  `linear-gradient(${HOURS[hour].sky.map(([place, colour]) => `${colour} ${place * 118}%`).join(', ')}, ${HOURS[hour].near[0]} 78%)`

function look(choice: BackgroundId): string {
  if (choice === 'stars') return 'linear-gradient(135deg, #a9d0bd, #e6eee8 45%, #e9d6a6)'
  // the clock's has them all, side by side
  if (choice === 'clock')
    return 'linear-gradient(90deg, #fbd9b0, #7dbbdc 34%, #c75d68 67%, #10224a)'
  return skyOf(choice)
}
</script>

<template>
  <div class="backgrounds" role="radiogroup" :aria-label="t.panels.background">
    <button
      v-for="choice in CHOICES"
      :key="choice"
      type="button"
      role="radio"
      :aria-checked="chosen === choice"
      @click="chosen = choice"
    >
      <i :style="{ background: look(choice) }" />
      {{ t.panels.backgrounds[choice] }}
    </button>
  </div>
</template>
