<script setup lang="ts">
// A lesson: its two new keys, large, and its parts to practise.
import { newKeysOf, partId, partsOf, type LessonPart } from '@/domain/path/lessons'
import { PASSES_NEEDED } from '@/domain/path/mastery'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

defineProps<{ lesson: number }>()

const practice = usePracticeStore()
const progress = useProgressStore()

const isCurrent = (part: LessonPart) =>
  progress.current !== null && partId(progress.current) === partId(part)

/** A lesson is reached once its first part is open. */
const isStarted = (lesson: number) => progress.isOpen(partsOf(lesson)[0]!)

function status(part: LessonPart): string {
  if (progress.isMastered(part)) return `✓ ${t.lessons.mastered}`
  const passes = progress.passes(part)
  return passes ? t.lessons.passes(passes, PASSES_NEEDED) : ''
}
</script>

<template>
  <section class="lesson-card" :class="{ locked: !isStarted(lesson) }">
    <h2>{{ t.lessons.lesson(lesson) }}</h2>
    <p class="lesson-keys">
      <span v-for="key in newKeysOf(lesson)" :key="key">{{ key }}</span>
    </p>
    <button
      v-for="part in partsOf(lesson)"
      :key="partId(part)"
      type="button"
      class="lesson-part"
      :class="{ current: isCurrent(part), mastered: progress.isMastered(part) }"
      :disabled="!progress.isOpen(part)"
      :title="progress.isOpen(part) ? undefined : t.lessons.locked"
      @click="practice.start(part)"
    >
      <span>{{ t.lessons.parts[part.kind] }}</span>
      <span class="lesson-status">{{ status(part) }}</span>
    </button>
  </section>
</template>
