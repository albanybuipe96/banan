<script setup lang="ts">
// The six stages of the path, with the one being practised.
import { t } from '@/strings/ar'

defineProps<{ current: keyof typeof t.practice.stages }>()
</script>

<template>
  <ol class="stage-ribbon">
    <li
      v-for="(name, stage) in t.practice.stages"
      :key="stage"
      :aria-current="stage === current ? 'step' : undefined"
    >
      {{ name }}
    </li>
  </ol>
</template>
