<script setup lang="ts">
// A game: its name, lives and score, its field on the glass, and the keyboard, without a guide.
import { computed, onMounted, onUnmounted, watch, type Component } from 'vue'
import type { GameId } from '../../../shared/learning'
import ChainField from './ChainField.vue'
import GameOver from './GameOver.vue'
import MemoryField from './MemoryField.vue'
import RaceField from './RaceField.vue'
import RainField from './RainField.vue'
import SceneView from './SceneView.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import StarMark from '@/components/common/StarMark.vue'
import KeyboardView from '@/components/keyboard/KeyboardView.vue'
import { useGameLoop } from '@/composables/use-game-loop'
import { useKeySounds } from '@/composables/use-key-sounds'
import { useTypingKeys } from '@/composables/use-typing-keys'
import { LIVES } from '@/domain/games/game'
import { useGameStore } from '@/stores/game-store'
import { useLearningStore } from '@/stores/learning-store'
import { usePanelStore } from '@/stores/panel-store'
import { t } from '@/strings/ar'

const FIELDS: Record<GameId, Component> = {
  rain: RainField,
  chain: ChainField,
  memory: MemoryField,
  race: RaceField,
}

const props = defineProps<{ id: GameId }>()
const store = useGameStore()
const learning = useLearningStore()
const panel = usePanelStore()
const look = computed(() => ({ ...learning.keyboardLook, hands: false }))

const pauseWhenHidden = () => document.hidden && store.pause()
watch(
  () => panel.open,
  (open) => open && store.pause(),
)
onMounted(() => document.addEventListener('visibilitychange', pauseWhenHidden))
onUnmounted(() => document.removeEventListener('visibilitychange', pauseWhenHidden))

useGameLoop()
useKeySounds(() => store.isPaused)
useTypingKeys((press) => {
  const isEnter = press.code === 'Enter' || press.code === 'NumpadEnter'
  if (press.code === 'Escape') store.leave()
  else if (isEnter && store.isOver) store.start(props.id)
  else if (isEnter && store.isPaused) store.resume()
  else return store.press(press)
  return true
})
</script>

<template>
  <main v-if="store.game" class="game-page">
    <SceneView :id="id" :key="id" />
    <header class="game-bar" @mousedown.prevent>
      <h1>{{ t.games.names[id] }}</h1>
      <span class="lives" role="img" :aria-label="t.games.lives(store.game.lives)">
        <StarMark
          v-for="life in LIVES"
          :key="life"
          :size="24"
          :class="{ lost: life > store.game.lives }"
        />
      </span>
      <b class="game-bar-score">{{ t.games.score[id](store.game.score) }}</b>
      <small v-if="store.bestBefore !== null">
        {{ t.games.best }}: {{ t.games.score[id](store.bestBefore) }}
      </small>
      <button
        v-if="!store.isOver"
        type="button"
        :aria-label="store.isPaused ? t.practice.resume : t.practice.pause"
        @click="store.isPaused ? store.resume() : store.pause()"
      >
        <AppIcon :name="store.isPaused ? 'play' : 'pause'" :size="18" />
      </button>
    </header>
    <div class="game-field" :class="{ paused: store.isPaused }">
      <GameOver v-if="store.isOver" :id="id" :score="store.game.score" />
      <component :is="FIELDS[id]" v-else :game="store.game" />
      <p v-if="store.isPaused && !panel.open" class="game-paused">{{ t.practice.paused }}</p>
    </div>
    <KeyboardView
      :layout="learning.layout"
      :learned="store.learned"
      :next="null"
      :wrong-code="store.wrongCode"
      :look="look"
    />
  </main>
</template>
