<script setup lang="ts">
// The theme, each choice in its own colours.
import { CHOICES, type ThemeId } from '../../../shared/learning'
import { STAR_LOOKS } from '@/scenery/star-colours'
import { t } from '@/strings/ar'

const chosen = defineModel<ThemeId>({ required: true })

function look(theme: ThemeId): string {
  const { sky, glass } = STAR_LOOKS[theme]
  return `linear-gradient(120deg, ${glass.deep[1]} 34%, ${glass.gold[1]} 34% 42%, ${sky[1]![1]} 42%)`
}
</script>

<template>
  <div class="backgrounds themes" role="radiogroup" :aria-label="t.panels.theme">
    <button
      v-for="theme in CHOICES.theme"
      :key="theme"
      type="button"
      role="radio"
      :aria-checked="chosen === theme"
      @click="chosen = theme"
    >
      <i :style="{ background: look(theme) }" />
      {{ t.panels.themes[theme] }}
    </button>
  </div>
</template>
