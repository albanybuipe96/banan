<script setup lang="ts">
// The end of a game: the score, against the best before it.
import { computed } from 'vue'
import type { GameId } from '../../../shared/learning'
import StarMark from '@/components/common/StarMark.vue'
import { useGameStore } from '@/stores/game-store'
import { t } from '@/strings'

defineProps<{ id: GameId; score: number }>()
const game = useGameStore()
const isBest = computed(() => game.game!.score > (game.bestBefore ?? 0))
</script>

<template>
  <div class="game-over">
    <StarMark v-if="isBest" :size="64" />
    <h2>{{ isBest ? t.games.newBest : t.games.over }}</h2>
    <p class="game-score">{{ t.games.score[id](score) }}</p>
    <p v-if="!isBest && game.bestBefore !== null">
      {{ t.games.best(id) }}: {{ t.games.score[id](game.bestBefore) }}
    </p>
    <div class="page-actions">
      <button v-if="game.partAfter" type="button" class="primary" @click="game.goOn()">
        {{ t.result.nextLesson }}
      </button>
      <button type="button" :class="{ primary: !game.partAfter }" @click="game.again()">
        {{ t.games.again }}
      </button>
      <button type="button" @click="game.leave()">{{ t.practice.back }}</button>
    </div>
    <p class="enter-hint">{{ t.result.enterHint }}</p>
  </div>
</template>
