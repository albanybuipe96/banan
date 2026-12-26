<script setup lang="ts">
// The games to choose from, each with the learner's best and its settings.
import { ref } from 'vue'
import GameSettings from './GameSettings.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { GAMES, type GameId } from '@/domain/games/game'
import { useGameStore } from '@/stores/game-store'
import { usePanelStore } from '@/stores/panel-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings'

const game = useGameStore()
const panel = usePanelStore()
const practice = usePracticeStore()
/** Whose settings are open: at first the game's that is being played. */
const tuned = ref<GameId | null>(game.id)

function play(id: GameId) {
  practice.leave()
  game.start(id)
  panel.close()
}
</script>

<template>
  <section>
    <p v-if="!game.hasWords" class="font-hint">{{ t.games.tooFewWords }}</p>
    <ul class="games">
      <li v-for="id in GAMES" :key="id">
        <button type="button" class="game-choice" :disabled="!game.canPlay(id)" @click="play(id)">
          <AppIcon :name="id" :size="30" />
          <span>
            <b>{{ t.games.names[id] }}</b>
            {{ t.games.about[id] }}
            <small v-if="game.bestOf(id) !== null">
              {{ t.games.best(id) }}: {{ t.games.score[id](game.bestOf(id)!) }}
            </small>
          </span>
        </button>
        <button
          type="button"
          class="icon-button game-tune"
          :aria-label="t.games.tuning.open(t.games.names[id])"
          :aria-expanded="tuned === id"
          @click="tuned = tuned === id ? null : id"
        >
          <AppIcon name="settings" :size="20" />
        </button>
        <GameSettings v-if="tuned === id" :id="id" />
      </li>
    </ul>
    <p class="font-hint">{{ t.games.wordsFrom }}</p>
  </section>
</template>
