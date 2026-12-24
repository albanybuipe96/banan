<script setup lang="ts">
// The keyboard on the screen: a guide for the eyes, not something to click.
import { computed } from 'vue'
import type { KeyboardProps } from './keyboard-props'
import { shownAlone } from '@/domain/arabic-marks'
import { KEY_PLACES, placeOf } from '@/domain/layouts/key-places'
import { pressFor } from '@/domain/layouts/layouts'
import type { KeyPlace, RowName } from '@/domain/layouts/types'
import { t } from '@/strings/ar'

const props = defineProps<KeyboardProps>()

const learnedCodes = computed(
  () => new Set(['Space', ...props.learned.map((key) => pressFor(props.layout, key)?.code)]),
)

const rows = computed(() => {
  const names: RowName[] = ['number', 'top', 'home', 'bottom', 'space']
  return names
    .map((name) => ({ name, keys: KEY_PLACES.filter((place) => place.row === name) }))
    .filter(({ name, keys }) => name !== 'number' || keys.some(({ code }) => isLearned(code)))
})

const isLearned = (code: string) => learnedCodes.value.has(code)

/** The keys with a small bump, where the index fingers rest. */
const isBump = (code: string) => code === 'KeyF' || code === 'KeyJ'

/** What is written on a key: its Shift character while that is the one to type. */
function labelOf(code: string): string {
  const key = props.layout.characters[code]
  const isShifted = props.next?.shift && props.next.code === code
  return shownAlone((isShifted ? key?.shift : key?.base)?.trim() ?? '')
}

/** Shift is held by the hand that isn't typing the letter. */
const shiftHand = computed(() => {
  if (!props.next?.shift) return null
  return placeOf(props.next.code)?.hand === 'left' ? 'right' : 'left'
})

const classesOf = (place: KeyPlace) => [
  `finger-${place.finger}`,
  {
    faded: !isLearned(place.code),
    next: props.next?.code === place.code,
    wrong: props.wrongCode === place.code,
    bump: isBump(place.code),
  },
]
</script>

<template>
  <div class="keyboard" dir="ltr" role="img" :aria-label="t.practice.keyboard">
    <div v-for="row in rows" :key="row.name" class="key-row" :class="`row-${row.name}`">
      <span
        v-if="row.name === 'bottom'"
        class="key shift shift-left"
        :class="{ held: shiftHand === 'left' }"
        >Shift</span
      >
      <span
        v-for="place in row.keys"
        :key="place.code"
        class="key"
        :class="classesOf(place)"
        :data-code="place.code"
        >{{ labelOf(place.code) }}</span
      >
      <span
        v-if="row.name === 'bottom'"
        class="key shift shift-right"
        :class="{ held: shiftHand === 'right' }"
        >Shift</span
      >
    </div>
  </div>
</template>
