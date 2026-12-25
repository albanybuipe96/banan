<script setup lang="ts">
// A word with what is typed of it in its colour. The two spans keep the letters joined.
import { computed } from 'vue'
import { isMark } from '@/domain/arabic-marks'

const props = defineProps<{ word: string; typed: number }>()
/** A letter takes its colour with its marks, when the last of them is typed. */
const done = computed(() => {
  let end = props.typed
  if (isMark(props.word[end] ?? '')) {
    while (end > 0 && isMark(props.word[end]!)) end--
  }
  return end
})
</script>

<template>
  <span dir="rtl" class="typed-word"
    ><span class="run-typed">{{ word.slice(0, done) }}</span
    ><span>{{ word.slice(done) }}</span></span
  >
</template>
