<script setup lang="ts">
// The learner: who it is, changing the name or keyboard, and letting someone else in.
import { ref, watch } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import LearnerForm from '@/components/learners/LearnerForm.vue'
import { useGameStore } from '@/stores/game-store'
import { useLearningStore } from '@/stores/learning-store'
import { usePanelStore } from '@/stores/panel-store'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const learning = useLearningStore()
const panel = usePanelStore()
const practice = usePracticeStore()
const game = useGameStore()
const progress = useProgressStore()
const editing = ref(false)

function testLevel() {
  game.leave()
  practice.startPlacement()
  panel.close()
}

// The learner may leave from here, or be removed in the form: either way the panel and any
// practice under way go too.
watch(
  () => learning.learner,
  (learner) => {
    if (learner) return
    panel.close()
    practice.leave()
    game.leave()
  },
)
</script>

<template>
  <section v-if="learning.learner">
    <LearnerForm v-if="editing" :learner="learning.learner" can-cancel @done="editing = false" />
    <template v-else>
      <p class="account-name">
        <bdi>{{ learning.learner.name }}</bdi>
      </p>
      <p>{{ t.learners.progress(progress.masteredCount, progress.parts.length) }}</p>
      <div class="panel-actions">
        <button type="button" @click="editing = true">
          <AppIcon name="edit" :size="20" />
          {{ t.learners.edit }}
        </button>
        <button type="button" @click="testLevel">
          <AppIcon name="certificates" :size="20" />
          {{ t.placement.title }}
        </button>
        <button type="button" @click="learning.leave()">
          <AppIcon name="switch" :size="20" />
          {{ t.learners.change }}
        </button>
      </div>
    </template>
  </section>
</template>
