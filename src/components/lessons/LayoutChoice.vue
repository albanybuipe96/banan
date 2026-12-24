<script setup lang="ts">
// Mac or Windows keyboard. The computer's own kind is chosen at the start.
import { LAYOUTS } from '@/domain/layouts/layouts'
import { useSettingsStore } from '@/stores/settings-store'
import { t } from '@/strings/ar'

const settings = useSettingsStore()
</script>

<template>
  <div class="layout-choice" role="group" :aria-label="t.lessons.layoutLabel">
    <span>{{ t.lessons.layoutLabel }}</span>
    <button
      v-for="layout in LAYOUTS"
      :key="layout.id"
      type="button"
      :aria-pressed="settings.layoutId === layout.id"
      @click="settings.chooseLayout(layout.id)"
    >
      {{ t.lessons.layouts[layout.id] }}
    </button>
  </div>
</template>
