<script setup lang="ts">
// The panel that slides in beside the page. A real <dialog>: it takes the keyboard while it is
// open (so nothing is typed into a practice behind it), closes with Esc, and gives the focus back.
import { computed, useTemplateRef, watch, type Component } from 'vue'
import AboutPanel from './AboutPanel.vue'
import AccountPanel from './AccountPanel.vue'
import CertificatesPanel from './CertificatesPanel.vue'
import GamesPanel from './GamesPanel.vue'
import HelpPanel from './HelpPanel.vue'
import ProgressPanel from './ProgressPanel.vue'
import SettingsPanel from './SettingsPanel.vue'
import SoundPanel from './SoundPanel.vue'
import TextsPanel from './TextsPanel.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { useGameStore } from '@/stores/game-store'
import { usePanelStore, type PanelId } from '@/stores/panel-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings'

const PANELS: Record<PanelId, Component> = {
  progress: ProgressPanel,
  texts: TextsPanel,
  games: GamesPanel,
  certificates: CertificatesPanel,
  help: HelpPanel,
  sound: SoundPanel,
  settings: SettingsPanel,
  account: AccountPanel,
  about: AboutPanel,
}

const panel = usePanelStore()
const practice = usePracticeStore()
const game = useGameStore()
const dialog = useTemplateRef('dialog')
const content = computed(() => (panel.open ? PANELS[panel.open] : null))

watch(
  () => panel.open,
  (open) => {
    if (open) {
      // one panel may lead to another, and an open dialog can't be opened
      if (!dialog.value?.open) dialog.value?.showModal()
      dialog.value?.scrollTo(0, 0)
      return
    }
    dialog.value?.close()
    // the focus goes back to the icon; but where one types, Enter would press it again
    const isTyping = practice.part !== null || game.id !== null
    if (isTyping && document.activeElement instanceof HTMLElement) document.activeElement.blur()
  },
  { flush: 'post' },
)
</script>

<template>
  <!-- a click on the dialog itself is one outside its content: on the page behind -->
  <dialog
    ref="dialog"
    class="side-panel"
    :class="{ wide: panel.open === 'progress' }"
    aria-labelledby="side-panel-title"
    @close="panel.close()"
    @click.self="panel.close()"
  >
    <div v-if="panel.open" class="side-panel-inside">
      <header>
        <AppIcon :name="panel.open" :size="26" />
        <h2 id="side-panel-title">{{ t.panels.titles[panel.open] }}</h2>
        <button
          type="button"
          class="icon-button"
          :aria-label="t.panels.close"
          @click="panel.close()"
        >
          <AppIcon name="close" />
        </button>
      </header>
      <component :is="content" :id="panel.open" :key="panel.open" />
    </div>
  </dialog>
</template>
