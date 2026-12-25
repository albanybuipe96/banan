<script setup lang="ts">
// What to do now, beside the lessons: the next part of the path, with its letters (or its text's
// name) large, and the keys that need care.
// (No middle dot after a lesson's number: it looks like the digit ٠.)
import { partName } from './part-name'
import AppIcon from '@/components/common/AppIcon.vue'
import { shownAlone } from '@/domain/arabic-marks'
import { isText, newKeysOf, PATH_PAGES, type PathPage } from '@/domain/path/lessons'
import { rewardGame } from '@/domain/games/reward'
import { useGameStore } from '@/stores/game-store'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings'

const page = defineModel<PathPage>('page', { required: true })

const practice = usePracticeStore()
const game = useGameStore()
const progress = useProgressStore()
</script>

<template>
  <aside class="glass-page next-step">
    <nav class="path-pages" :aria-label="t.path.pagesLabel">
      <button
        v-for="(_, name) in PATH_PAGES"
        :key="name"
        type="button"
        :aria-current="name === page ? 'page' : undefined"
        @click="page = name"
      >
        {{ t.path.pages[name] }}
      </button>
    </nav>

    <section v-if="game.rewardWaiting" class="path-reward">
      <h2>{{ t.path.reward }}</h2>
      <button type="button" class="primary" @click="game.startReward(game.rewardWaiting)">
        <AppIcon :name="rewardGame(game.rewardWaiting.lesson)" :size="20" />
        {{ t.games.names[rewardGame(game.rewardWaiting.lesson)] }}
      </button>
    </section>

    <section v-if="progress.current">
      <p v-if="isText(progress.current.kind)" class="next-title" aria-hidden="true">
        {{ t.path.texts[progress.current.lesson] }}
      </p>
      <p v-else dir="rtl" class="next-letters" aria-hidden="true">
        <span v-for="key in newKeysOf(progress.current.lesson)" :key="key">{{
          shownAlone(key)
        }}</span>
      </p>
      <h2>{{ t.path.next }}</h2>
      <p class="next-name">
        {{ t.path.lesson(progress.current.lesson) }}: {{ partName(progress.current) }}
      </p>
      <button
        type="button"
        :class="{ primary: !game.rewardWaiting }"
        @click="practice.start(progress.current)"
      >
        <AppIcon name="play" :size="18" />
        {{ practice.isKept(progress.current) ? t.path.goOn : t.path.go }}
      </button>
    </section>
    <section v-else>
      <p class="next-name">{{ t.path.allMastered }}</p>
      <p>{{ t.path.allMasteredHint }}</p>
    </section>

    <section v-if="!progress.hasPractised && progress.startsAt === 1" class="placement-offer">
      <p>{{ t.placement.offer }}</p>
      <button type="button" @click="practice.startPlacement()">{{ t.placement.start }}</button>
    </section>

    <section class="next-progress">
      <progress :value="progress.masteredCount" :max="progress.parts.length" aria-hidden="true" />
      <p>{{ t.learners.progress(progress.masteredCount, progress.parts.length) }}</p>
    </section>

    <section v-if="progress.weakKeys.length" class="review">
      <h2>{{ t.result.weakKeys }}</h2>
      <p class="weak-keys">
        <b v-for="key in progress.weakKeys" :key="key">{{ shownAlone(key) }}</b>
      </p>
      <button type="button" @click="practice.review()">{{ t.path.review }}</button>
    </section>
  </aside>
</template>
