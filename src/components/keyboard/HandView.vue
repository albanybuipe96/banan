<script setup lang="ts">
// One hand, painted from the skin up: its rounding, tendons, knuckles, creases and nails.
import { computed } from 'vue'
import { handPath, jointsOf, tendonPaths, type Joint } from '@/domain/keyboard/hand-shape'
import type { FingerPose } from '@/domain/keyboard/hands'
import type { Hand } from '@/domain/layouts/types'

const props = defineProps<{ hand: Hand; poses: FingerPose[] }>()

const outline = computed(() => handPath(props.poses))
const tendons = computed(() => tendonPaths(props.poses))
const fingers = computed(() =>
  props.poses.map((pose) => ({ finger: pose.finger, ...jointsOf(pose) })),
)

/** Draws a detail at a joint, turned with the finger, where 1 is half the finger's width. */
const at = ({ x, y, size, turn }: Joint) => ({
  transform: `translate(${x * 100}px, ${y * 100}px) rotate(${turn}deg) scale(${size * 100})`,
})
</script>

<template>
  <g class="hand">
    <clipPath :id="`hand-${hand}`"><path :d="outline" /></clipPath>
    <path class="hand-shadow" :d="outline" />
    <path class="hand-skin" :d="outline" />
    <g :clip-path="`url(#hand-${hand})`">
      <!-- darker towards every edge, so that the fingers are round -->
      <path class="hand-rounding" :d="outline" />
      <g class="hand-tendons">
        <path v-for="(tendon, i) in tendons" :key="i" :d="tendon" />
      </g>
      <g v-for="{ finger, tip, end, middle, knuckle } in fingers" :key="finger">
        <g :style="at(knuckle)">
          <ellipse class="dip" cx="0.12" cy="0.42" rx="1.05" ry="0.75" />
          <ellipse class="bump" rx="0.95" ry="0.85" />
          <path class="crease faint" d="M-.42 -.12Q0 -.3 .42 -.1M-.36 .1Q0 -.04 .38 .12" />
        </g>
        <g :style="at(middle)">
          <ellipse class="dip" cx="0.1" cy="0.2" rx="0.95" ry="0.7" />
          <ellipse class="bump" rx="0.85" ry="0.72" />
          <path
            class="crease"
            d="M-.6 -.24Q-.05 -.5 .58 -.22M-.68 -.04Q0 -.2 .66 -.03M-.66 .15Q.04 .1 .64 .17M-.5 .34Q0 .42 .5 .33"
          />
        </g>
        <g :style="at(end)">
          <ellipse class="bump" rx="0.8" ry="0.5" />
          <path class="crease" d="M-.58 -.06Q0 -.24 .56 -.05M-.6 .12Q0 .02 .58 .13" />
        </g>
        <g :style="at(tip)">
          <path class="nail-bed" d="M-.66 -.5C-.7 .1 -.62 .62 0 .64C.62 .62 .7 .1 .66 -.5Z" />
          <path
            class="nail"
            d="M-.58 -.48C-.62 .06 -.54 .52 0 .54C.54 .52 .62 .06 .58 -.48C.44 -.92 -.44 -.92 -.58 -.48Z"
          />
          <path class="nail-moon" d="M-.34 .46C-.24 .16 .24 .16 .34 .46C.2 .54 -.2 .54 -.34 .46Z" />
          <path
            class="nail-end"
            d="M-.57 -.5C-.44 -.92 .44 -.92 .57 -.5C.36 -.74 -.36 -.74 -.57 -.5Z"
          />
          <path class="nail-shine" d="M-.32 -.42Q-.38 0 -.28 .28" />
        </g>
      </g>
    </g>
    <path class="hand-edge" :d="outline" />
  </g>
</template>
