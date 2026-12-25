<script setup lang="ts">
// The logo of Isnād Institute.
import {
  LOGO_BOX,
  LOGO_GOLD,
  LOGO_GOLD_SHAPE,
  LOGO_GREEN,
  LOGO_GREEN_SHAPE,
} from '@/assets/logo/isnad-logo'
</script>

<template>
  <svg class="institute-logo" :viewBox="LOGO_BOX" aria-hidden="true">
    <path :d="LOGO_GREEN_SHAPE" :fill="LOGO_GREEN" fill-rule="evenodd" />
    <path :d="LOGO_GOLD_SHAPE" :fill="LOGO_GOLD" fill-rule="evenodd" />
  </svg>
</template>
