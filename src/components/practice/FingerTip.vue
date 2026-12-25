<script setup lang="ts">
// Which letter or sign comes next, and which finger types it; or that a mistake is to be erased.
import { computed } from 'vue'
import { shownAlone } from '@/domain/arabic-marks'
import { placeOf } from '@/domain/layouts/key-places'
import type { KeyPress } from '@/domain/layouts/types'
import { t } from '@/strings/ar'

const props = defineProps<{
  character: string | null
  press: KeyPress | null
  isWrong: boolean
  isPaused: boolean
}>()
const place = computed(() => (props.press ? placeOf(props.press.code) : undefined))
const name = computed(() => t.practice.signNames[props.character ?? ''])
</script>

<template>
  <p class="finger-tip" :class="{ wrong: isWrong && !isPaused }">
    <template v-if="isPaused">{{ t.practice.paused }}</template>
    <template v-else-if="isWrong">{{ t.practice.correct }}</template>
    <template v-else-if="character === ' '">{{ t.practice.nextSpace }}</template>
    <template v-else-if="character && place">
      {{ name ? `${t.practice.nextKey}: ${name}` : t.practice.nextLetter }}
      <b>{{ shownAlone(character) }}</b> {{ t.practice.fingers[place.finger] }}
      {{ t.practice.hands[place.hand] }}
      <template v-if="press?.shift">{{ t.practice.withShift }}</template>
    </template>
  </p>
</template>
