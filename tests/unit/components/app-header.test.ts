import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppHeader from '@/components/common/AppHeader.vue'

describe('the header', () => {
  it('shows the name, and what the page puts in it', () => {
    const header = mount(AppHeader, { slots: { default: '<button>x</button>' } })
    expect(header.text()).toContain('بَنان')
    expect(header.find('.app-header-end button').exists()).toBe(true)
  })
})
