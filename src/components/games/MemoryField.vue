<script setup lang="ts">
// From memory: the line for a moment, then only what is typed of it.
import { computed } from 'vue'
import type { Memory } from '@/domain/games/memory'
import { t } from '@/strings'

const props = defineProps<{ game: Memory }>()
const isSeen = computed(() => props.game.phase !== 'typed')
</script>

<template>
  <div class="memory-field" :class="game.phase">
    <p class="game-hint">{{ t.games.memory[game.phase] }}</p>
    <p dir="rtl" class="game-line">
      <template v-if="isSeen">{{ game.line }}</template>
      <template v-else>
        <span class="run-typed">{{ game.line.slice(0, game.typed) }}</span><i class="caret" />
      </template>
    </p>
    <span class="time-left" :style="{ '--left': isSeen ? game.left / game.time : 0 }" />
  </div>
</template>
