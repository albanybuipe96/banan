<script setup lang="ts">
// The whole path on one screen: what to do now, and beside it the lessons in their chapters.
import LessonCard from './LessonCard.vue'
import NextStep from './NextStep.vue'
import { CHAPTERS, partsOf } from '@/domain/path/lessons'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const progress = useProgressStore()

function chapterProgress(lessons: readonly number[]): string {
  const parts = lessons.flatMap(partsOf)
  return t.path.passes(parts.filter(progress.isMastered).length, parts.length)
}
</script>

<template>
  <main class="path-page">
    <NextStep />
    <div class="chapters">
      <section
        v-for="(lessons, chapter) in CHAPTERS"
        :key="chapter"
        class="chapter"
        :style="{ '--lessons': lessons.length }"
      >
        <header>
          <h2>{{ t.path.chapters[chapter] }}</h2>
          <span>{{ chapterProgress(lessons) }}</span>
        </header>
        <div class="lesson-cards">
          <LessonCard v-for="lesson in lessons" :key="lesson" :lesson="lesson" />
        </div>
      </section>
    </div>
  </main>
</template>
