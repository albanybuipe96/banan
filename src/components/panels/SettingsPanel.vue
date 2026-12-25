<script setup lang="ts">
// The settings: the keyboard now, and those still to come, by name.
import { computed } from 'vue'
import type { Learner } from '../../../shared/learning'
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
const toggle = (look: 'hands' | 'latin') =>
  change({ keyboard: { ...learning.keyboardLook, [look]: !learning.keyboardLook[look] } })

/** The hands follow the slider as it moves; the choice is saved when it is let go. */
const faintness = computed<number>({
  get: () => learning.keyboardLook.faintness,
  set: (value) => learning.tryKeyboardLook({ ...learning.keyboardLook, faintness: value }),
})
</script>

<template>
  <section>
    <h3>{{ t.learners.layoutLabel }}</h3>
    <LayoutChoice v-model="layout" />
    <button
      type="button"
      role="switch"
      class="switch"
      :aria-checked="learning.keyboardLook.hands"
      @click="toggle('hands')"
    >
      {{ t.panels.keyboardLooks.hands }}
    </button>
    <label v-if="learning.keyboardLook.hands" class="slider">
      {{ t.panels.handsFaintness }}
      <span class="slider-line">
        <small aria-hidden="true">{{ t.panels.handsClearer }}</small>
        <input
          v-model.number="faintness"
          type="range"
          min="0"
          max="100"
          step="5"
          :aria-label="t.panels.handsFaintness"
          @change="change({ keyboard: learning.keyboardLook })"
        />
        <small aria-hidden="true">{{ t.panels.handsFainter }}</small>
      </span>
    </label>
    <button
      type="button"
      role="switch"
      class="switch"
      :aria-checked="learning.keyboardLook.latin"
      @click="toggle('latin')"
    >
      {{ t.panels.keyboardLooks.latin }}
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
