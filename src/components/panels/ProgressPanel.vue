<script setup lang="ts">
// How far the learner has come. The full page, with its charts, comes in piece 8.
import { computed } from 'vue'
import { summaryOf } from '@/domain/learners/summary'
import { arabicDigits } from '@/domain/arabic-digits'
import { useLearningStore } from '@/stores/learning-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const learning = useLearningStore()
const progress = useProgressStore()
const summary = computed(() => summaryOf(learning.data.attempts, learning.learnerId))
</script>

<template>
  <section>
    <progress :value="progress.masteredCount" :max="progress.parts.length" />
    <p>{{ t.learners.progress(progress.masteredCount, progress.parts.length) }}</p>
    <dl class="panel-facts">
      <div>
        <dt>{{ t.panels.practices }}</dt>
        <dd>{{ arabicDigits(summary.practices) }}</dd>
      </div>
      <div>
        <dt>{{ t.panels.bestSpeed }}</dt>
        <dd>{{ t.practice.wordsPerMinute(summary.bestSpeed) }}</dd>
      </div>
      <div>
        <dt>{{ t.panels.lastAccuracy }}</dt>
        <dd>
          {{ summary.lastAccuracy === null ? '—' : t.practice.percent(summary.lastAccuracy) }}
        </dd>
      </div>
    </dl>
    <p class="coming-tag">{{ t.panels.inPreparation }}</p>
    <p>{{ t.panels.coming.progress }}</p>
  </section>
</template>
