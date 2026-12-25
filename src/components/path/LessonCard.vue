<script setup lang="ts">
// A lesson: its new keys, large, and its parts to practise. The whole card can be clicked: it starts
// the part to do next, whose button lights up with the card. (The keyboard has the buttons.)
import { computed } from 'vue'
import { partName } from './part-name'
import AppIcon from '@/components/common/AppIcon.vue'
import { arabicDigits } from '@/domain/arabic-digits'
import { shownAlone } from '@/domain/arabic-marks'
import {
  isOptional,
  isText,
  newKeysOf,
  partId,
  partsOf,
  type LessonPart,
} from '@/domain/path/lessons'
import { PASSES_NEEDED } from '@/domain/path/mastery'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const props = defineProps<{ lesson: number }>()

const practice = usePracticeStore()
const progress = useProgressStore()

const parts = computed(() => partsOf(props.lesson))
const isWholeText = computed(() => isText(parts.value[0]!.kind))
const isLocked = computed(() => !progress.isOpen(parts.value[0]!))

/** What a click on the card starts: the open part not mastered yet, or else the first again. */
const target = computed(() => {
  if (isLocked.value) return null
  const isToDo = (part: LessonPart) => progress.isOpen(part) && !progress.isMastered(part)
  return parts.value.find(isToDo) ?? parts.value[0]!
})

const isCurrent = (part: LessonPart) =>
  progress.current !== null && partId(progress.current) === partId(part)

/** What the two dots say, for those who can't see them. */
function status(part: LessonPart): string {
  if (!progress.isOpen(part)) return isOptional(part) ? t.path.lockedBranch : t.path.locked
  if (progress.isMastered(part)) return t.path.mastered
  return t.path.passes(progress.passes(part), PASSES_NEEDED)
}
</script>

<template>
  <section
    class="lesson-card"
    :class="{ locked: isLocked, 'whole-text': isWholeText }"
    :title="isLocked ? status(parts[0]!) : undefined"
    @click="target && practice.start(target)"
  >
    <h3 :aria-label="t.path.lesson(lesson)">
      <AppIcon v-if="isLocked" name="lock" :size="12" />
      {{ arabicDigits(lesson) }}
    </h3>
    <p v-if="isWholeText" class="lesson-title">{{ t.path.texts[lesson] }}</p>
    <p v-else class="lesson-keys" :class="{ many: newKeysOf(lesson).length > 2 }">
      <span v-for="key in newKeysOf(lesson)" :key="key">{{ shownAlone(key) }}</span>
    </p>
    <div class="lesson-parts">
      <button
        v-for="part in parts"
        :key="partId(part)"
        type="button"
        class="lesson-part"
        :class="{
          current: isCurrent(part),
          mastered: progress.isMastered(part),
          target: part === target,
        }"
        :disabled="!progress.isOpen(part)"
        :title="status(part)"
        @click.stop="practice.start(part)"
      >
        {{ practice.isKept(part) ? t.path.goOn : partName(part) }}
        <span class="passes" role="img" :aria-label="status(part)">
          <i
            v-for="pass in PASSES_NEEDED"
            :key="pass"
            :class="{ done: pass <= progress.passes(part) }"
          />
        </span>
      </button>
    </div>
  </section>
</template>
