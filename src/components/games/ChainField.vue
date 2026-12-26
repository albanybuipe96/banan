<script setup lang="ts">
// The chain: the word to type, with its time running out. The links themselves are in the scene.
import TypedWord from './TypedWord.vue'
import { wordOf, wordsAhead, type Chain } from '@/domain/games/chain'
import { t } from '@/strings'

defineProps<{ game: Chain }>()
</script>

<template>
  <div class="chain-field">
    <p class="game-hint">{{ game.hasBegun ? '' : t.games.chainBegins }}</p>
    <p dir="rtl" class="game-word"><TypedWord :word="wordOf(game)" :typed="game.typed" /></p>
    <p dir="rtl" class="game-next" aria-hidden="true">
      <span v-for="(word, index) in wordsAhead(game)" :key="index">{{ word }}</span>
    </p>
    <span class="time-left" :style="{ '--left': game.left / game.time }" />
  </div>
</template>
