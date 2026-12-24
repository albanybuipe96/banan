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
import { keysLearnedBy, type LessonPart } from '@/domain/path/lessons'
import { usePracticeStore } from '@/stores/practice-store'
import { useSettingsStore } from '@/stores/settings-store'
import { t } from '@/strings/ar'

const props = defineProps<{ part: LessonPart }>()

const practice = usePracticeStore()
const settings = useSettingsStore()
const learned = computed(() => keysLearnedBy(props.part.lesson))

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
    <StageRibbon :current="part.kind" />
    <section class="framed-page">
      <div class="ornament-line">
        <StarMark :size="24" />
        <h1>{{ t.lessons.lesson(part.lesson) }} · {{ t.practice.headings[part.kind] }}</h1>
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
      :layout="settings.layout"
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
