<script setup lang="ts">
// A certificate, with the buttons to save it or print it.
import CertificateSheet from './CertificateSheet.vue'
import { useTypingKeys } from '@/composables/use-typing-keys'
import type { Certificate } from '@/domain/certificates'
import { desktopBridge } from '@/storage/learning-storage'
import { useCertificatesStore } from '@/stores/certificates-store'
import { useLearningStore } from '@/stores/learning-store'
import { t } from '@/strings'

defineProps<{ certificate: Certificate }>()
const certificates = useCertificatesStore()
const learning = useLearningStore()
const isDesktop = desktopBridge() !== null
const print = () => window.print()

useTypingKeys((press) => {
  if (press.code !== 'Escape') return false
  certificates.close()
  return true
})
</script>

<template>
  <main class="certificate-page">
    <CertificateSheet :certificate="certificate" :name="learning.learner?.name ?? ''" />
    <div class="page-actions">
      <button v-if="isDesktop" type="button" class="primary" @click="certificates.savePdf()">
        {{ t.certificates.save }}
      </button>
      <button type="button" :class="{ primary: !isDesktop }" @click="print">
        {{ isDesktop ? t.certificates.print : t.certificates.printOrSave }}
      </button>
      <button type="button" @click="certificates.close()">{{ t.certificates.close }}</button>
      <span role="status">{{ certificates.saved ? t.certificates[certificates.saved] : '' }}</span>
    </div>
  </main>
</template>
