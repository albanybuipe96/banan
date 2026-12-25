<script setup lang="ts">
// The map of the journey: the cities reached, in gold, and the way to the next.
import { computed } from 'vue'
import { ISLAND_PATH, MAP_SIZE, onMap, RIVER_PATH, SEA_PATH } from '@/content/journey-map'
import { CITIES, LAST_CITY } from '@/domain/games/cities'
import { t } from '@/strings'

const props = defineProps<{ city: number }>()

const places = CITIES.map(({ east, north, name }) => ({ ...onMap(east, north), name }))
const wayTo = (last: number) =>
  places
    .slice(0, last + 1)
    .map(({ x, y }) => `${x},${y}`)
    .join(' ')
/** All the names at once are for the end; on the way, this city's and the next one's. */
const isNamed = (index: number) =>
  props.city === LAST_CITY || index === props.city || index === props.city + 1
const said = computed(() =>
  CITIES.slice(0, props.city + 1)
    .map((_, index) => t.journey.to(index))
    .join(' ← '),
)
</script>

<template>
  <svg
    class="journey-map"
    :viewBox="`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`"
    role="img"
    :aria-label="`${t.journey.map}: ${said}`"
  >
    <path class="map-sea" :d="SEA_PATH" />
    <path class="map-island" :d="ISLAND_PATH" />
    <path class="map-river" :d="RIVER_PATH" />
    <polyline class="map-way" :points="wayTo(places.length - 1)" />
    <polyline class="map-gone" :points="wayTo(city)" />
    <g v-for="(place, index) in places" :key="index" :class="{ reached: index <= city }">
      <circle v-if="index === city" class="map-here" :cx="place.x" :cy="place.y" r="11" />
      <circle class="map-city" :cx="place.x" :cy="place.y" :r="index <= city ? 5 : 3.6" />
      <text v-if="isNamed(index)" :x="place.x + place.name[0]" :y="place.y + place.name[1]">
        {{ t.journey.to(index) }}
      </text>
    </g>
  </svg>
</template>
