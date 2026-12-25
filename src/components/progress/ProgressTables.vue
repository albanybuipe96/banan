<script setup lang="ts">
// The same numbers as the charts', to be read one by one.
import { computed } from 'vue'
import { shownAlone } from '@/domain/arabic-marks'
import type { PracticeDay } from '@/domain/progress/by-day'
import { stateOf, type Totals } from '@/domain/progress/key-state'
import { t } from '@/strings/ar'

const props = defineProps<{ days: readonly PracticeDay[]; totals: Totals }>()

/** The last day first; the least accurate key first. */
const lastFirst = computed(() => [...props.days].reverse())
const keys = computed(() =>
  Object.entries(props.totals)
    .map(([character, key]) => stateOf(character, key))
    .sort((a, b) => a.accuracy - b.accuracy || b.presses - a.presses),
)
</script>

<template>
  <details class="progress-tables">
    <summary>{{ t.progress.table }}</summary>
    <div>
      <table>
        <thead>
          <tr>
            <th scope="col">{{ t.progress.day }}</th>
            <th scope="col">{{ t.progress.practices }}</th>
            <th scope="col">{{ t.practice.speed }}</th>
            <th scope="col">{{ t.practice.accuracy }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="day in lastFirst" :key="day.day">
            <th scope="row">{{ t.progress.date(day.day) }}</th>
            <td>{{ t.progress.count(day.practices) }}</td>
            <td>{{ day.speed === null ? '—' : t.practice.wordsPerMinute(day.speed) }}</td>
            <td>{{ t.practice.percent(day.accuracy) }}</td>
          </tr>
        </tbody>
      </table>
      <table>
        <thead>
          <tr>
            <th scope="col">{{ t.progress.key }}</th>
            <th scope="col">{{ t.progress.presses }}</th>
            <th scope="col">{{ t.progress.time }}</th>
            <th scope="col">{{ t.practice.accuracy }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="key in keys" :key="key.character">
            <th scope="row">
              {{ key.character === ' ' ? t.progress.space : shownAlone(key.character) }}
            </th>
            <td>{{ t.progress.count(key.presses) }}</td>
            <td>{{ t.progress.seconds(key.time) }}</td>
            <td>{{ t.practice.percent(key.accuracy) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </details>
</template>
