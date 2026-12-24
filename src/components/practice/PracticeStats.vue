<script setup lang="ts">
// Accuracy, speed and the line, as the learner types.
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

const practice = usePracticeStore()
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
      <dt>{{ t.practice.line }}</dt>
      <dd>{{ t.practice.lineOf(practice.sessions.length, practice.lines.length) }}</dd>
    </div>
  </dl>
</template>
