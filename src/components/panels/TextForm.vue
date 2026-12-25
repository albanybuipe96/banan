<script setup lang="ts">
// Adding a text of one's own, or changing or removing one.
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import type { OwnText } from '../../../shared/learning'
import { useTextsStore, type TextProblem } from '@/stores/texts-store'
import { t } from '@/strings/ar'

const LONGEST_NAME = 80

const props = defineProps<{ text: OwnText | null }>()
const emit = defineEmits<{ done: [] }>()

const texts = useTextsStore()
const title = ref(props.text?.title ?? '')
const content = ref(props.text?.text ?? '')
const problem = ref<TextProblem | null>(null)
/** Removing asks once more, in the same place. */
const confirmingRemoval = ref(false)

/** A few are enough to understand: the text may be half in another language. */
const SHOWN = 12
const leftOut = computed(() => texts.leftOut(content.value))

const field = useTemplateRef('field')
onMounted(() => field.value?.focus())

async function save() {
  problem.value = texts.problemWith(content.value)
  if (problem.value) return field.value?.focus()
  if (props.text) await texts.change(props.text.id, { title: title.value, text: content.value })
  else await texts.add(title.value, content.value)
  emit('done')
}

async function remove() {
  if (props.text) await texts.remove(props.text.id)
  emit('done')
}
</script>

<template>
  <form v-if="!confirmingRemoval" class="text-form" @submit.prevent="save">
    <label>
      {{ t.texts.content }}
      <textarea ref="field" v-model="content" dir="auto" rows="11" spellcheck="false" />
    </label>
    <p v-if="problem" class="text-problem" role="alert">{{ t.texts.problems[problem] }}</p>
    <p v-else-if="leftOut.length" class="font-hint">
      {{ t.texts.leftOut }}
      <bdi v-for="sign in leftOut.slice(0, SHOWN)" :key="sign">{{ sign }}</bdi>
      <template v-if="leftOut.length > SHOWN">…</template>
    </p>
    <label>
      {{ t.texts.title }}
      <input
        v-model="title"
        type="text"
        :maxlength="LONGEST_NAME"
        :placeholder="t.texts.titleHint"
        dir="auto"
      />
    </label>
    <div class="page-actions">
      <button type="submit" class="primary">{{ t.learners.save }}</button>
      <button type="button" @click="emit('done')">{{ t.learners.cancel }}</button>
      <button v-if="text" type="button" class="danger" @click="confirmingRemoval = true">
        {{ t.texts.remove }}
      </button>
    </div>
  </form>
  <div v-else class="text-form">
    <p>{{ t.texts.confirmRemoval(text!.title) }}</p>
    <div class="page-actions">
      <button type="button" class="danger" @click="remove">{{ t.texts.remove }}</button>
      <button type="button" @click="confirmingRemoval = false">{{ t.learners.cancel }}</button>
    </div>
  </div>
</template>
