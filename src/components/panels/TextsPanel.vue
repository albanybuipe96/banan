<script setup lang="ts">
// The learner's own texts: a click on one practises it. A text with marks has a switch for them.
import { ref } from 'vue'
import type { OwnText } from '../../../shared/learning'
import TextForm from './TextForm.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { hasOrnaments, wordsOf } from '@/domain/own-texts/text-to-type'
import { ownPart } from '@/domain/path/lessons'
import { useGameStore } from '@/stores/game-store'
import { usePanelStore } from '@/stores/panel-store'
import { usePracticeStore } from '@/stores/practice-store'
import { useTextsStore } from '@/stores/texts-store'
import { t } from '@/strings/ar'

const texts = useTextsStore()
const practice = usePracticeStore()
const game = useGameStore()
const panel = usePanelStore()
/** `new` for a text to add. */
const editing = ref<OwnText | 'new' | null>(null)

function stateOf(text: OwnText): string {
  const words = wordsOf(text.text).length
  if (practice.isKept(ownPart(text.id))) return t.texts.unfinished
  if (texts.isFinished(text)) return t.texts.finished
  return text.place ? t.texts.reached(text.place / words) : t.texts.words(words)
}

function practise(id: string) {
  game.leave()
  texts.practise(id)
  panel.close()
}
</script>

<template>
  <TextForm v-if="editing" :text="editing === 'new' ? null : editing" @done="editing = null" />
  <section v-else>
    <button type="button" class="add-music add-text" @click="editing = 'new'">
      <AppIcon name="add" :size="20" />
      {{ t.texts.add }}
    </button>
    <ul v-if="texts.texts.length" class="own-texts">
      <li v-for="text in texts.texts" :key="text.id">
        <button type="button" class="own-text" @click="practise(text.id)">
          <bdi>{{ text.title }}</bdi>
          <small>{{ stateOf(text) }}</small>
        </button>
        <button
          type="button"
          class="track-remove text-edit"
          :aria-label="t.texts.edit(text.title)"
          :title="t.texts.edit(text.title)"
          @click="editing = text"
        >
          <AppIcon name="edit" :size="17" />
        </button>
        <button
          v-if="hasOrnaments(text.text)"
          type="button"
          role="switch"
          class="switch"
          :aria-checked="text.withMarks"
          @click="texts.change(text.id, { withMarks: !text.withMarks })"
        >
          {{ t.texts.withMarks }}
        </button>
      </li>
    </ul>
    <p v-else class="font-hint">{{ t.texts.none }}</p>
  </section>
</template>
