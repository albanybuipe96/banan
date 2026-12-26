/** Gives the whole page the theme, the size of text and the language that the learner chose. */
import { watchEffect } from 'vue'
import { glassOf } from '@/domain/card-glass'
import { TEXT_SCALE } from '@/domain/text-size'
import { setLanguage } from '@/strings'
import { useLearningStore } from '@/stores/learning-store'

export function useLook(): void {
  const learning = useLearningStore()
  watchEffect(() => {
    const root = document.documentElement
    const { dataset, style } = root
    const { theme, textSize, language, clearness } = learning.choices
    setLanguage(language)
    root.lang = language
    root.dir = language === 'ar' ? 'rtl' : 'ltr'
    dataset.theme = theme
    style.setProperty('--text-size', String(TEXT_SCALE[textSize]))
    const { solid, keep, frost } = glassOf(clearness)
    style.setProperty('--solid', `${solid}%`)
    style.setProperty('--keep', `${keep}%`)
    style.setProperty('--frost', String(frost))
  })
}
