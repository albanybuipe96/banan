import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { useTypingKeys } from '@/composables/use-typing-keys'

const listenWith = (used: boolean) => {
  const onPress = vi.fn(() => used)
  const page = mount(defineComponent({ setup: () => useTypingKeys(onPress), template: '<i />' }))
  return { onPress, page }
}
const press = (init: KeyboardEventInit) => {
  const event = new KeyboardEvent('keydown', { cancelable: true, ...init })
  window.dispatchEvent(event)
  return event
}

describe('listening to the keyboard', () => {
  it('passes on the physical key, and keeps the browser from acting on a used one', () => {
    const { onPress, page } = listenWith(true)
    expect(press({ code: 'KeyD', shiftKey: true }).defaultPrevented).toBe(true)
    expect(onPress).toHaveBeenCalledWith(
      { code: 'KeyD', shift: true, option: false },
      expect.any(Number),
    )
    page.unmount()
    press({ code: 'KeyD' })
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('leaves shortcuts and unused keys to the computer', () => {
    const { onPress, page } = listenWith(false)
    expect(press({ code: 'KeyQ', metaKey: true }).defaultPrevented).toBe(false)
    expect(onPress).not.toHaveBeenCalled()
    expect(press({ code: 'F5' }).defaultPrevented).toBe(false)
    page.unmount()
  })

  it('does not take a key held down for typing', () => {
    const { onPress, page } = listenWith(true)
    expect(press({ code: 'Space', repeat: true }).defaultPrevented).toBe(true)
    expect(onPress).not.toHaveBeenCalled()
    page.unmount()
  })
})
