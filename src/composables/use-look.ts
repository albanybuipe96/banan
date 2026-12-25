/** Gives the whole page the theme and the size of text that the learner chose. */
import { watchEffect } from 'vue'
import { TEXT_SCALE } from '@/domain/text-size'
import { useLearningStore } from '@/stores/learning-store'

export function useLook(): void {
  const learning = useLearningStore()
  watchEffect(() => {
    const { dataset, style } = document.documentElement
    const { theme, textSize } = learning.choices
    dataset.theme = theme
    style.setProperty('--text-size', String(TEXT_SCALE[textSize]))
  })
}
