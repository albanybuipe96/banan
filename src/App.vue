<script setup lang="ts">
// The window: the header, and the page that fits what is going on.
import AppHeader from '@/components/common/AppHeader.vue'
import LayoutChoice from '@/components/lessons/LayoutChoice.vue'
import LessonsPage from '@/components/lessons/LessonsPage.vue'
import PracticePage from '@/components/practice/PracticePage.vue'
import ResultPage from '@/components/practice/ResultPage.vue'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

const practice = usePracticeStore()
</script>

<template>
  <AppHeader>
    <LayoutChoice v-if="!practice.part" />
    <button v-else type="button" class="header-button" @click="practice.leave()">
      {{ t.practice.back }}
    </button>
  </AppHeader>
  <LessonsPage v-if="!practice.part" />
  <ResultPage v-else-if="practice.result" :part="practice.part" :result="practice.result" />
  <PracticePage v-else :part="practice.part" />
</template>
