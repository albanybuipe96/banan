<script setup lang="ts">
// Which letter comes next, and which finger types it.
import { computed } from 'vue'
import { placeOf } from '@/domain/layouts/key-places'
import type { KeyPress } from '@/domain/layouts/types'
import { t } from '@/strings/ar'

const props = defineProps<{ character: string; press: KeyPress | null }>()
const place = computed(() => (props.press ? placeOf(props.press.code) : undefined))
</script>

<template>
  <p class="finger-tip">
    <template v-if="character === ' '">{{ t.practice.nextSpace }}</template>
    <template v-else-if="place">
      {{ t.practice.nextLetter }} <b>{{ character }}</b> {{ t.practice.fingers[place.finger] }}
      {{ t.practice.hands[place.hand] }}
      <template v-if="press?.shift">{{ t.practice.withShift }}</template>
    </template>
  </p>
</template>
