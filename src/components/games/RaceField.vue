<script setup lang="ts">
// The race: two tracks, the learner's and the pace to beat, over the line that is typed.
import { computed } from 'vue'
import TypedWord from './TypedWord.vue'
import StarMark from '@/components/common/StarMark.vue'
import { otherSpeed, type Race } from '@/domain/games/race'
import { t } from '@/strings'

const props = defineProps<{ game: Race }>()
const share = (characters: number) => ({ '--share': characters / props.game.line.length })
const said = computed(() => t.games.race[props.game.phase])
</script>

<template>
  <div class="race-field" :class="game.phase">
    <div class="track own" :style="share(game.typed)">
      <span>{{ t.games.you }}</span>
      <b><StarMark :size="30" /></b>
    </div>
    <div class="track" :style="share(game.other)">
      <span>{{ t.practice.wordsPerMinute(otherSpeed(game)) }}</span>
      <b />
    </div>
    <p dir="rtl" class="game-line"><TypedWord :word="game.line" :typed="game.typed" /></p>
    <p class="game-hint" aria-live="polite">{{ said }}</p>
  </div>
</template>
