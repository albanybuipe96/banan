<script setup lang="ts">
// The whole path: what to do now, the lessons in their chapters, and the stages still to come.
import LessonCard from './LessonCard.vue'
import NextStep from './NextStep.vue'
import StarMark from '@/components/common/StarMark.vue'
import { CHAPTERS } from '@/domain/path/lessons'
import { t } from '@/strings/ar'

/** The stages not built yet (docs/PLAN.md, section 7, pieces 6 and 7). */
const COMING = ['signs', 'sentences', 'paragraphs', 'essays'] as const
</script>

<template>
  <main class="path-page">
    <NextStep />
    <section v-for="(lessons, chapter) in CHAPTERS" :key="chapter" class="chapter">
      <div class="ornament-line">
        <StarMark :size="24" />
        <h2>{{ t.path.chapters[chapter] }}</h2>
        <StarMark :size="24" />
      </div>
      <div class="lesson-cards">
        <LessonCard v-for="lesson in lessons" :key="lesson" :lesson="lesson" />
      </div>
    </section>
    <section class="chapter">
      <div class="ornament-line">
        <StarMark :size="24" />
        <h2>{{ t.path.coming }}</h2>
        <StarMark :size="24" />
      </div>
      <ol class="coming-stages">
        <li v-for="stage in COMING" :key="stage">{{ t.practice.stages[stage] }}</li>
      </ol>
    </section>
  </main>
</template>
