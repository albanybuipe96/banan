<script setup lang="ts">
// A volume from 0 to 100. It is heard while the slider moves, and saved when it is let go.
import AppIcon from '@/components/common/AppIcon.vue'

defineProps<{ label: string }>()
const volume = defineModel<number>({ required: true })
defineEmits<{ chosen: [] }>()
</script>

<template>
  <label class="volume">
    <AppIcon name="sound" :size="20" />
    <input
      v-model.number="volume"
      type="range"
      min="0"
      max="100"
      step="5"
      :aria-label="label"
      @change="$emit('chosen')"
    />
  </label>
</template>
