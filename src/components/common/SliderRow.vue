<script setup lang="ts">
// A slider with its two ends named. The page follows it as it moves; `chosen` is when it is let go.
withDefaults(
  defineProps<{
    label: string
    ends: readonly [least: string, most: string]
    /** What it stands at, where that is worth saying. */
    value?: string
    min?: number
    max?: number
    step?: number
  }>(),
  { value: '', min: 0, max: 100, step: 5 },
)
const model = defineModel<number>({ required: true })
defineEmits<{ chosen: [] }>()
</script>

<template>
  <label class="slider">
    {{ label }}<b v-if="value"> {{ value }}</b>
    <span class="slider-line">
      <small aria-hidden="true">{{ ends[0] }}</small>
      <input
        v-model.number="model"
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :aria-label="label"
        @change="$emit('chosen')"
      />
      <small aria-hidden="true">{{ ends[1] }}</small>
    </span>
  </label>
</template>
