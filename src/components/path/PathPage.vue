<script setup lang="ts">
// The whole path: what to do now, the lessons in their chapters, and the stages still to come.
import LessonCard from './LessonCard.vue'
import NextStep from './NextStep.vue'
import { CHAPTERS, partsOf } from '@/domain/path/lessons'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

/** The stages not built yet (docs/PLAN.md, section 7, piece 7). */
const COMING = ['sentences', 'paragraphs', 'essays'] as const

const progress = useProgressStore()

function chapterProgress(lessons: readonly number[]): string {
  const parts = lessons.flatMap(partsOf)
  return t.path.passes(parts.filter(progress.isMastered).length, parts.length)
}
</script>

<template>
  <main class="path-page">
    <NextStep />
    <section v-for="(lessons, chapter) in CHAPTERS" :key="chapter" class="chapter">
      <header>
        <h2>{{ t.path.chapters[chapter] }}</h2>
        <span>{{ chapterProgress(lessons) }}</span>
      </header>
      <div class="lesson-cards">
        <LessonCard v-for="lesson in lessons" :key="lesson" :lesson="lesson" />
      </div>
    </section>
    <section class="chapter coming">
      <header>
        <h2>{{ t.path.coming }}</h2>
      </header>
      <ol class="coming-stages">
        <li v-for="stage in COMING" :key="stage">{{ t.practice.stages[stage] }}</li>
      </ol>
    </section>
  </main>
</template>
