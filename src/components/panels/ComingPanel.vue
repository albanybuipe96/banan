<script setup lang="ts">
// A part of the app that isn't built yet: what it will do, said plainly.
import type { PanelId } from '@/stores/panel-store'
import { t } from '@/strings/ar'

defineProps<{ id: Extract<PanelId, keyof typeof t.panels.coming> }>()
</script>

<template>
  <section>
    <p class="coming-tag">{{ t.panels.inPreparation }}</p>
    <p>{{ t.panels.coming[id] }}</p>
  </section>
</template>
