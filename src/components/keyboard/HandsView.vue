<script setup lang="ts">
// The typist's hands over the keys: for each hand, the picture that shows what it does now.
import { computed } from 'vue'
import { handsFor, handsOpacity, PICTURE, pictureName } from '@/domain/keyboard/hands'
import { ROW_COUNT, ROW_WIDTH } from '@/domain/keyboard/key-rows'
import type { Hand, KeyPress } from '@/domain/layouts/types'

const props = defineProps<{ next: KeyPress | null; faintness: number }>()

const PICTURES = import.meta.glob<string>('../../assets/hands/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const poses = computed(() => handsFor(props.next))
const pictureOf = (name: string) => PICTURES[`../../assets/hands/${name}.webp`]

/** Below the keyboard they fade away, before the page would have to scroll for them. */
const ROWS_SHOWN = 6.7

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`
const placeOf = (hand: Hand) => ({
  left: percent(PICTURE.left[hand], ROW_WIDTH),
  top: percent(PICTURE.top, ROWS_SHOWN),
  width: percent(PICTURE.width, ROW_WIDTH),
  height: percent(PICTURE.height, ROWS_SHOWN),
})
</script>

<template>
  <div
    class="hands"
    :style="{ height: percent(ROWS_SHOWN, ROW_COUNT), opacity: handsOpacity(faintness) }"
    aria-hidden="true"
  >
    <!-- decoded before it is shown, or the hand would blink from key to key -->
    <img
      v-for="pose in poses"
      :key="pose.hand"
      class="hand"
      :class="{ 'active-finger': pose.finger }"
      :data-finger="pose.finger ? `${pose.hand} ${pose.finger}` : undefined"
      :data-at="pose.at"
      :src="pictureOf(pictureName(pose))"
      :style="placeOf(pose.hand)"
      decoding="sync"
      draggable="false"
      alt=""
    />
  </div>
</template>
