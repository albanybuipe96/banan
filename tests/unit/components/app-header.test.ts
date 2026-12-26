import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import AppHeader from '@/components/common/AppHeader.vue'
import { useLearningStore } from '@/stores/learning-store'
import { usePanelStore } from '@/stores/panel-store'
import { t } from '@/strings'
import { fakeStorage } from '../../helpers/learning'

beforeEach(async () => {
  setActivePinia(createPinia())
  await useLearningStore().start(fakeStorage().storage)
})

const names = (header: ReturnType<typeof mount>) =>
  header.findAll('.header-icon').map((button) => button.attributes('aria-label'))

describe('the bar', () => {
  it('has only the help before there is a learner', () => {
    const header = mount(AppHeader)
    expect(header.text()).toContain('بَنان')
    expect(names(header)).toEqual([t.panels.titles.help])
  })

  it('names every icon, and opens its panel', async () => {
    await useLearningStore().addLearner('مريم', 'mac')
    const header = mount(AppHeader)
    const { account, about, ...icons } = t.panels.titles
    expect(names(header)).toEqual(Object.values(icons))
    expect(header.find('.header-account').text()).toBe('مريم')
    await header.find('.header-account').trigger('click')
    expect(usePanelStore().open).toBe('account')
    expect(account).toBeTruthy()
    expect(header.find('.header-account').attributes('aria-expanded')).toBe('true')
    // the app's own name leads to what it is
    expect(header.find('.app-brand').attributes('aria-label')).toBe(about)
    await header.find('.app-brand').trigger('click')
    expect(usePanelStore().open).toBe('about')
  })
})
