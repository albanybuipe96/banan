<script setup lang="ts">
// A certificate, as it is seen and as it is printed: an A4 sheet on its side. It keeps the family's colours
// and letters, whatever theme and fonts the learner chose.
import { computed } from 'vue'
import CertificateFrame from './CertificateFrame.vue'
import InstituteLogo from '@/components/common/InstituteLogo.vue'
import StarMark from '@/components/common/StarMark.vue'
import { isMark } from '@/domain/arabic-marks'
import type { Certificate } from '@/domain/certificates'
import { localDay } from '@/domain/dates'
import { t } from '@/strings'

const props = defineProps<{ certificate: Certificate; name: string }>()
/** Roughly how wide the name is, in its own size: a capital W takes twice the room of an Arabic letter. */
const wide = computed(() => {
  const letters = [...props.name].filter((one) => !isMark(one))
  const widths = letters.map((one) => (/\p{Lu}/u.test(one) ? 0.98 : 0.52))
  return widths.reduce((sum, width) => sum + width, 0)
})
const day = computed(() => localDay(new Date(props.certificate.at)))
</script>

<template>
  <article class="certificate" :aria-label="t.certificates.title">
    <CertificateFrame />
    <div class="certificate-words">
      <p class="certificate-basmala">{{ t.certificates.basmala }}</p>
      <InstituteLogo />
      <p class="certificate-institute">{{ t.certificates.institute }}</p>
      <h1>{{ t.certificates.title }}</h1>
      <p>{{ t.certificates.givenTo }}</p>
      <p class="certificate-name" :style="{ '--wide': wide }">
        <bdi>{{ name }}</bdi>
      </p>
      <p class="certificate-skill">{{ t.certificates.skill(certificate.stage) }}</p>
      <p>
        {{ t.certificates.accuracy(certificate.accuracy) }}
        <template v-if="certificate.speed">{{ t.certificates.speed(certificate.speed) }}</template>
      </p>
      <footer>
        <span>{{ t.certificates.hijri(day) }}</span>
        <span class="certificate-app"><StarMark :size="32" />{{ t.common.appName }}</span>
        <span>{{ t.certificates.gregorian(day) }}</span>
      </footer>
    </div>
  </article>
</template>
