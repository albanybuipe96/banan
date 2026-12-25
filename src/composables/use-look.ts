/** Gives the whole page the theme, the size of text and the language that the learner chose. */
import { watchEffect } from 'vue'
import { TEXT_SCALE } from '@/domain/text-size'
import { setLanguage } from '@/strings'
import { useLearningStore } from '@/stores/learning-store'

export function useLook(): void {
  const learning = useLearningStore()
  watchEffect(() => {
    const root = document.documentElement
    const { dataset, style } = root
    const { theme, textSize, language } = learning.choices
    setLanguage(language)
    root.lang = language
    root.dir = language === 'ar' ? 'rtl' : 'ltr'
    dataset.theme = theme
    style.setProperty('--text-size', String(TEXT_SCALE[textSize]))
  })
}
