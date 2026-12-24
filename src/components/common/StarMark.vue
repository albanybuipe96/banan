<script setup lang="ts">
// The family's eight-pointed star, as on the website and Curriculum Designer.
defineProps<{ size: number }>()
</script>

<template>
  <svg class="star-mark" viewBox="0 0 32 32" :width="size" :height="size" aria-hidden="true">
    <g fill="none" stroke="#b8954a" stroke-width="1.6">
      <rect x="8" y="8" width="16" height="16" />
      <rect x="8" y="8" width="16" height="16" transform="rotate(45 16 16)" />
      <circle cx="16" cy="16" r="3" fill="#b8954a" />
    </g>
  </svg>
</template>
