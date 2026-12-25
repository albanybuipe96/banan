<script setup lang="ts">
// Accuracy, speed and the line, as the learner types.
import { computed } from 'vue'
import { isText } from '@/domain/path/lessons'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

const practice = usePracticeStore()

/** What the text is counted in: lines, sentences or pages. */
const unit = computed(() => {
  const kind = practice.part?.kind
  if (kind === 'placement') return t.placement.step
  if (kind === 'sentences') return t.practice.sentence
  return kind && isText(kind) ? t.practice.page : t.practice.line
})
</script>

<template>
  <dl class="practice-stats">
    <div>
      <dt>{{ t.practice.accuracy }}</dt>
      <dd>{{ t.practice.percent(practice.resultSoFar.accuracy) }}</dd>
    </div>
    <div>
      <dt>{{ t.practice.speed }}</dt>
      <dd>{{ t.practice.wordsPerMinute(practice.resultSoFar.speed) }}</dd>
    </div>
    <div>
      <dt>{{ unit }}</dt>
      <dd>{{ t.practice.lineOf(practice.sessions.length, practice.lines.length) }}</dd>
    </div>
  </dl>
</template>
