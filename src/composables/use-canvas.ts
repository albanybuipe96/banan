/** A canvas as large as the window, and painted again when the window changes. */
import { onMounted, onUnmounted, useTemplateRef } from 'vue'
import type { Brush, Size } from '@/scenery/paint'

/** Sharper than this is not seen in a background, and costs a slow computer its smoothness. */
const SHARPEST = 1.5

/** @param fit paints for the new size. @returns shows something on it. */
export function useCanvas(
  name: string,
  fit: (size: Size, sharpness: number) => void,
): (show: (brush: Brush, size: Size) => void) => void {
  const canvas = useTemplateRef<HTMLCanvasElement>(name)
  let brush: Brush | null = null
  let size: Size = { width: 0, height: 0 }

  function refit() {
    const element = canvas.value
    brush = element?.getContext('2d') ?? null
    if (!element || !brush) return
    size = { width: innerWidth, height: innerHeight }
    const sharpness = Math.min(devicePixelRatio, SHARPEST)
    element.width = size.width * sharpness
    element.height = size.height * sharpness
    brush.setTransform(sharpness, 0, 0, sharpness, 0, 0)
    fit(size, sharpness)
  }
  onMounted(() => {
    refit()
    addEventListener('resize', refit)
  })
  onUnmounted(() => removeEventListener('resize', refit))
  return (show) => brush && show(brush, size)
}
