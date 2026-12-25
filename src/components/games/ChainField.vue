<script setup lang="ts">
// The chain: its links from right to left, and under it the word to type with its time running out.
import { computed } from 'vue'
import TypedWord from './TypedWord.vue'
import { wordAfter, wordOf, type Chain } from '@/domain/games/chain'
import { t } from '@/strings/ar'

const props = defineProps<{ game: Chain }>()

/** As many as there is room for: a longer chain goes on beyond the edge. */
const SHOWN = 14
const links = computed(() =>
  Array.from(
    { length: Math.min(props.game.links, SHOWN) },
    (_, index) => props.game.links - index,
  ).reverse(),
)
</script>

<template>
  <div class="chain-field">
    <div class="chain" role="img" :aria-label="t.games.links(game.links)">
      <TransitionGroup name="link">
        <!-- every tenth is of gold -->
        <i v-for="link in links" :key="link" :class="{ gold: link % 10 === 0 }" />
      </TransitionGroup>
      <span v-if="!links.length" class="chain-empty">{{ t.games.chainBegins }}</span>
    </div>
    <p class="game-word"><TypedWord :word="wordOf(game)" :typed="game.typed" /></p>
    <p class="game-next" aria-hidden="true">{{ wordAfter(game) }}</p>
    <span class="time-left" :style="{ '--left': game.left / game.time }" />
  </div>
</template>
