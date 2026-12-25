<script setup lang="ts">
// Practice: the text on its glass and how it is going, and at the bottom, as on a desk, the finger to
// use and the keyboard.
import { computed, onMounted, onUnmounted, watch } from 'vue'
import FingerTip from './FingerTip.vue'
import PracticeStats from './PracticeStats.vue'
import PracticeTimer from './PracticeTimer.vue'
import PracticeText from './PracticeText.vue'
import StageRibbon from './StageRibbon.vue'
import GlassPane from '@/components/glass/GlassPane.vue'
import KeyboardView from '@/components/keyboard/KeyboardView.vue'
import { useKeySounds } from '@/composables/use-key-sounds'
import { useTypingKeys } from '@/composables/use-typing-keys'
import {
  EVERY_KEY,
  isText,
  keysLearnedBy,
  textKind,
  topicOf,
  type LessonPart,
} from '@/domain/path/lessons'
import { useLearningStore } from '@/stores/learning-store'
import { usePanelStore } from '@/stores/panel-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings/ar'

const props = defineProps<{ part: LessonPart }>()

const practice = usePracticeStore()
const learning = useLearningStore()
const panel = usePanelStore()
const learned = computed(() =>
  props.part.kind === 'own' ? EVERY_KEY : keysLearnedBy(props.part.lesson),
)

const stage = computed(() => {
  const { lesson, kind } = props.part
  // the learner's own texts are beside the path
  if (kind === 'own') return null
  if (isText(kind)) return kind
  if (topicOf(lesson) !== 'letters') return 'signs'
  return kind === 'words' ? 'words' : 'keys'
})

const heading = computed(() => {
  const { lesson, kind } = props.part
  if (kind === 'own') return t.panels.titles.texts
  if (isText(kind)) return `${t.path.lesson(lesson)}: ${t.path.texts[lesson]}`
  const about = t.practice.headings[textKind(props.part) as keyof typeof t.practice.headings]
  return kind === 'review' ? about : `${t.path.lesson(lesson)}: ${about}`
})

// the clock doesn't run behind an open panel, or while the window is out of sight
const pause = () => practice.pause(performance.now())
const pauseWhenHidden = () => document.hidden && pause()
watch(
  () => panel.open,
  (open) => open && pause(),
)
onMounted(() => document.addEventListener('visibilitychange', pauseWhenHidden))
onUnmounted(() => document.removeEventListener('visibilitychange', pauseWhenHidden))

useKeySounds(() => practice.isPaused)
useTypingKeys((press, now) => {
  if (practice.isPaused && (press.code === 'Enter' || press.code === 'NumpadEnter')) {
    practice.resume(now)
    return true
  }
  if (press.code === 'Escape') {
    practice.leave()
    return true
  }
  return practice.press(press, now)
})
</script>

<template>
  <main class="practice-page">
    <StageRibbon v-if="stage" :current="stage" />
    <div v-else class="stage-none" />
    <div class="practice-space">
      <GlassPane :class="{ paused: practice.isPaused && !panel.open }">
        <h1>{{ heading }}</h1>
        <PracticeText
          v-if="practice.session"
          :session="practice.session"
          :next-line="practice.nextLine"
          :source="practice.source"
        />
      </GlassPane>
      <div class="practice-bar">
        <PracticeTimer />
        <PracticeStats />
      </div>
    </div>
    <FingerTip
      :character="practice.nextCharacter"
      :is-wrong="practice.isWrong"
      :is-paused="practice.isPaused"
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
