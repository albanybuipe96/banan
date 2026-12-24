<script setup lang="ts">
// The window: the header, and the page that fits what is going on.
import AppHeader from '@/components/common/AppHeader.vue'
import LearnersPage from '@/components/learners/LearnersPage.vue'
import LessonsPage from '@/components/lessons/LessonsPage.vue'
import PracticePage from '@/components/practice/PracticePage.vue'
import ResultPage from '@/components/practice/ResultPage.vue'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

const learning = useLearningStore()
const practice = usePracticeStore()
</script>

<template>
  <AppHeader>
    <button v-if="practice.part" type="button" class="header-button" @click="practice.leave()">
      {{ t.practice.back }}
    </button>
    <button
      v-else-if="learning.learner"
      type="button"
      class="header-button"
      :title="t.learners.change"
      @click="learning.leave()"
    >
      <bdi>{{ learning.learner.name }}</bdi>
    </button>
  </AppHeader>
  <p v-if="learning.notSaved" class="not-saved" role="alert">{{ t.learners.notSaved }}</p>
  <LearnersPage v-if="!learning.learner" />
  <LessonsPage v-else-if="!practice.part" />
  <ResultPage v-else-if="practice.result" :part="practice.part" :result="practice.result" />
  <PracticePage v-else :part="practice.part" />
</template>
