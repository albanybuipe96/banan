<script setup lang="ts">
// Practice: the text on its glass and how it is going, and at the bottom, as on a desk, the finger to
// use and the keyboard.
import { computed } from 'vue'
import FingerTip from './FingerTip.vue'
import PracticeStats from './PracticeStats.vue'
import PracticeText from './PracticeText.vue'
import StageRibbon from './StageRibbon.vue'
import GlassPane from '@/components/glass/GlassPane.vue'
import KeyboardView from '@/components/keyboard/KeyboardView.vue'
import { useTypingKeys } from '@/composables/use-typing-keys'
import { isText, keysLearnedBy, textKind, topicOf, type LessonPart } from '@/domain/path/lessons'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

const props = defineProps<{ part: LessonPart }>()

const practice = usePracticeStore()
const learning = useLearningStore()
const learned = computed(() => keysLearnedBy(props.part.lesson))

const stage = computed(() => {
  const { lesson, kind } = props.part
  if (isText(kind)) return kind
  if (topicOf(lesson) !== 'letters') return 'signs'
  return kind === 'words' ? 'words' : 'keys'
})

const heading = computed(() => {
  const { lesson, kind } = props.part
  if (isText(kind)) return `${t.path.lesson(lesson)}: ${t.path.texts[lesson]}`
  const about = t.practice.headings[textKind(props.part) as keyof typeof t.practice.headings]
  return kind === 'review' ? about : `${t.path.lesson(lesson)}: ${about}`
})

useTypingKeys((press, now) => {
  if (press.code === 'Escape') {
    practice.leave()
    return true
  }
  return practice.press(press, now)
})
</script>

<template>
  <main class="practice-page">
    <StageRibbon :current="stage" />
    <div class="practice-space">
      <GlassPane>
        <h1>{{ heading }}</h1>
        <PracticeText
          v-if="practice.session"
          :session="practice.session"
          :next-line="practice.nextLine"
          :source="practice.source"
        />
      </GlassPane>
      <PracticeStats />
    </div>
    <FingerTip
      :character="practice.nextCharacter"
      :is-wrong="practice.isWrong"
      :press="practice.nextPress"
    />
    <KeyboardView
      :layout="learning.layout"
      :learned="learned"
      :next="practice.nextPress"
      :wrong-code="practice.wrongCode"
      :look="learning.keyboardLook"
    />
  </main>
</template>
