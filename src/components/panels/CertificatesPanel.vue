<script setup lang="ts">
// The stages of the path: each with its certificate, or how far the learner is from it.
import AppIcon from '@/components/common/AppIcon.vue'
import { useCertificatesStore, type StageProgress } from '@/stores/certificates-store'
import { t } from '@/strings'

const certificates = useCertificatesStore()
const said = ({ mastered, lessons }: StageProgress) =>
  mastered === lessons ? t.certificates.passedOver : t.certificates.progress(mastered, lessons)
</script>

<template>
  <section>
    <p class="font-hint">{{ t.certificates.intro }}</p>
    <ul class="certificates">
      <li v-for="one in certificates.stages" :key="one.stage" :class="{ earned: one.certificate }">
        <AppIcon name="certificates" :size="30" />
        <div>
          <b>{{ t.certificates.stages[one.stage] }}</b>
          <template v-if="one.certificate">
            <button type="button" class="primary" @click="certificates.show(one.stage)">
              {{ t.certificates.show }}
            </button>
          </template>
          <template v-else>
            <small>{{ said(one) }}</small>
            <progress :value="one.mastered" :max="one.lessons" aria-hidden="true" />
          </template>
        </div>
      </li>
    </ul>
  </section>
</template>
