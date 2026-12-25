<script setup lang="ts">
// See-through hands over the keys. The finger to use is coloured, and reaches for its key.
import { computed } from 'vue'
import { fingerPath, HANDS_HEIGHT } from '@/domain/keyboard/hand-shape'
import { handsFor } from '@/domain/keyboard/hands'
import { ROW_COUNT, ROW_WIDTH } from '@/domain/keyboard/key-rows'
import type { KeyPress, LayoutId } from '@/domain/layouts/types'
import HandPaints from './HandPaints.vue'
import HandView from './HandView.vue'

const props = defineProps<{ layout: LayoutId; next: KeyPress | null }>()

const poses = computed(() => handsFor(props.layout, props.next))
const active = computed(() => poses.value.filter((pose) => pose.isActive))
</script>

<template>
  <svg
    class="hands"
    :viewBox="`0 0 ${ROW_WIDTH * 100} ${HANDS_HEIGHT * 100}`"
    preserveAspectRatio="none"
    :style="{ height: `${(HANDS_HEIGHT / ROW_COUNT) * 100}%` }"
    aria-hidden="true"
  >
    <HandPaints />
    <HandView
      v-for="hand in ['left', 'right'] as const"
      :key="hand"
      :hand="hand"
      :poses="poses.filter((pose) => pose.hand === hand)"
    />
    <g v-for="pose in active" :key="`${pose.hand} ${pose.finger}`">
      <!-- the colour melts into the hand at the knuckle -->
      <linearGradient
        :id="`reach-${pose.hand}-${pose.finger}`"
        gradientUnits="userSpaceOnUse"
        :x1="pose.tip.x * 100"
        :y1="pose.tip.y * 100"
        :x2="pose.knuckle.x * 100"
        :y2="pose.knuckle.y * 100"
      >
        <stop offset="0.35" class="reach-colour" />
        <stop offset="1" class="reach-end" />
      </linearGradient>
      <path
        class="active-finger"
        :data-finger="`${pose.hand} ${pose.finger}`"
        :d="fingerPath(pose)"
        :fill="`url(#reach-${pose.hand}-${pose.finger})`"
        :stroke="`url(#reach-${pose.hand}-${pose.finger})`"
      />
    </g>
  </svg>
</template>
