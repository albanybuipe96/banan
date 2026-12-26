<script setup lang="ts">
// How one game goes: its speed, and, but for the journey, how many words come together and how often.
import { computed } from 'vue'
import {
  AS_IT_COMES,
  GAPS,
  SPEEDS,
  WORDS_TOGETHER,
  type GamesTuning,
  type GameTuning,
} from '../../../shared/game-tuning'
import type { GameId } from '../../../shared/learning'
import ChoiceRow from '@/components/common/ChoiceRow.vue'
import SliderRow from '@/components/common/SliderRow.vue'
import { useLearningStore } from '@/stores/learning-store'
import { t } from '@/strings'

const props = defineProps<{ id: GameId }>()
const learning = useLearningStore()
const tuning = computed(() => learning.games[props.id])
const isChanged = computed(() => JSON.stringify(tuning.value) !== JSON.stringify(AS_IT_COMES))

const withChange = (changes: Partial<GameTuning>): GamesTuning => ({
  ...learning.games,
  [props.id]: { ...tuning.value, ...changes },
})
const save = (games: GamesTuning) => {
  if (learning.learner) void learning.changeLearner(learning.learner.id, { games })
}
/** It follows the slider as it moves; the choice is saved when it is let go. */
const speed = computed<number>({
  get: () => tuning.value.speed,
  set: (chosen) => learning.tryOut({ games: withChange({ speed: chosen }) }),
})

// a list's names begin with a letter: an object puts bare numbers first, before what the game chooses
const namesOf = (numbers: readonly number[]) => ({
  auto: t.games.tuning.auto,
  ...Object.fromEntries(numbers.map((one) => [`n${one}`, t.games.tuning.number(one)])),
})
const choiceOf = (name: 'words' | 'gap') =>
  computed<string>({
    get: () => (tuning.value[name] === null ? 'auto' : `n${tuning.value[name]}`),
    set: (id) => save(withChange({ [name]: id === 'auto' ? null : Number(id.slice(1)) })),
  })
const words = choiceOf('words')
const gap = choiceOf('gap')
</script>

<template>
  <div class="game-settings">
    <SliderRow
      v-model="speed"
      :label="t.games.tuning.speed"
      :value="t.practice.percent(speed / 100)"
      :ends="[t.games.tuning.slower, t.games.tuning.faster]"
      :min="SPEEDS.slowest"
      :max="SPEEDS.fastest"
      :step="SPEEDS.step"
      @chosen="save(learning.games)"
    />
    <template v-if="id !== 'journey'">
      <h4>{{ t.games.tuning.words[id] }}</h4>
      <ChoiceRow
        v-model="words"
        :label="t.games.tuning.words[id]"
        :names="namesOf(WORDS_TOGETHER[id]!)"
      />
      <h4>{{ t.games.tuning.gap[id] }}</h4>
      <ChoiceRow v-model="gap" :label="t.games.tuning.gap[id]" :names="namesOf(GAPS)" />
    </template>
    <p class="font-hint">{{ t.games.tuning.hint[id === 'journey' ? 'journey' : 'others'] }}</p>
    <button
      v-if="isChanged"
      type="button"
      class="as-it-came"
      @click="save(withChange(AS_IT_COMES))"
    >
      {{ t.games.tuning.reset }}
    </button>
  </div>
</template>
