<script setup lang="ts">
// «حول بَنان»: what the app is, whose it is, where its texts are from, and where the progress is kept.
import { onMounted, ref } from 'vue'
import { APP_INFO } from '@/app-info'
import iconUrl from '@/assets/banan-icon.png'
import InstituteLogo from '@/components/common/InstituteLogo.vue'
import { desktopBridge } from '@/storage/learning-storage'
import { t } from '@/strings'

const bridge = desktopBridge()
const dataPath = ref('')
onMounted(async () => {
  dataPath.value = (await bridge?.dataPath()) ?? ''
})
</script>

<template>
  <section class="about">
    <div class="about-app">
      <img :src="iconUrl" alt="" width="112" height="112" />
      <p class="about-name">
        <b>{{ t.common.appName }}</b>
        <span lang="en">{{ t.common.appNameLatin }}</span>
      </p>
      <p>{{ t.about.version(APP_INFO.version) }}</p>
    </div>
    <p>{{ t.about.what }}</p>
    <p>{{ t.about.name }}</p>

    <div class="about-institute">
      <InstituteLogo />
      <p>
        <b>{{ t.about.institute }}</b>
        <span
          >{{ t.about.developer }} <bdi lang="en">{{ APP_INFO.developer }}</bdi></span
        >
        <a :href="`https://${APP_INFO.website}`" target="_blank" rel="noopener" dir="ltr">{{
          APP_INFO.website
        }}</a>
      </p>
    </div>

    <h3>{{ t.about.textsTitle }}</h3>
    <p>{{ t.about.texts }}</p>
    <p>{{ t.about.maqamat }}</p>

    <h3>{{ t.about.dataTitle }}</h3>
    <p>{{ bridge ? t.about.dataOnComputer : t.about.dataInBrowser }}</p>
    <p v-if="dataPath" class="about-path" dir="ltr">{{ dataPath }}</p>

    <h3>{{ t.about.creditsTitle }}</h3>
    <p>{{ t.about.fonts }}</p>
    <p class="about-fonts" dir="ltr" lang="en">{{ APP_INFO.fonts.join(', ') }}</p>
    <p>{{ t.about.icons }}</p>
  </section>
</template>
