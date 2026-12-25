<script setup lang="ts">
// What the glass is held up to: large eight-pointed stars, the family's own, in green and gold.
// They stay still while the page moves over them; the panels blur what is behind them.
import { computed } from 'vue'

interface Star {
  x: number
  y: number
  /** Half the side of its squares. */
  size: number
  fill: 'leaf' | 'gold' | 'deep'
}

const STARS: Star[] = [
  { x: 1240, y: 210, size: 230, fill: 'leaf' },
  { x: 200, y: 640, size: 270, fill: 'deep' },
  { x: 760, y: 470, size: 120, fill: 'gold' },
  { x: 1190, y: 800, size: 160, fill: 'gold' },
  { x: 330, y: 90, size: 130, fill: 'gold' },
  { x: 700, y: 900, size: 110, fill: 'leaf' },
]

/** The outline of two crossed squares: sixteen points, near and far by turns. */
const points = (size: number) => {
  const far = size * Math.SQRT2
  const near = size / Math.cos(Math.PI / 8)
  return Array.from({ length: 16 }, (_, index) => {
    const reach = index % 2 ? near : far
    const angle = (index * Math.PI) / 8
    return `${(reach * Math.cos(angle)).toFixed(1)},${(reach * Math.sin(angle)).toFixed(1)}`
  }).join(' ')
}

const stars = computed(() =>
  STARS.map((star) => ({
    ...star,
    // each has smaller ones inside, as in a leaded window
    rings: [1, 0.78, 0.46].map((share) => points(star.size * share)),
  })),
)
</script>

<template>
  <svg
    class="app-backdrop"
    viewBox="0 0 1440 960"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="star-leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#a9d0bd" />
        <stop offset="1" stop-color="#5fa288" />
      </linearGradient>
      <linearGradient id="star-deep" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7fb7a0" />
        <stop offset="1" stop-color="#2c7560" />
      </linearGradient>
      <linearGradient id="star-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f1deb0" />
        <stop offset="1" stop-color="#d3b066" />
      </linearGradient>
    </defs>
    <g v-for="star in stars" :key="`${star.x}-${star.y}`">
      <polygon
        v-for="(ring, index) in star.rings"
        :key="index"
        :points="ring"
        :transform="`translate(${star.x} ${star.y})`"
        :fill="`url(#star-${star.fill})`"
        fill-opacity=".34"
        stroke="#fff"
        stroke-opacity=".75"
        stroke-width="2"
      />
    </g>
  </svg>
</template>
