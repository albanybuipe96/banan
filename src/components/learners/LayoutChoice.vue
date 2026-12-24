<script setup lang="ts">
// Mac or Windows keyboard.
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
    </button>
  </div>
</template>
