<script setup lang="ts">
// The end of a practice: how it went, what to watch, and what to do now.
import { computed } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import GlassPane from '@/components/glass/GlassPane.vue'
import { useTypingKeys } from '@/composables/use-typing-keys'
import { shownAlone } from '@/domain/arabic-marks'
import type { LessonPart } from '@/domain/path/lessons'
import { isPass } from '@/domain/path/mastery'
import type { TypingResult } from '@/domain/typing/results'
import { clockFace } from '@/domain/typing/stopwatch'
import { rewardGame } from '@/domain/games/reward'
import { useCertificatesStore } from '@/stores/certificates-store'
import { useGameStore } from '@/stores/game-store'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { useTextsStore } from '@/stores/texts-store'
import { t } from '@/strings'

const props = defineProps<{ part: LessonPart; result: TypingResult }>()

const practice = usePracticeStore()
const progress = useProgressStore()

const marks = computed(() => progress.terms.marks[props.part.kind])
const passed = computed(() => isPass(props.part.kind, props.result, progress.terms.marks))
const texts = useTextsStore()
/** Of a text of one's own, what is typed after this; null once it was typed to its end. */
const restOfText = computed(() => {
  const text = texts.byId(props.part.textId)
  return text && !texts.isFinished(text) ? props.part : null
})
const nextPart = computed(() => {
  if (props.part.kind === 'own') return restOfText.value
  return progress.isMastered(props.part) ? progress.after(props.part) : null
})

const game = useGameStore()
const certificates = useCertificatesStore()
/** Set when this practice finished a lesson: a game comes before the next one. */
const reward = computed(() => game.rewardWaiting)

const primaryLabel = computed(() => {
  if (reward.value) return t.result.reward(t.games.names[rewardGame(reward.value.lesson)])
  if (nextPart.value) return props.part.kind === 'own' ? t.result.rest : t.result.next
  const isDone = props.part.kind === 'review' && !progress.weakKeys.length
  return isDone ? t.practice.back : t.result.again
})

const title = computed(() => {
  if (props.part.kind === 'own') return nextPart.value ? t.result.wellDone : t.result.textDone
  if (!passed.value) return t.result.notYet
  if (props.part.kind === 'review') return t.result.reviewed
  if (reward.value) return t.result.lessonDone
  return progress.isMastered(props.part) ? t.result.mastered : t.result.passed
})
const advice = computed(() => {
  if (reward.value) return t.result.rewardHint
  if (passed.value) return ''
  return props.result.accuracy < marks.value.accuracy
    ? t.result.needsAccuracy(t.practice.percent(marks.value.accuracy))
    : t.result.needsSpeed(t.practice.wordsPerMinute(marks.value.speed))
})

/** The same again; a review takes the letters that are weak now, or ends when none are. */
function again() {
  if (props.part.kind === 'own' && nextPart.value) return practice.restart()
  if (props.part.kind !== 'review') practice.start(props.part)
  else if (progress.weakKeys.length) practice.review()
  else practice.leave()
}

function goOn() {
  if (reward.value) game.startReward(reward.value)
  else if (nextPart.value) practice.start(nextPart.value)
  else again()
}

// Enter only, and no button focused: a learner still typing would press it with Space
useTypingKeys((press) => {
  if (press.code === 'Escape') practice.leave()
  else if (press.code === 'Enter' || press.code === 'NumpadEnter') goOn()
  else return false
  return true
})
</script>

<template>
  <main class="result-page">
    <GlassPane>
      <h1>{{ title }}</h1>
      <p class="result-advice">{{ advice }}</p>
      <p v-if="certificates.justEarned" class="result-certificate">
        {{ t.certificates.earned(certificates.justEarned.stage) }}
        <button type="button" @click="certificates.show(certificates.justEarned.stage)">
          <AppIcon name="certificates" :size="20" />
          {{ t.certificates.show }}
        </button>
      </p>
      <dl class="practice-stats">
        <div>
          <dt>{{ t.practice.accuracy }}</dt>
          <dd>{{ t.practice.percent(result.accuracy) }}</dd>
        </div>
        <div>
          <dt>{{ t.practice.speed }}</dt>
          <dd>{{ t.practice.wordsPerMinute(result.speed) }}</dd>
        </div>
        <div>
          <dt>{{ t.practice.time }}</dt>
          <dd dir="ltr">{{ t.common.digits(clockFace(practice.watch.counted)) }}</dd>
        </div>
      </dl>
      <p v-if="practice.weakKeys.length" class="weak-keys">
        {{ t.result.weakKeys }}
        <b v-for="key in practice.weakKeys" :key="key">{{ shownAlone(key) }}</b>
      </p>
      <div class="page-actions">
        <button type="button" class="primary" @click="goOn">
          {{ primaryLabel }}
        </button>
        <button v-if="reward && nextPart" type="button" @click="practice.start(nextPart)">
          {{ t.result.nextLesson }}
        </button>
        <button v-if="nextPart && !reward" type="button" @click="again">
          {{ t.result.again }}
        </button>
        <button v-if="primaryLabel !== t.practice.back" type="button" @click="practice.leave()">
          {{ t.practice.back }}
        </button>
      </div>
      <p class="enter-hint">{{ t.result.enterHint }}</p>
    </GlassPane>
  </main>
</template>
