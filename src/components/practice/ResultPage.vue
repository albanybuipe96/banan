<script setup lang="ts">
// The end of a practice: how it went, what to watch, and what to do now.
import { computed } from 'vue'
import StarMark from '@/components/common/StarMark.vue'
import { useTypingKeys } from '@/composables/use-typing-keys'
import type { LessonPart } from '@/domain/path/lessons'
import { isPass, MASTERY_MARKS } from '@/domain/path/mastery'
import type { TypingResult } from '@/domain/typing/results'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const props = defineProps<{ part: LessonPart; result: TypingResult }>()

const practice = usePracticeStore()
const progress = useProgressStore()

const marks = computed(() => MASTERY_MARKS[props.part.kind])
const passed = computed(() => isPass(props.part.kind, props.result))
const nextPart = computed(() =>
  progress.isMastered(props.part) ? progress.after(props.part) : null,
)

const title = computed(() => {
  if (!passed.value) return t.result.notYet
  return progress.isMastered(props.part) ? t.result.mastered : t.result.passed
})
const advice = computed(() => {
  if (passed.value) return ''
  return props.result.accuracy < marks.value.accuracy
    ? t.result.needsAccuracy(t.practice.percent(marks.value.accuracy))
    : t.result.needsSpeed(t.practice.wordsPerMinute(marks.value.speed))
})

const goOn = () => practice.start(nextPart.value ?? props.part)

// Enter only, and no button focused: a learner still typing would press it with Space
useTypingKeys((press) => {
  if (press.code === 'Escape') practice.leave()
  else if (press.code === 'Enter' || press.code === 'NumpadEnter') goOn()
  else return false
  return true
})
</script>

<template>
  <main class="result-page">
    <section class="framed-page">
      <div class="ornament-line">
        <StarMark :size="28" />
        <h1>{{ title }}</h1>
        <StarMark :size="28" />
      </div>
      <p class="result-advice">{{ advice }}</p>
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
      <p v-if="practice.weakKeys.length" class="weak-keys">
        {{ t.result.weakKeys }}
        <b v-for="key in practice.weakKeys" :key="key">{{ key }}</b>
      </p>
      <div class="result-actions">
        <button type="button" class="primary" @click="goOn">
          {{ nextPart ? t.result.next : t.result.again }}
        </button>
        <button v-if="nextPart" type="button" @click="practice.start(part)">
          {{ t.result.again }}
        </button>
        <button type="button" @click="practice.leave()">{{ t.practice.back }}</button>
      </div>
      <p class="enter-hint">{{ t.result.enterHint }}</p>
    </section>
  </main>
</template>
