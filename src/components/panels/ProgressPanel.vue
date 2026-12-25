<script setup lang="ts">
// How far the learner has come: the path, speed and accuracy day by day, and every key.
import { computed, ref } from 'vue'
import ChoiceRow from '@/components/progress/ChoiceRow.vue'
import DayChart from '@/components/progress/DayChart.vue'
import KeyMap from '@/components/progress/KeyMap.vue'
import ProgressTables from '@/components/progress/ProgressTables.vue'
import { shownAlone } from '@/domain/arabic-marks'
import { localDay } from '@/domain/dates'
import { MASTERY_MARKS } from '@/domain/path/mastery'
import { practiceDays } from '@/domain/progress/by-day'
import { accuracyTicks, span, speedTicks } from '@/domain/progress/chart'
import { totalsSince } from '@/domain/progress/key-state'
import { firstDayOf, type Period } from '@/domain/progress/periods'
import { summaryOf } from '@/domain/learners/summary'
import { useGameStore } from '@/stores/game-store'
import { useLearningStore } from '@/stores/learning-store'
import { usePanelStore } from '@/stores/panel-store'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings/ar'

const learning = useLearningStore()
const progress = useProgressStore()
const practice = usePracticeStore()
const game = useGameStore()
const panel = usePanelStore()

const period = ref<Period>('fortnight')
const today = localDay(new Date())
const since = computed(() => firstDayOf(period.value, today))
const hasBegun = computed(() => progress.hasPractised)
const days = computed(() => practiceDays(learning.data.attempts, learning.learnerId, since.value))
const summary = computed(() => summaryOf(learning.data.attempts, learning.learnerId, since.value))
const totals = computed(() => totalsSince(learning.data.keyDays, learning.learnerId, since.value))

const accuracies = computed(() => days.value.map(({ day, accuracy }) => ({ day, value: accuracy })))
const speeds = computed(() =>
  days.value.flatMap(({ day, speed }) => (speed === null ? [] : [{ day, value: speed }])),
)
const valuesOf = (points: { value: number }[]) => points.map(({ value }) => value)
/** Both charts have the same days across. */
const across = computed(() => span(accuracies.value, today))
const mastery = { value: MASTERY_MARKS.keys.accuracy, name: t.progress.masteryMark }

function practiseWeakKeys() {
  practice.leave()
  game.leave()
  practice.review()
  panel.close()
}
</script>

<template>
  <section class="progress-page">
    <div class="path-progress">
      <progress :value="progress.masteredCount" :max="progress.parts.length" />
      <p>{{ t.learners.progress(progress.masteredCount, progress.parts.length) }}</p>
    </div>
    <p v-if="!hasBegun">{{ t.progress.nothing }}</p>
    <template v-else>
      <ChoiceRow v-model="period" :label="t.progress.period" :names="t.progress.periods" />
      <p v-if="!days.length" class="chart-empty">{{ t.progress.nothingInPeriod }}</p>
      <template v-else>
        <dl class="progress-facts">
          <div>
            <dt>{{ t.progress.practices }}</dt>
            <dd>{{ t.progress.count(summary.practices) }}</dd>
          </div>
          <div>
            <dt>{{ t.progress.days }}</dt>
            <dd>{{ t.progress.count(days.length) }}</dd>
          </div>
          <div>
            <dt>{{ t.progress.bestSpeed }}</dt>
            <dd>{{ summary.bestSpeed ? t.practice.wordsPerMinute(summary.bestSpeed) : '—' }}</dd>
          </div>
          <div>
            <dt>{{ t.progress.accuracy }}</dt>
            <dd>{{ t.practice.percent(summary.accuracy) }}</dd>
          </div>
        </dl>
        <div class="day-charts">
          <DayChart
            :title="t.progress.speedByDay"
            :values="speeds"
            :ticks="speedTicks(valuesOf(speeds))"
            :span="across"
            :format="t.practice.wordsPerMinute"
            :empty="t.progress.nothingInWords"
          />
          <DayChart
            :title="t.progress.accuracyByDay"
            :values="accuracies"
            :ticks="accuracyTicks(valuesOf(accuracies))"
            :span="across"
            :format="t.practice.percent"
            :mark="mastery"
            empty=""
          />
        </div>
        <KeyMap :layout="learning.layout" :totals="totals" />
        <p v-if="progress.weakKeys.length" class="progress-weak">
          {{ t.progress.weakKeys }}
          <b v-for="key in progress.weakKeys" :key="key">{{ shownAlone(key) }}</b>
          <button type="button" @click="practiseWeakKeys">{{ t.progress.practiseThem }}</button>
        </p>
        <ProgressTables :days="days" :totals="totals" />
      </template>
    </template>
  </section>
</template>
