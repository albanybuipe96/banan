<script setup lang="ts">
// What to do now: the next part of the path, and the letters that need care, if any.
// (No middle dot after a lesson's number: it looks like the digit ٠.)
import { partName } from './part-name'
import { shownAlone } from '@/domain/arabic-marks'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const practice = usePracticeStore()
const progress = useProgressStore()
</script>

<template>
  <section class="framed-page next-step">
    <div v-if="progress.current">
      <h2>{{ t.path.next }}</h2>
      <p>
        {{ t.path.lesson(progress.current.lesson) }}:
        {{ partName(progress.current) }}
      </p>
      <div class="page-actions">
        <button type="button" class="primary" @click="practice.start(progress.current)">
          {{ t.path.go }}
        </button>
      </div>
    </div>
    <div v-else>
      <h2>{{ t.path.allMastered }}</h2>
      <p>{{ t.path.moreComing }}</p>
    </div>
    <div v-if="progress.weakKeys.length" class="review">
      <h2>{{ t.result.weakKeys }}</h2>
      <p class="weak-keys">
        <b v-for="key in progress.weakKeys" :key="key">{{ shownAlone(key) }}</b>
      </p>
      <div class="page-actions">
        <button type="button" @click="practice.review()">{{ t.path.review }}</button>
      </div>
    </div>
  </section>
</template>
