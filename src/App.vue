<script setup lang="ts">
// The window. The pages come with the practice screen (docs/PLAN.md, section 7, piece 3).
import AppHeader from '@/components/common/AppHeader.vue'
import { t } from '@/strings/ar'
</script>

<template>
  <AppHeader />
  <main style="margin: auto; text-align: center">
    <h1>{{ t.common.tagline }}</h1>
  </main>
</template>
