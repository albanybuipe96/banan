<script setup lang="ts">
// A lesson: its new keys, large, and its parts to practise.
import { partName } from './part-name'
import { shownAlone } from '@/domain/arabic-marks'
import { isOptional, newKeysOf, partId, partsOf, type LessonPart } from '@/domain/path/lessons'
import { PASSES_NEEDED } from '@/domain/path/mastery'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const props = defineProps<{ lesson: number }>()

const practice = usePracticeStore()
const progress = useProgressStore()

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
  <section class="lesson-card" :class="{ locked: !progress.isOpen(partsOf(props.lesson)[0]!) }">
    <h3>{{ t.path.lesson(lesson) }}</h3>
    <p class="lesson-keys" :class="{ many: newKeysOf(lesson).length > 2 }">
      <span v-for="key in newKeysOf(lesson)" :key="key">{{ shownAlone(key) }}</span>
    </p>
    <div class="lesson-parts">
      <button
        v-for="part in partsOf(lesson)"
        :key="partId(part)"
        type="button"
        class="lesson-part"
        :class="{ current: isCurrent(part), mastered: progress.isMastered(part) }"
        :disabled="!progress.isOpen(part)"
        :title="status(part)"
        @click="practice.start(part)"
      >
        {{ partName(part) }}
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
