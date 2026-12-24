<script setup lang="ts">
// The lessons, as cards. The path page, with all six stages, replaces it in piece 5.
import LessonCard from './LessonCard.vue'
import StarMark from '@/components/common/StarMark.vue'
import { LESSONS_READY } from '@/stores/progress-store'
import { t } from '@/strings/ar'
</script>

<template>
  <main class="lessons-page">
    <div class="ornament-line">
      <StarMark :size="28" />
      <h1>{{ t.lessons.title }}</h1>
      <StarMark :size="28" />
    </div>
    <div class="lesson-cards">
      <LessonCard v-for="lesson in LESSONS_READY" :key="lesson" :lesson="lesson" />
    </div>
  </main>
</template>
