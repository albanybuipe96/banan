<script setup lang="ts">
// What to do now: the next part of the path, with its letters large, and the keys that need care.
// (No middle dot after a lesson's number: it looks like the digit ٠.)
import { partName } from './part-name'
import AppIcon from '@/components/common/AppIcon.vue'
import { shownAlone } from '@/domain/arabic-marks'
import { newKeysOf } from '@/domain/path/lessons'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const practice = usePracticeStore()
const progress = useProgressStore()
</script>

<template>
  <section class="glass-page next-step">
    <div class="next-step-text">
      <template v-if="progress.current">
        <h2>{{ t.path.next }}</h2>
        <p>{{ t.path.lesson(progress.current.lesson) }}: {{ partName(progress.current) }}</p>
        <button type="button" class="primary" @click="practice.start(progress.current)">
          <AppIcon name="play" :size="18" />
          {{ t.path.go }}
        </button>
      </template>
      <template v-else>
        <h2>{{ t.path.allMastered }}</h2>
        <p>{{ t.path.moreComing }}</p>
      </template>
    </div>
    <div v-if="progress.weakKeys.length" class="review">
      <h2>{{ t.result.weakKeys }}</h2>
      <p class="weak-keys">
        <b v-for="key in progress.weakKeys" :key="key">{{ shownAlone(key) }}</b>
      </p>
      <button type="button" @click="practice.review()">{{ t.path.review }}</button>
    </div>
    <p v-if="progress.current" class="next-letters" aria-hidden="true">
      <span v-for="key in newKeysOf(progress.current.lesson)" :key="key">{{
        shownAlone(key)
      }}</span>
    </p>
    <progress
      :value="progress.masteredCount"
      :max="progress.parts.length"
      :aria-label="t.learners.progress(progress.masteredCount, progress.parts.length)"
    />
  </section>
</template>
