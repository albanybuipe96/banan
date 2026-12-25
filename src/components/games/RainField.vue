<script setup lang="ts">
// Rain: the words fall over the keyboard, each in its lane.
import TypedWord from './TypedWord.vue'
import { LANES, type Rain } from '@/domain/games/rain'

defineProps<{ game: Rain }>()
</script>

<template>
  <div class="rain-field">
    <p
      v-for="drop in game.drops"
      :key="drop.id"
      class="drop"
      :class="{ target: drop.id === game.target, low: drop.height > 0.72 }"
      :style="{
        '--height': drop.height,
        right: `${(drop.lane / LANES) * 100}%`,
        width: `${100 / LANES}%`,
      }"
    >
      <TypedWord :word="drop.word" :typed="drop.typed" />
    </p>
    <span class="ground" />
  </div>
</template>
