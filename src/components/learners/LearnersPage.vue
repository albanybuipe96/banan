<script setup lang="ts">
// Who is learning? The learners on this computer, or a welcome when there are none yet.
import { computed, ref } from 'vue'
import type { Learner } from '../../../shared/learning'
import LearnerForm from './LearnerForm.vue'
import StarMark from '@/components/common/StarMark.vue'
import { useLearningStore } from '@/stores/learning-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const learning = useLearningStore()
const progress = useProgressStore()

/** The form open on the page: for a new learner, for one of them, or none. */
const form = ref<'new' | Learner | null>(null)
const isFirst = computed(() => learning.learners.length === 0)
const edited = computed(() => (form.value === 'new' ? null : form.value))

const title = computed(() => {
  if (isFirst.value) return t.learners.welcome
  if (form.value === null) return t.learners.title
  return edited.value ? edited.value.name : t.learners.add
})
</script>

<template>
  <main class="learners-page">
    <section class="framed-page">
      <div class="ornament-line">
        <StarMark :size="28" />
        <h1>{{ title }}</h1>
        <StarMark :size="28" />
      </div>
      <p v-if="isFirst" class="learners-intro">{{ t.learners.intro }}</p>
      <LearnerForm
        v-if="isFirst || form !== null"
        :learner="edited"
        :can-cancel="!isFirst"
        @done="form = null"
      />
      <template v-else>
        <ul class="learner-list">
          <li v-for="learner in learning.learners" :key="learner.id">
            <button
              type="button"
              class="learner"
              :class="{ last: learner.id === learning.data.lastLearnerId }"
              @click="learning.choose(learner.id)"
            >
              <bdi>{{ learner.name }}</bdi>
              <span>{{
                t.learners.progress(progress.masteredBy(learner.id), progress.parts.length)
              }}</span>
            </button>
            <button type="button" class="learner-edit" @click="form = learner">
              {{ t.learners.edit }}
            </button>
          </li>
        </ul>
        <div class="page-actions">
          <button type="button" @click="form = 'new'">{{ t.learners.add }}</button>
        </div>
      </template>
    </section>
  </main>
</template>
