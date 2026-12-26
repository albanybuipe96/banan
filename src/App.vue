<script setup lang="ts">
// The window: the backdrop, the bar, and the page that fits what is going on.
import AppBackdrop from '@/components/common/AppBackdrop.vue'
import AppHeader from '@/components/common/AppHeader.vue'
import CertificatePage from '@/components/certificates/CertificatePage.vue'
import GamePage from '@/components/games/GamePage.vue'
import LearnersPage from '@/components/learners/LearnersPage.vue'
import SidePanel from '@/components/panels/SidePanel.vue'
import PathPage from '@/components/path/PathPage.vue'
import PlacementResult from '@/components/practice/PlacementResult.vue'
import PracticePage from '@/components/practice/PracticePage.vue'
import ResultPage from '@/components/practice/ResultPage.vue'
import { useAppMenu } from '@/composables/use-app-menu'
import { useFonts } from '@/composables/use-fonts'
import { useLook } from '@/composables/use-look'
import { useMusic } from '@/composables/use-music'
import { useCertificatesStore } from '@/stores/certificates-store'
import { useGameStore } from '@/stores/game-store'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'
import { t } from '@/strings'

const certificates = useCertificatesStore()
const learning = useLearningStore()
const game = useGameStore()
const practice = usePracticeStore()
useAppMenu()
useFonts()
useLook()
useMusic()
</script>

<template>
  <AppBackdrop />
  <AppHeader />
  <p v-if="learning.notSaved" class="not-saved" role="alert">{{ t.learners.notSaved }}</p>
  <LearnersPage v-if="!learning.learner" />
  <CertificatePage v-else-if="certificates.shown" :certificate="certificates.shown" />
  <GamePage v-else-if="game.id" :id="game.id" />
  <PathPage v-else-if="!practice.part" />
  <PlacementResult
    v-else-if="practice.result && practice.part.kind === 'placement'"
    :result="practice.result"
  />
  <ResultPage v-else-if="practice.result" :part="practice.part" :result="practice.result" />
  <PracticePage v-else :part="practice.part" />
  <SidePanel />
</template>
