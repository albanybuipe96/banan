<script setup lang="ts">
// A line icon, in the colour of the text around it. It says nothing by itself: the button does.
import { ICONS, type IconName } from '@/assets/icons/icons'

withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 22 })
</script>

<template>
  <svg
    class="app-icon"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <component :is="tag" v-for="([tag, shape], index) in ICONS[name]" :key="index" v-bind="shape" />
  </svg>
</template>
