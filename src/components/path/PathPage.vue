<script setup lang="ts">
// The path: what to do now, and beside it the lessons in their chapters. It has two pages, each
// seen at once: the letters and signs, then the sentences and texts.
import { ref } from 'vue'
import LessonCard from './LessonCard.vue'
import NextStep from './NextStep.vue'
import { CHAPTERS, pageOf, partsOf, PATH_PAGES, type PathPage } from '@/domain/path/lessons'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const progress = useProgressStore()

/** It opens where the learner is. */
const page = ref<PathPage>(progress.current ? pageOf(progress.current) : 'texts')

function chapterProgress(lessons: readonly number[]): string {
  const parts = lessons.flatMap(partsOf)
  return t.path.passes(parts.filter(progress.isMastered).length, parts.length)
}
</script>

<template>
  <main class="path-page">
    <NextStep v-model:page="page" />
    <div class="chapters" :class="`chapters-${page}`">
      <section
        v-for="chapter in PATH_PAGES[page]"
        :key="chapter"
        class="chapter"
        :style="{ '--lessons': CHAPTERS[chapter].length }"
      >
        <header>
          <h2>{{ t.path.chapters[chapter] }}</h2>
          <span>{{ chapterProgress(CHAPTERS[chapter]) }}</span>
        </header>
        <div class="lesson-cards">
          <LessonCard v-for="lesson in CHAPTERS[chapter]" :key="lesson" :lesson="lesson" />
        </div>
      </section>
    </div>
  </main>
</template>
