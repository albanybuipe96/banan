<script setup lang="ts">
// The line being typed, letter by letter in its colours, with the line after it below.
import { computed } from 'vue'
import { isMark } from '@/domain/arabic-marks'
import type { TypingSession } from '@/domain/typing/session'
import { textRuns } from '@/domain/typing/text-runs'

const props = defineProps<{ session: TypingSession; nextLine: string | null }>()
const runs = computed(() => textRuns(props.session))
/** Tashkīl stands high above the letters and far below them: such a line needs more room. */
const hasMarks = computed(() => props.session.characters.some(isMark))
</script>

<template>
  <p class="practice-line" :class="{ vowelled: hasMarks }">
    <span v-for="(run, index) in runs" :key="index" :class="`run-${run.state}`">{{
      run.text
    }}</span>
  </p>
  <p class="practice-next-line" :class="{ vowelled: hasMarks }" aria-hidden="true">
    {{ nextLine }}
  </p>
</template>
