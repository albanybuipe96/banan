/** The lens of a pane, drawn anew whenever the pane's size changes. */
import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { lensMap, MOST_BENT } from './lens-map'

export interface Lens {
  width: number
  height: number
  /** The map, as a picture's address. */
  map: string
  /** What the map's whole range stands for, in pixels. */
  scale: number
}

const RADIUS = 34
const BEVEL = 30
/** The map is smooth, so a quarter of the pixels are enough. */
const DETAIL = 0.5

/**
 * Only Chromium (the desktop app, Chrome, Edge) can bend what is behind an element; the others say
 * they can and then show nothing. There the glass is frosted.
 */
const canBend = () => /Chrome\//.test(navigator.userAgent)

function drawLens(width: number, height: number): Lens | null {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * DETAIL)
  canvas.height = Math.round(height * DETAIL)
  const context = canvas.getContext('2d')
  if (!context || !canvas.width || !canvas.height) return null
  const pane = {
    width: canvas.width,
    height: canvas.height,
    radius: RADIUS * DETAIL,
    bevel: BEVEL * DETAIL,
  }
  context.putImageData(new ImageData(lensMap(pane), canvas.width, canvas.height), 0, 0)
  return { width, height, map: canvas.toDataURL(), scale: 2 * MOST_BENT * BEVEL }
}

export function useLens(pane: Ref<HTMLElement | null>): Ref<Lens | null> {
  const lens = ref<Lens | null>(null)
  let watcher: ResizeObserver | null = null
  onMounted(() => {
    if (!canBend() || !pane.value) return
    watcher = new ResizeObserver(() => {
      const { offsetWidth, offsetHeight } = pane.value!
      if (lens.value?.width === offsetWidth && lens.value.height === offsetHeight) return
      lens.value = drawLens(offsetWidth, offsetHeight)
    })
    watcher.observe(pane.value)
  })
  onBeforeUnmount(() => watcher?.disconnect())
  return lens
}
