<script setup lang="ts">
// How the app works, in a few lines.
import { APP_INFO } from '@/app-info'
import { PASSES_NEEDED } from '@/domain/path/mastery'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const progress = useProgressStore()
</script>

<template>
  <section>
    <template
      v-for="topic in t.panels.help(progress.terms.marks.words, PASSES_NEEDED)"
      :key="topic.title"
    >
      <h3>{{ topic.title }}</h3>
      <p>{{ topic.text }}</p>
    </template>
    <p class="panel-footnote">{{ t.panels.about(APP_INFO.version) }}</p>
  </section>
</template>
