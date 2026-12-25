<script setup lang="ts" generic="T extends FontId | 'own'">
// Choosing a font, as in Madar: the button shows the one in use, and its list every font by a
// sample. The list opens in the panel's own flow, so that nothing is cut off at its edge.
import { nextTick, ref } from 'vue'
import type { FontId } from '../../../shared/learning'
import { FONT_FAMILIES, fontStack } from '@/domain/fonts'
import { t } from '@/strings/ar'

defineProps<{ label: string; fonts: readonly T[] }>()
const chosen = defineModel<T>({ required: true })

const isOpen = ref(false)
const button = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)

/** The app's own look has its titles in Amiri. */
const familyOf = (font: FontId | 'own') => fontStack(font === 'own' ? 'amiri' : font)
const nameOf = (font: FontId | 'own') => (font === 'own' ? t.panels.ownFont : FONT_FAMILIES[font])

async function toggle() {
  isOpen.value = !isOpen.value
  await nextTick()
  list.value?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
}

function close() {
  isOpen.value = false
  button.value?.focus()
}

function choose(font: T) {
  chosen.value = font
  close()
}

function move(event: KeyboardEvent, step: 1 | -1) {
  const row = (event.target as Element).closest('.font-row')!
  const next = step === 1 ? row.nextElementSibling : row.previousElementSibling
  if (next instanceof HTMLElement) next.focus()
}
</script>

<template>
  <div class="font-picker">
    <p class="font-label">{{ label }}</p>
    <button
      ref="button"
      type="button"
      class="font-row font-current"
      aria-haspopup="listbox"
      :aria-label="`${label}: ${nameOf(chosen)}`"
      :aria-expanded="isOpen"
      @click="toggle"
    >
      <span class="font-sample" :style="{ fontFamily: familyOf(chosen) }">{{
        t.panels.fontSample
      }}</span>
      <span class="font-name">{{ nameOf(chosen) }}</span>
    </button>
    <!-- Escape closes the list, not the panel -->
    <div
      v-if="isOpen"
      ref="list"
      class="font-list"
      role="listbox"
      :aria-label="label"
      @keydown.escape.stop.prevent="close"
    >
      <button
        v-for="font in fonts"
        :key="font"
        type="button"
        class="font-row"
        role="option"
        :aria-label="nameOf(font)"
        :aria-selected="chosen === font"
        @click="choose(font)"
        @keydown.down.prevent="move($event, 1)"
        @keydown.up.prevent="move($event, -1)"
      >
        <span class="font-sample" :style="{ fontFamily: familyOf(font) }">{{
          t.panels.fontSample
        }}</span>
        <span class="font-name">{{ nameOf(font) }}</span>
      </button>
    </div>
  </div>
</template>
