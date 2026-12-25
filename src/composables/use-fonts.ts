/** Shows the whole page, the side panel too, in the fonts the learner chose. */
import { watchEffect } from 'vue'
import { fontVariables } from '@/domain/fonts'
import { useLearningStore } from '@/stores/learning-store'

export function useFonts(): void {
  const learning = useLearningStore()
  watchEffect(() => {
    const { style } = document.documentElement
    // null takes a variable away
    for (const [name, value] of Object.entries(fontVariables(learning.fonts))) {
      style.setProperty(name, value)
    }
  })
}
