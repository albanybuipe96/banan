<script setup lang="ts">
// A pane of thick, clear glass: it bends what is behind it at its edges (docs/INTERFACE.md).
import { ref, useId } from 'vue'
import { useLens } from './use-lens'

const pane = ref<HTMLElement | null>(null)
const lens = useLens(pane)
const id = `lens-${useId()}`

/** Glass bends blue light a little more than red: the thin colours at the rim of a real pane. */
const COLOURS = [
  { name: 'red', bend: 0.94, keep: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { name: 'green', bend: 1, keep: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
  { name: 'blue', bend: 1.06, keep: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' },
]
</script>

<template>
  <section ref="pane" class="glass-pane" :class="{ 'glass-lens': lens }">
    <svg v-if="lens" class="lens-filter" aria-hidden="true">
      <filter
        :id="id"
        filterUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
        x="0"
        y="0"
        :width="lens.width"
        :height="lens.height"
      >
        <feImage
          :href="lens.map"
          x="0"
          y="0"
          :width="lens.width"
          :height="lens.height"
          preserveAspectRatio="none"
          result="map"
        />
        <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" result="behind" />
        <template v-for="{ name, bend, keep } in COLOURS" :key="name">
          <feDisplacementMap
            in="behind"
            in2="map"
            :scale="lens.scale * bend"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feColorMatrix type="matrix" :values="keep" :result="name" />
        </template>
        <feBlend in="red" in2="green" mode="screen" result="red-green" />
        <feBlend in="red-green" in2="blue" mode="screen" />
      </filter>
    </svg>
    <div class="glass-body" :style="lens ? { backdropFilter: `url(#${id}) saturate(1.25)` } : {}" />
    <slot />
  </section>
</template>
