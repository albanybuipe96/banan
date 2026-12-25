<script setup lang="ts">
// A learner's name and keyboard: for a new learner, or to change one (and then also to remove).
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import type { Learner } from '../../../shared/learning'
import LayoutChoice from './LayoutChoice.vue'
import { suggestLayout } from '@/domain/layouts/layouts'
import type { LayoutId } from '@/domain/layouts/types'
import { systemName } from '@/storage/learning-storage'
import { useLearningStore } from '@/stores/learning-store'
import { t } from '@/strings/ar'

const LONGEST_NAME = 60

const props = defineProps<{ learner: Learner | null; canCancel: boolean }>()
const emit = defineEmits<{ done: [] }>()

const learning = useLearningStore()
const name = ref(props.learner?.name ?? '')
const layout = ref<LayoutId>(props.learner?.layout ?? suggestLayout(systemName()))
/** Removing asks once more, in the same place. */
const confirmingRemoval = ref(false)
const canSave = computed(() => name.value.trim() !== '')

const nameField = useTemplateRef('nameField')
onMounted(() => nameField.value?.focus())

async function save() {
  if (!canSave.value) return
  const changes = { name: name.value, layout: layout.value }
  if (props.learner) await learning.changeLearner(props.learner.id, changes)
  else await learning.addLearner(name.value, layout.value)
  emit('done')
}

async function remove() {
  if (props.learner) await learning.removeLearner(props.learner.id)
  emit('done')
}
</script>

<template>
  <form v-if="!confirmingRemoval" class="learner-form" @submit.prevent="save">
    <label>
      <span>{{ t.learners.name }}</span>
      <input ref="nameField" v-model="name" type="text" :maxlength="LONGEST_NAME" dir="auto" />
    </label>
    <div class="form-field">
      <span>{{ t.learners.layoutLabel }}</span>
      <LayoutChoice v-model="layout" />
    </div>
    <div class="page-actions">
      <button type="submit" class="primary" :disabled="!canSave">
        {{ learner ? t.learners.save : t.learners.begin }}
      </button>
      <button v-if="canCancel" type="button" @click="emit('done')">{{ t.learners.cancel }}</button>
      <button v-if="learner" type="button" class="danger" @click="confirmingRemoval = true">
        {{ t.learners.remove }}
      </button>
    </div>
  </form>
  <div v-else class="learner-form" role="alertdialog" :aria-label="t.learners.remove">
    <p>{{ t.learners.confirmRemoval(learner!.name) }}</p>
    <div class="page-actions">
      <button type="button" @click="confirmingRemoval = false">{{ t.learners.keep }}</button>
      <button type="button" class="danger" @click="remove">{{ t.learners.removeForGood }}</button>
    </div>
  </div>
</template>
