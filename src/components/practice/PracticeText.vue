<script setup lang="ts">
// The line being typed, letter by letter in its colours, with the line after it below.
import { computed } from 'vue'
import type { TypingSession } from '@/domain/typing/session'
import { textRuns } from '@/domain/typing/text-runs'

const props = defineProps<{ session: TypingSession; nextLine: string | null }>()
const runs = computed(() => textRuns(props.session))
</script>

<template>
  <p class="practice-line">
    <span v-for="(run, index) in runs" :key="index" :class="`run-${run.state}`">{{
      run.text
    }}</span>
  </p>
  <p class="practice-next-line" aria-hidden="true">{{ nextLine }}</p>
</template>
