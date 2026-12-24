<script setup lang="ts">
// The green band at the top of every page: the star, the app's name, and what the page adds.
import StarMark from './StarMark.vue'
import { t } from '@/strings/ar'
</script>

<template>
  <header class="app-header">
    <StarMark :size="40" />
    <span class="app-name">{{ t.common.appName }}</span>
    <span class="app-name-latin" lang="en">{{ t.common.appNameLatin }}</span>
    <div class="app-header-end"><slot /></div>
  </header>
</template>
