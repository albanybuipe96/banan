<script setup lang="ts">
// Under the text of the placement test, in the place of the finger to use: here nothing is shown,
// and one who doesn't know the letters ends it.
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

const practice = usePracticeStore()
</script>

<template>
  <div class="finger-tip placement-tip" :class="{ wrong: practice.isWrong && !practice.isPaused }">
    <span v-if="practice.isPaused">{{ t.practice.paused }}</span>
    <span v-else-if="practice.isWrong">{{ t.practice.correct }}</span>
    <span v-else>{{ t.placement.tip }}</span>
    <button type="button" @mousedown.prevent @click="practice.endPlacement()">
      {{ t.placement.end }}
    </button>
  </div>
</template>
