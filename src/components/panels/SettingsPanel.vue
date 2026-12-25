<script setup lang="ts">
// The settings: the keyboard now, and those still to come, by name.
import { computed } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import LayoutChoice from '@/components/learners/LayoutChoice.vue'
import type { LayoutId } from '@/domain/layouts/types'
import { useLearningStore } from '@/stores/learning-store'
import { t } from '@/strings/ar'

const COMING = ['themes', 'language', 'textSize', 'sound', 'marks'] as const

const learning = useLearningStore()
const layout = computed<LayoutId>({
  get: () => learning.layout.id,
  set: (id) => {
    if (learning.learner)
      void learning.changeLearner(learning.learner.id, learning.learner.name, id)
  },
})
</script>

<template>
  <section>
    <h3>{{ t.learners.layoutLabel }}</h3>
    <LayoutChoice v-model="layout" />
    <p class="coming-tag">{{ t.panels.inPreparation }}</p>
    <ul class="coming-settings">
      <li v-for="setting in COMING" :key="setting">
        <AppIcon :name="setting" :size="20" />
        {{ t.panels.comingSettings[setting] }}
      </li>
    </ul>
  </section>
</template>
