<script setup lang="ts">
// How the app works, in a few lines.
import { APP_INFO } from '@/app-info'
import { t } from '@/strings/ar'
</script>

<template>
  <section>
    <template v-for="topic in t.panels.help" :key="topic.title">
      <h3>{{ topic.title }}</h3>
      <p>{{ topic.text }}</p>
    </template>
    <p class="panel-footnote">{{ t.panels.about(APP_INFO.version) }}</p>
  </section>
</template>
