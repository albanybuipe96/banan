<script setup lang="ts">
// The games to choose from, each with the learner's best.
import AppIcon from '@/components/common/AppIcon.vue'
import { GAMES, type GameId } from '@/domain/games/game'
import { useGameStore } from '@/stores/game-store'
import { usePanelStore } from '@/stores/panel-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings'

const game = useGameStore()
const panel = usePanelStore()
const practice = usePracticeStore()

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
        <button type="button" :disabled="!game.canPlay(id)" @click="play(id)">
          <AppIcon :name="id" :size="30" />
          <span>
            <b>{{ t.games.names[id] }}</b>
            {{ t.games.about[id] }}
            <small v-if="game.bestOf(id) !== null">
              {{ t.games.best(id) }}: {{ t.games.score[id](game.bestOf(id)!) }}
            </small>
          </span>
        </button>
      </li>
    </ul>
    <p class="font-hint">{{ t.games.wordsFrom }}</p>
  </section>
</template>
