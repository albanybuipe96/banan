<script setup lang="ts">
// What to do now, beside the lessons: the next part of the path, with its letters large, the keys
// that need care, and the stages still to come.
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

/** The stages not built yet (docs/PLAN.md, section 7, piece 7). */
const COMING = ['sentences', 'paragraphs', 'essays'] as const
</script>

<template>
  <aside class="glass-page next-step">
    <section v-if="progress.current">
      <p class="next-letters" aria-hidden="true">
        <span v-for="key in newKeysOf(progress.current.lesson)" :key="key">{{
          shownAlone(key)
        }}</span>
      </p>
      <h2>{{ t.path.next }}</h2>
      <p class="next-name">
        {{ t.path.lesson(progress.current.lesson) }}: {{ partName(progress.current) }}
      </p>
      <button type="button" class="primary" @click="practice.start(progress.current)">
        <AppIcon name="play" :size="18" />
        {{ t.path.go }}
      </button>
    </section>
    <section v-else>
      <p class="next-name">{{ t.path.allMastered }}</p>
      <p>{{ t.path.moreComing }}</p>
    </section>

    <section class="next-progress">
      <progress :value="progress.masteredCount" :max="progress.parts.length" aria-hidden="true" />
      <p>{{ t.learners.progress(progress.masteredCount, progress.parts.length) }}</p>
    </section>

    <section v-if="progress.weakKeys.length" class="review">
      <h2>{{ t.result.weakKeys }}</h2>
      <p class="weak-keys">
        <b v-for="key in progress.weakKeys" :key="key">{{ shownAlone(key) }}</b>
      </p>
      <button type="button" @click="practice.review()">{{ t.path.review }}</button>
    </section>

    <section class="coming">
      <h2>{{ t.path.coming }}</h2>
      <ol>
        <li v-for="stage in COMING" :key="stage">{{ t.practice.stages[stage] }}</li>
      </ol>
    </section>
  </aside>
</template>
