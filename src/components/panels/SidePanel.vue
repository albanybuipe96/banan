<script setup lang="ts">
// The panel that slides in beside the page. A real <dialog>: it takes the keyboard while it is
// open (so nothing is typed into a practice behind it), closes with Esc, and gives the focus back.
import { computed, useTemplateRef, watch, type Component } from 'vue'
import AccountPanel from './AccountPanel.vue'
import ComingPanel from './ComingPanel.vue'
import HelpPanel from './HelpPanel.vue'
import ProgressPanel from './ProgressPanel.vue'
import SettingsPanel from './SettingsPanel.vue'
import SoundPanel from './SoundPanel.vue'
import TextsPanel from './TextsPanel.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { usePanelStore, type PanelId } from '@/stores/panel-store'
import { t } from '@/strings/ar'

const PANELS: Record<PanelId, Component> = {
  progress: ProgressPanel,
  texts: TextsPanel,
  games: ComingPanel,
  certificates: ComingPanel,
  help: HelpPanel,
  sound: SoundPanel,
  settings: SettingsPanel,
  account: AccountPanel,
}

const panel = usePanelStore()
const dialog = useTemplateRef('dialog')
const content = computed(() => (panel.open ? PANELS[panel.open] : null))

watch(
  () => panel.open,
  (open) => (open ? dialog.value?.showModal() : dialog.value?.close()),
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
