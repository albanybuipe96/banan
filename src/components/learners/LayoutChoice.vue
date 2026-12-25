<script setup lang="ts">
// The keyboard: a Mac's, with the letters where a PC or where Apple has them, or a PC's with Windows.
// Letters from the bottom row tell the two arrangements apart.
import type { LayoutId } from '@/domain/layouts/types'
import { LAYOUTS } from '@/domain/layouts/layouts'
import { t } from '@/strings/ar'

const chosen = defineModel<LayoutId>({ required: true })
</script>

<template>
  <div class="layout-choice" role="group" :aria-label="t.learners.layoutLabel">
    <button
      v-for="layout in LAYOUTS"
      :key="layout.id"
      type="button"
      :aria-pressed="chosen === layout.id"
      @click="chosen = layout.id"
    >
      {{ t.learners.layouts[layout.id] }}
      <small aria-hidden="true">{{ t.learners.layoutLetters[layout.id] }}</small>
    </button>
  </div>
</template>
