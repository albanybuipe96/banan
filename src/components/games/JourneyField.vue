<script setup lang="ts">
// The journey: in a city, its name and the map; on the road, the line to type, the way and the water.
import { computed } from 'vue'
import JourneyMap from './JourneyMap.vue'
import TypedWord from './TypedWord.vue'
import StarMark from '@/components/common/StarMark.vue'
import { wayGone, type Journey } from '@/domain/games/journey'
import { useGameStore } from '@/stores/game-store'
import { t } from '@/strings'

const props = defineProps<{ game: Journey }>()
const store = useGameStore()

const isStopped = computed(() => props.game.lives <= 0)
/** What the city's page says: a rest on the way, the end of the water, or of the whole journey. */
const stop = computed(() => {
  const { city, isDone } = props.game
  if (isDone) return { title: t.journey.finished, hint: t.journey.finishedHint, go: t.journey.anew }
  if (isStopped.value)
    return { title: t.journey.stopped, hint: t.journey.stoppedHint(city), go: t.journey.goOn }
  const [title, hint, go] = [t.journey.to(city), t.journey.about(city), t.journey.setOff(city + 1)]
  return { title, hint, go }
})
const go = () => (store.isOver ? store.start('journey') : store.setOff())
</script>

<template>
  <div v-if="game.phase === 'resting' || isStopped" class="journey-stop">
    <div class="journey-card">
      <JourneyMap :city="game.city" />
      <div class="journey-said" aria-live="polite">
        <h2>{{ stop.title }}</h2>
        <p>{{ stop.hint }}</p>
        <div class="page-actions">
          <button type="button" class="primary" @click="go">{{ stop.go }}</button>
          <button v-if="store.isOver" type="button" @click="store.leave()">
            {{ t.practice.back }}
          </button>
        </div>
        <p class="enter-hint">{{ t.result.enterHint }}</p>
      </div>
    </div>
  </div>
  <div v-else class="journey-road">
    <div class="track own" :style="{ '--share': wayGone(game) }">
      <span class="journey-goal">{{ t.journey.to(game.city + 1) }}</span>
      <b><StarMark :size="30" /></b>
    </div>
    <p dir="rtl" class="game-line"><TypedWord :word="game.line" :typed="game.typed" /></p>
    <p class="game-hint">{{ game.hasBegun || game.lines ? '' : t.journey.begins }}</p>
    <div
      class="water"
      :class="{ low: game.left / game.time < 0.3 }"
      role="meter"
      :aria-label="t.journey.water"
      :aria-valuenow="Math.round((game.left / game.time) * 100)"
    >
      <span :style="{ '--left': game.left / game.time }" />
    </div>
  </div>
</template>
