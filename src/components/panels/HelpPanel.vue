<script setup lang="ts">
// How the app works, in a few lines.
import { PASSES_NEEDED } from '@/domain/path/mastery'
import { usePanelStore } from '@/stores/panel-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings'

const panel = usePanelStore()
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
    <div class="panel-actions">
      <button type="button" @click="panel.show('about')">{{ t.panels.titles.about }}</button>
    </div>
  </section>
</template>
