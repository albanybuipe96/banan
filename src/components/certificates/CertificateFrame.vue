<script setup lang="ts">
// The frame of a certificate: a band of the family's eight-pointed stars between two gold lines, and a large
// star, very faint, under the words. In tenths of a millimetre of an A4 sheet on its side.
const [WIDE, TALL] = [2970, 2100]
/** The stars are whole at every corner: the band is 26 of them wide and 18 high. */
const STAR = 107
const [LEFT, TOP] = [94, 87]
const inner = {
  x: LEFT + STAR,
  y: TOP + STAR,
  width: WIDE - 2 * (LEFT + STAR),
  height: TALL - 2 * (TOP + STAR),
}
const outer = { x: LEFT, y: TOP, width: WIDE - 2 * LEFT, height: TALL - 2 * TOP }
const box = ({ x, y, width, height }: typeof outer) => `M${x} ${y}h${width}v${height}h-${width}z`

/** A star of so many points, its hollows at a share of its size. */
function star(size: number, points: number, hollow: number, turned = 0): string {
  const corners = Array.from({ length: points * 2 }, (_, index) => {
    const angle = ((index + turned) * Math.PI) / points
    const from = index % 2 ? size * hollow : size
    return `${(Math.cos(angle) * from).toFixed(1)} ${(Math.sin(angle) * from).toFixed(1)}`
  })
  return `M${corners.join('L')}z`
}
/** Where two squares, one turned on the other, meet. */
const KHATAM = 0.765
const rings = [640, 520, 410, 300, 190].map((size, index) => star(size, 8, KHATAM, index % 2))
const corners = [
  [LEFT, TOP],
  [WIDE - LEFT - STAR, TOP],
  [LEFT, TALL - TOP - STAR],
  [WIDE - LEFT - STAR, TALL - TOP - STAR],
].map(([x, y]) => `translate(${x! + STAR / 2} ${y! + STAR / 2})`)
</script>

<template>
  <svg class="certificate-frame" :viewBox="`0 0 ${WIDE} ${TALL}`" aria-hidden="true">
    <defs>
      <pattern
        id="certificate-stars"
        :width="STAR"
        :height="STAR"
        patternUnits="userSpaceOnUse"
        :patternTransform="`translate(${LEFT} ${TOP})`"
      >
        <g fill="none" stroke="#d9b865" stroke-width="3.4">
          <path
            :d="star(STAR * 0.5, 8, KHATAM)"
            :transform="`translate(${STAR / 2} ${STAR / 2})`"
          />
          <path
            :d="star(STAR * 0.24, 8, KHATAM)"
            :transform="`translate(${STAR / 2} ${STAR / 2})`"
            fill="#d9b865"
            stroke="none"
          />
          <path
            v-for="[x, y] in [
              [0, 0],
              [STAR, 0],
              [0, STAR],
              [STAR, STAR],
            ]"
            :key="`${x} ${y}`"
            :d="star(STAR * 0.19, 4, 0.5)"
            :transform="`translate(${x} ${y})`"
          />
        </g>
      </pattern>
    </defs>
    <g
      :transform="`translate(${WIDE / 2} ${TALL / 2})`"
      fill="none"
      stroke="#b8954a"
      opacity="0.15"
    >
      <path v-for="(ring, index) in rings" :key="index" :d="ring" stroke-width="7" />
    </g>
    <path :d="box(outer) + box(inner)" fill="#123d30" fill-rule="evenodd" />
    <path :d="box(outer) + box(inner)" fill="url(#certificate-stars)" fill-rule="evenodd" />
    <g v-for="corner in corners" :key="corner" :transform="corner">
      <rect :x="-STAR / 2" :y="-STAR / 2" :width="STAR" :height="STAR" fill="#b8954a" />
      <path :d="star(STAR * 0.46, 8, KHATAM)" fill="#123d30" />
      <path :d="star(STAR * 0.26, 8, KHATAM)" fill="#e8cf8f" />
    </g>
    <g fill="none" stroke="#b8954a">
      <rect v-bind="outer" stroke-width="9" />
      <rect v-bind="inner" stroke-width="9" />
      <rect
        :x="inner.x + 26"
        :y="inner.y + 26"
        :width="inner.width - 52"
        :height="inner.height - 52"
        stroke-width="3"
      />
    </g>
  </svg>
</template>
