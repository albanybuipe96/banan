<script setup lang="ts">
// The bar at the top of every page: the app's name, the way back, and the icons that open the
// side panel. It stays in place while the page scrolls under it.
import AppIcon from './AppIcon.vue'
import StarMark from './StarMark.vue'
import { useCertificatesStore } from '@/stores/certificates-store'
import { useGameStore } from '@/stores/game-store'
import { useLearningStore } from '@/stores/learning-store'
import { usePanelStore, type PanelId } from '@/stores/panel-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings'

const learning = useLearningStore()
const panel = usePanelStore()
const practice = usePracticeStore()
const game = useGameStore()
const certificates = useCertificatesStore()

function back() {
  practice.leave()
  game.leave()
  certificates.close()
}

/** The first group is what a learner does; the second is about the app. */
const GROUPS: PanelId[][] = [
  ['progress', 'texts', 'games', 'certificates'],
  ['help', 'sound', 'settings'],
]
</script>

<template>
  <header class="app-header">
    <button
      type="button"
      class="app-brand"
      :aria-label="t.panels.titles.about"
      :title="t.panels.titles.about"
      :aria-expanded="panel.open === 'about'"
      @click="panel.show('about')"
    >
      <StarMark :size="34" />
      <span class="app-name">{{ t.common.appName }}</span>
      <span class="app-name-latin" lang="en">{{ t.common.appNameLatin }}</span>
    </button>

    <nav class="app-header-end" :aria-label="t.panels.tools">
      <button
        v-if="practice.part || game.id || certificates.shown"
        type="button"
        class="header-back"
        @click="back"
      >
        <AppIcon name="back" :size="18" />
        {{ t.practice.back }}
      </button>
      <template v-if="learning.learner">
        <div v-for="(group, index) in GROUPS" :key="index" class="header-group">
          <button
            v-for="id in group"
            :key="id"
            type="button"
            class="header-icon"
            :aria-label="t.panels.titles[id]"
            :aria-expanded="panel.open === id"
            @click="panel.show(id)"
          >
            <AppIcon :name="id" />
            <span class="header-hint" aria-hidden="true">{{ t.panels.titles[id] }}</span>
          </button>
        </div>
        <button
          type="button"
          class="header-account"
          :aria-expanded="panel.open === 'account'"
          @click="panel.show('account')"
        >
          <AppIcon name="account" />
          <bdi>{{ learning.learner.name }}</bdi>
        </button>
      </template>
      <button
        v-else
        type="button"
        class="header-icon"
        :aria-label="t.panels.titles.help"
        @click="panel.show('help')"
      >
        <AppIcon name="help" />
        <span class="header-hint" aria-hidden="true">{{ t.panels.titles.help }}</span>
      </button>
    </nav>
  </header>
</template>
