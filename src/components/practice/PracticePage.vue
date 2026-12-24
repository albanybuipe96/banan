<script setup lang="ts">
// Practice: the text in its frame, how it is going, the keyboard and the finger to use.
import { computed } from 'vue'
import FingerTip from './FingerTip.vue'
import PracticeStats from './PracticeStats.vue'
import PracticeText from './PracticeText.vue'
import StageRibbon from './StageRibbon.vue'
import StarMark from '@/components/common/StarMark.vue'
import KeyboardView from '@/components/keyboard/KeyboardView.vue'
import { useTypingKeys } from '@/composables/use-typing-keys'
import { keysLearnedBy, textKind, topicOf, type LessonPart } from '@/domain/path/lessons'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

const props = defineProps<{ part: LessonPart }>()

const practice = usePracticeStore()
const learning = useLearningStore()
const learned = computed(() => keysLearnedBy(props.part.lesson))

const stage = computed(() => {
  const { lesson, kind } = props.part
  if (topicOf(lesson) !== 'letters') return 'signs'
  return kind === 'words' ? 'words' : 'keys'
})

const heading = computed(() => {
  const { lesson, kind } = props.part
  const about = t.practice.headings[textKind(props.part)]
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
    <section class="framed-page">
      <div class="ornament-line">
        <StarMark :size="24" />
        <h1>{{ heading }}</h1>
        <StarMark :size="24" />
      </div>
      <PracticeText
        v-if="practice.session"
        :session="practice.session"
        :next-line="practice.nextLine"
      />
    </section>
    <PracticeStats />
    <KeyboardView
      :layout="learning.layout"
      :learned="learned"
      :next="practice.nextPress"
      :wrong-code="practice.wrongCode"
    />
    <FingerTip
      v-if="practice.nextCharacter"
      :character="practice.nextCharacter"
      :press="practice.nextPress"
    />
  </main>
</template>
