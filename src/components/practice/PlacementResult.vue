<script setup lang="ts">
// The end of the placement test: the lesson to start from, which the learner may take or not.
import { computed } from 'vue'
import type { TypingResult } from '@/domain/typing/results'
import GlassPane from '@/components/glass/GlassPane.vue'
import { useTypingKeys } from '@/composables/use-typing-keys'
import { shownAlone } from '@/domain/arabic-marks'
import { newKeysOf } from '@/domain/path/lessons'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

defineProps<{ result: TypingResult }>()

const practice = usePracticeStore()
const progress = useProgressStore()

const place = practice.lessonToStart
/** Nothing changes for one who has already come as far. */
const isAhead = place > progress.lessonReached
const lesson = isAhead ? place : progress.lessonReached
const about = computed(() => t.path.texts[lesson] ?? newKeysOf(lesson).map(shownAlone).join(' '))

async function accept() {
  if (isAhead) await progress.startFrom(place)
  practice.leave()
}

// Enter only, and no button focused: a learner still typing would press it with Space
useTypingKeys((press) => {
  if (press.code === 'Escape') practice.leave()
  else if (press.code === 'Enter' || press.code === 'NumpadEnter') void accept()
  else return false
  return true
})
</script>

<template>
  <main class="result-page">
    <GlassPane>
      <h1>{{ isAhead ? t.placement.startFrom : t.placement.goOnFrom }}</h1>
      <p class="placement-lesson">
        {{ t.path.lesson(lesson) }}: <b>{{ about }}</b>
      </p>
      <p class="result-advice">{{ isAhead ? t.placement.opened : t.placement.nothingNew }}</p>
      <dl class="practice-stats">
        <div>
          <dt>{{ t.practice.accuracy }}</dt>
          <dd>{{ t.practice.percent(result.accuracy) }}</dd>
        </div>
        <div>
          <dt>{{ t.practice.speed }}</dt>
          <dd>{{ t.practice.wordsPerMinute(result.speed) }}</dd>
        </div>
      </dl>
      <div class="page-actions">
        <button type="button" class="primary" @click="accept">
          {{ isAhead ? t.placement.accept : t.practice.back }}
        </button>
        <button v-if="isAhead" type="button" @click="practice.leave()">
          {{ t.placement.decline }}
        </button>
      </div>
      <p class="enter-hint">{{ t.result.enterHint }}</p>
    </GlassPane>
  </main>
</template>
