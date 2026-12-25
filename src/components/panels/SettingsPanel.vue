<script setup lang="ts">
// The settings: the keyboard now, and those still to come, by name.
import { computed } from 'vue'
import type { KeyboardLook, Learner } from '../../../shared/learning'
import AppIcon from '@/components/common/AppIcon.vue'
import LayoutChoice from '@/components/learners/LayoutChoice.vue'
import type { LayoutId } from '@/domain/layouts/types'
import { useLearningStore } from '@/stores/learning-store'
import { t } from '@/strings/ar'

const COMING = ['themes', 'language', 'textSize', 'sound', 'marks'] as const

const learning = useLearningStore()

const change = (changes: Partial<Pick<Learner, 'layout' | 'keyboard'>>) => {
  if (learning.learner) void learning.changeLearner(learning.learner.id, changes)
}
const layout = computed<LayoutId>({
  get: () => learning.layout.id,
  set: (id) => change({ layout: id }),
})
const LOOKS = ['hands', 'latin'] as const
const toggle = (look: keyof KeyboardLook) =>
  change({ keyboard: { ...learning.keyboardLook, [look]: !learning.keyboardLook[look] } })
</script>

<template>
  <section>
    <h3>{{ t.learners.layoutLabel }}</h3>
    <LayoutChoice v-model="layout" />
    <button
      v-for="look in LOOKS"
      :key="look"
      type="button"
      role="switch"
      class="switch"
      :aria-checked="learning.keyboardLook[look]"
      @click="toggle(look)"
    >
      {{ t.panels.keyboardLooks[look] }}
    </button>
    <p class="coming-tag">{{ t.panels.inPreparation }}</p>
    <ul class="coming-settings">
      <li v-for="setting in COMING" :key="setting">
        <AppIcon :name="setting" :size="20" />
        {{ t.panels.comingSettings[setting] }}
      </li>
    </ul>
  </section>
</template>
