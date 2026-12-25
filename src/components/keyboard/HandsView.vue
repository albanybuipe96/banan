<script setup lang="ts">
// See-through hands over the keys. The finger to use is coloured, and reaches for its key.
import { computed } from 'vue'
import { fingerPath, fingerTurn, handsFor, HANDS_HEIGHT, palmPath } from '@/domain/keyboard/hands'
import { ROW_COUNT, ROW_WIDTH } from '@/domain/keyboard/key-rows'
import type { KeyPress, LayoutId } from '@/domain/layouts/types'

const props = defineProps<{ layout: LayoutId; next: KeyPress | null }>()

const poses = computed(() => handsFor(props.layout, props.next))
const active = computed(() => poses.value.filter((pose) => pose.isActive))
const UNIT = 100
</script>

<template>
  <svg
    class="hands"
    :viewBox="`0 0 ${ROW_WIDTH * UNIT} ${HANDS_HEIGHT * UNIT}`"
    preserveAspectRatio="none"
    :style="{ height: `${(HANDS_HEIGHT / ROW_COUNT) * 100}%` }"
    aria-hidden="true"
  >
    <!-- drawn solid and made see-through together, so that where parts overlap nothing shows -->
    <g v-for="hand in ['left', 'right'] as const" :key="hand" class="hand">
      <g class="hand-edge">
        <path :d="palmPath(poses, hand)" />
        <path
          v-for="pose in poses.filter((one) => one.hand === hand)"
          :key="pose.finger"
          :d="fingerPath(pose)"
        />
      </g>
      <g class="hand-skin">
        <path :d="palmPath(poses, hand)" />
        <path
          v-for="pose in poses.filter((one) => one.hand === hand)"
          :key="pose.finger"
          :d="fingerPath(pose)"
        />
      </g>
    </g>
    <g class="fingernails">
      <ellipse
        v-for="pose in poses"
        :key="`${pose.hand} ${pose.finger}`"
        :rx="pose.tipSize * 58"
        :ry="pose.tipSize * 72"
        :style="{
          transform: `translate(${pose.tip.x * UNIT}px, ${pose.tip.y * UNIT}px) rotate(${fingerTurn(pose)}deg) translateY(${pose.tipSize * -22}px)`,
        }"
      />
    </g>
    <path
      v-for="pose in active"
      :key="`${pose.hand} ${pose.finger}`"
      class="active-finger"
      :data-finger="`${pose.hand} ${pose.finger}`"
      :d="fingerPath(pose)"
    />
  </svg>
</template>
