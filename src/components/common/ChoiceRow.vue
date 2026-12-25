<script setup lang="ts" generic="T extends string">
// A few choices side by side, one of them chosen.
import { computed } from 'vue'

const props = defineProps<{ label: string; names: Readonly<Record<T, string>> }>()
const ids = computed(() => Object.keys(props.names) as T[])
const chosen = defineModel<T>({ required: true })
</script>

<template>
  <div class="choice-row" role="radiogroup" :aria-label="label">
    <button
      v-for="id in ids"
      :key="id"
      type="button"
      role="radio"
      :aria-checked="chosen === id"
      @click="chosen = id"
    >
      {{ names[id] }}
    </button>
  </div>
</template>
