import { afterEach, beforeEach, expect, vi } from 'vitest'

/** A brush that paints nothing and remembers the strokes made with it. */
export function fakeBrush() {
  const made: { name: string; args: unknown[] }[] = []
  const brush = new Proxy({} as Record<string, unknown>, {
    get: (kept, name: string) =>
      kept[name] ??
      ((...args: unknown[]) => {
        for (const one of args) {
          if (typeof one === 'number') expect(Number.isFinite(one), name).toBe(true)
        }
        made.push({ name, args })
        return { a: 1, addColorStop: (place: number) => expect(place).toBeLessThanOrEqual(1) }
      }),
    set: (kept, name: string, value) => {
      kept[name] = value
      if (name === 'fillStyle') made.push({ name, args: [value] })
      return true
    },
  })
  return { brush: brush as unknown as CanvasRenderingContext2D, made }
}

/** The canvases of the tests' browser can't be painted on. */
export function withFakeCanvas() {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => fakeBrush().brush as never,
    )
    vi.stubGlobal(
      'Path2D',
      class {
        lineTo() {}
        closePath() {}
      },
    )
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })
}
