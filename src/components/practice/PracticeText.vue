<script setup lang="ts">
// The line being typed, letter by letter in its colours, with the line after it below. A whole text
// has its source below instead.
import { computed } from 'vue'
import { isMark } from '@/domain/arabic-marks'
import type { TypingSession } from '@/domain/typing/session'
import { textRuns } from '@/domain/typing/text-runs'

const props = defineProps<{ session: TypingSession; nextLine: string | null; source: string }>()
const runs = computed(() => textRuns(props.session))
/** Tashkīl stands high above the letters and far below them: such a line needs more room. */
const hasMarks = computed(() => props.session.characters.some(isMark))
/** What fits on one line at the size of the drills: there is no room above the keyboard for two. */
const LONGEST_LARGE = 52
/** Its letters, without the marks over them: a longer line is written smaller, to stay on one line. */
const length = computed(() => props.session.characters.filter((one) => !isMark(one)).length)
const isLong = computed(() => props.session.characters.length > LONGEST_LARGE)
</script>

<template>
  <p
    dir="rtl"
    class="practice-line"
    :class="{ vowelled: hasMarks, passage: isLong }"
    :style="{ '--length': length }"
  >
    <span v-for="(run, index) in runs" :key="index" :class="`run-${run.state}`">{{
      run.text
    }}</span>
  </p>
  <p v-if="session.mistakes" class="practice-source">{{ source }}</p>
  <p v-else dir="rtl" class="practice-next-line" :class="{ vowelled: hasMarks }" aria-hidden="true">
    {{ nextLine }}
  </p>
</template>
