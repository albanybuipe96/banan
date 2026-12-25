<script setup lang="ts">
// One key: what it types large, what it types with Shift above it, and its Latin letter small.
import { computed } from 'vue'
import { isMark, shownAlone } from '@/domain/arabic-marks'
import { otherDigit } from '@/domain/arabic-digits'
import { latinOf, type KeyShape } from '@/domain/keyboard/key-rows'
import { placeOf } from '@/domain/layouts/key-places'
import type { KeyCharacters, KeyPress } from '@/domain/layouts/types'

const props = defineProps<{
  shape: KeyShape
  /** Undefined for a key that types nothing (Tab, Shift …). */
  characters: KeyCharacters | undefined
  learned: ReadonlySet<string>
  latin: boolean
  /** Set when this is the key to press next. */
  next: KeyPress | null
}>()

const isKnown = (character: string | undefined) =>
  character !== undefined &&
  (props.learned.has(character) || props.learned.has(otherDigit(character)))

const base = computed(() => props.characters?.base.trim() ?? '')
const shift = computed(() => props.characters?.shift ?? '')
/** Not twice the same: Windows types 1 2 3, and a hyphen is a hyphen. */
const latin = computed(() => {
  const letter = latinOf(props.shape.code)
  return props.latin && letter !== base.value ? letter : ''
})

const isBump = computed(() => ['KeyF', 'KeyJ'].includes(props.shape.code))
const classes = computed(() => [
  `finger-${placeOf(props.shape.code)?.finger ?? 'none'}`,
  {
    next: props.next !== null,
    'next-with-shift': props.next?.shift,
    named: props.shape.name !== undefined,
    space: props.shape.code === 'Space',
    known: isKnown(base.value) || isKnown(shift.value),
    'no-latin': !props.latin,
  },
])
</script>

<template>
  <span class="key" :class="classes" :style="{ '--width': shape.width }" :data-code="shape.code">
    <span v-if="shape.name" class="key-name">{{ shape.name }}</span>
    <template v-else>
      <span class="key-main" :class="{ unknown: !isKnown(base) }">{{ shownAlone(base) }}</span>
      <span class="key-shift" :class="{ unknown: !isKnown(shift), mark: isMark(shift) }">{{
        shownAlone(shift)
      }}</span>
      <span class="key-latin">{{ latin }}</span>
      <i v-if="isBump" class="key-bump" />
    </template>
  </span>
</template>
