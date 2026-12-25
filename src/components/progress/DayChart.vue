<script setup lang="ts">
// One measure, day by day: a line, its last value above it, and any other day's under the pointer
// (or the arrow keys). The oldest day is where the reading begins.
import { computed, ref } from 'vue'
import { plot, type DayValue } from '@/domain/progress/chart'
import { currentLanguage, t } from '@/strings'

const isRightToLeft = computed(() => currentLanguage() === 'ar')
/** The numbers stand where the reading begins. */
const area = computed(() => {
  const [right, left] = isRightToLeft.value ? [42, 10] : [10, 42]
  return {
    width: 410,
    height: 150,
    right,
    left,
    top: 10,
    bottom: 8,
    isRightToLeft: isRightToLeft.value,
  }
})

const props = defineProps<{
  title: string
  values: readonly DayValue[]
  ticks: readonly number[]
  span: readonly [string, string]
  format: (value: number) => string
  /** A line to reach, with its name. */
  mark?: { value: number; name: string }
  /** Said instead of the chart when there are no values. */
  empty: string
}>()

const drawn = computed(() => plot(props.values, props.ticks, props.span, area.value))
const path = computed(() =>
  drawn.value.points.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x} ${y}`).join(''),
)

/** The day pointed at; the last one otherwise. */
const chosen = ref<number | null>(null)
const shown = computed(() => {
  const { points } = drawn.value
  return points[Math.min(chosen.value ?? Infinity, points.length - 1)]
})

function pointAt(event: PointerEvent) {
  const box = (event.currentTarget as SVGElement).getBoundingClientRect()
  const x = ((event.clientX - box.left) / box.width) * area.value.width
  const distances = drawn.value.points.map((point) => Math.abs(point.x - x))
  chosen.value = distances.indexOf(Math.min(...distances))
}

/** To the left is later in Arabic, and earlier in English. */
function step(leftwards: 1 | -1) {
  const by = isRightToLeft.value ? leftwards : -leftwards
  const last = props.values.length - 1
  chosen.value = Math.min(Math.max((chosen.value ?? last) + by, 0), last)
}
</script>

<template>
  <figure class="day-chart">
    <figcaption>
      <h3>{{ title }}</h3>
      <p v-if="shown" aria-live="polite">
        <b>{{ format(shown.value) }}</b> <small>{{ t.progress.date(shown.day) }}</small>
      </p>
    </figcaption>
    <p v-if="!values.length" class="chart-empty">{{ empty }}</p>
    <template v-else>
      <svg
        :viewBox="`0 0 ${area.width} ${area.height}`"
        tabindex="0"
        role="img"
        :aria-label="title"
        @pointermove="pointAt"
        @pointerleave="chosen = null"
        @blur="chosen = null"
        @keydown.left.prevent="step(1)"
        @keydown.right.prevent="step(-1)"
      >
        <g v-for="tick in ticks" :key="tick">
          <line
            class="chart-grid"
            :x1="area.left"
            :x2="area.width - area.right"
            :y1="drawn.yOf(tick)"
            :y2="drawn.yOf(tick)"
          />
          <text class="chart-tick" :x="isRightToLeft ? area.width - 2 : 2" :y="drawn.yOf(tick) + 4">
            {{ format(tick).split(' ')[0] }}
          </text>
        </g>
        <template v-if="mark">
          <line
            class="chart-mark"
            :x1="area.left"
            :x2="area.width - area.right"
            :y1="drawn.yOf(mark.value)"
            :y2="drawn.yOf(mark.value)"
          />
          <title>{{ mark.name }}</title>
        </template>
        <line
          v-if="chosen !== null && shown"
          class="chart-pointer"
          :x1="shown.x"
          :x2="shown.x"
          :y1="area.top"
          :y2="area.height - area.bottom"
        />
        <path class="chart-line" :d="path" />
        <circle
          v-for="point in drawn.points"
          :key="point.day"
          class="chart-point"
          :class="{ shown: point === shown }"
          :cx="point.x"
          :cy="point.y"
          :r="point === shown ? 5.5 : 4"
        />
      </svg>
      <p class="chart-ends">
        <span>{{ t.progress.date(span[0]) }}</span>
        <span v-if="mark" class="chart-mark-name">{{ mark.name }}</span>
        <span>{{ t.progress.date(span[1]) }}</span>
      </p>
    </template>
  </figure>
</template>
