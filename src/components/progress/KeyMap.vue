<script setup lang="ts">
// The learner's keyboard, each key coloured by how it goes, and the numbers of the one pointed at.
import { computed, ref } from 'vue'
import ChoiceRow from '@/components/common/ChoiceRow.vue'
import KeyCap from '@/components/keyboard/KeyCap.vue'
import { shownAlone } from '@/domain/arabic-marks'
import { KEY_ROWS } from '@/domain/keyboard/key-rows'
import type { KeyboardLayout } from '@/domain/layouts/types'
import { keyStates, LEVELS, type Measure, type Totals } from '@/domain/progress/key-state'
import { t } from '@/strings/ar'

const props = defineProps<{ layout: KeyboardLayout; totals: Totals }>()

const measure = ref<Measure>('accuracy')
const states = computed(() => keyStates(props.layout, props.totals))
/** What was typed is written plainly, the rest faintly. */
const tried = computed(() => new Set(Object.keys(props.totals)))
const pointed = ref<string | null>(null)
const detail = computed(() => (pointed.value ? states.value[pointed.value] : undefined))
const levelOf = (code: string) => states.value[code]?.level[measure.value]
const nameOf = (character: string) => (character === ' ' ? t.progress.space : shownAlone(character))
</script>

<template>
  <section class="key-map" :class="`by-${measure}`">
    <header>
      <h3>{{ t.progress.keys }}</h3>
      <ChoiceRow v-model="measure" :label="t.progress.measure" :names="t.progress.measures" />
    </header>
    <div
      class="keyboard"
      :class="`keyboard-${layout.keys}`"
      dir="ltr"
      role="img"
      :aria-label="t.progress.keys"
    >
      <div class="key-rows" @pointerleave="pointed = null">
        <div v-for="(row, index) in KEY_ROWS[layout.keys]" :key="index" class="key-row">
          <KeyCap
            v-for="shape in row"
            :key="shape.code"
            :shape="shape"
            :characters="layout.characters[shape.code]"
            :learned="tried"
            :latin="false"
            :next="null"
            :class="[`level-${levelOf(shape.code) ?? 'none'}`, { pointed: pointed === shape.code }]"
            @pointerenter="pointed = shape.code"
          />
        </div>
      </div>
    </div>
    <p v-if="detail" class="key-detail">
      <span v-for="one in detail.characters" :key="one.character">
        <b>{{ nameOf(one.character) }}</b>
        {{ t.progress.measures.accuracy }} {{ t.practice.percent(one.accuracy) }}،
        {{ t.progress.time }} {{ t.progress.seconds(one.time) }}، {{ t.progress.presses }}
        {{ t.progress.count(one.presses) }}
      </span>
      <template v-if="detail.level[measure] === null">({{ t.progress.notJudged }})</template>
    </p>
    <p v-else-if="pointed && layout.characters[pointed]" class="key-detail">
      {{ t.progress.notJudged }}
    </p>
    <ul v-else class="key-levels">
      <li v-for="level in LEVELS" :key="level">
        <i :class="`level-${level}`" />{{ t.progress.levels[measure][level] }}
      </li>
    </ul>
  </section>
</template>
