<script setup lang="ts">
// The settings: the language, the keyboard, the look, the marks and the fonts.
import { computed } from 'vue'
import type {
  BackgroundId,
  Choices,
  FontId,
  Fonts,
  Learner,
  MarksLevel,
} from '../../../shared/learning'
import BackgroundChoice from './BackgroundChoice.vue'
import FontPicker from './FontPicker.vue'
import ThemeChoice from './ThemeChoice.vue'
import ChoiceRow from '@/components/common/ChoiceRow.vue'
import SliderRow from '@/components/common/SliderRow.vue'
import LayoutChoice from '@/components/learners/LayoutChoice.vue'
import { FONT_FAMILIES } from '@/domain/fonts'
import type { LayoutId } from '@/domain/layouts/types'
import { useLearningStore } from '@/stores/learning-store'
import { useProgressStore } from '@/stores/progress-store'
import { t } from '@/strings'

const learning = useLearningStore()
const progress = useProgressStore()

const change = (
  changes: Partial<Pick<Learner, 'layout' | 'keyboard' | 'fonts' | 'background' | 'choices'>>,
) => {
  if (learning.learner) void learning.changeLearner(learning.learner.id, changes)
}
const layout = computed<LayoutId>({
  get: () => learning.layout.id,
  set: (id) => change({ layout: id }),
})
const background = computed<BackgroundId>({
  get: () => learning.background,
  set: (choice) => change({ background: choice }),
})
const choice = <Name extends 'theme' | 'textSize' | 'language' | 'birds' | 'fish'>(name: Name) =>
  computed<Choices[Name]>({
    get: () => learning.choices[name],
    set: (chosen) => change({ choices: { ...learning.choices, [name]: chosen } }),
  })
const theme = choice('theme')
const textSize = choice('textSize')
const language = choice('language')
const birds = choice('birds')
const fish = choice('fish')
/** Each in its own language, for one who can't read the other. */
const LANGUAGES = { ar: 'العربية', en: 'English' } as const
const marks = computed<MarksLevel>({
  get: () => learning.choices.marks,
  set: (level) => void progress.setMarks(level),
})
const toggle = (look: 'hands' | 'latin') =>
  change({ keyboard: { ...learning.keyboardLook, [look]: !learning.keyboardLook[look] } })

/** The hands follow the slider as it moves; the choice is saved when it is let go. */
const faintness = computed<number>({
  get: () => learning.keyboardLook.faintness,
  set: (value) => learning.tryOut({ keyboard: { ...learning.keyboardLook, faintness: value } }),
})

/** The same for the glass of the lesson cards, seen on the page beside the panel. */
const clearness = computed<number>({
  get: () => learning.choices.clearness,
  set: (value) => learning.tryOut({ choices: { ...learning.choices, clearness: value } }),
})

const FONTS = Object.keys(FONT_FAMILIES) as FontId[]
const fontFor = <Use extends keyof Fonts>(use: Use) =>
  computed<Fonts[Use]>({
    get: () => learning.fonts[use],
    set: (font) => change({ fonts: { ...learning.fonts, [use]: font } }),
  })
const textsFont = fontFor('texts')
const interfaceFont = fontFor('interface')
</script>

<template>
  <section>
    <h3>{{ t.panels.language }}</h3>
    <ChoiceRow v-model="language" :label="t.panels.language" :names="LANGUAGES" />
    <h3>{{ t.learners.layoutLabel }}</h3>
    <LayoutChoice v-model="layout" />
    <button
      type="button"
      role="switch"
      class="switch"
      :aria-checked="learning.keyboardLook.hands"
      @click="toggle('hands')"
    >
      {{ t.panels.keyboardLooks.hands }}
    </button>
    <SliderRow
      v-if="learning.keyboardLook.hands"
      v-model="faintness"
      :label="t.panels.handsFaintness"
      :ends="[t.panels.handsClearer, t.panels.handsFainter]"
      @chosen="change({ keyboard: learning.keyboardLook })"
    />
    <button
      type="button"
      role="switch"
      class="switch"
      :aria-checked="learning.keyboardLook.latin"
      @click="toggle('latin')"
    >
      {{ t.panels.keyboardLooks.latin }}
    </button>
    <h3>{{ t.panels.theme }}</h3>
    <ThemeChoice v-model="theme" />
    <SliderRow
      v-model="clearness"
      :label="t.panels.cardsClearness"
      :ends="[t.panels.cardsSolid, t.panels.cardsClear]"
      @chosen="change({ choices: learning.choices })"
    />
    <h3>{{ t.panels.background }}</h3>
    <BackgroundChoice v-model="background" />
    <h4>{{ t.panels.birds }}</h4>
    <ChoiceRow v-model="birds" :label="t.panels.birds" :names="t.panels.lifeAmounts" />
    <template v-if="background !== 'stars'">
      <h4>{{ t.panels.fish }}</h4>
      <ChoiceRow v-model="fish" :label="t.panels.fish" :names="t.panels.lifeAmounts" />
    </template>
    <h3>{{ t.panels.textSize }}</h3>
    <ChoiceRow v-model="textSize" :label="t.panels.textSize" :names="t.panels.textSizes" />
    <h3>{{ t.panels.marks }}</h3>
    <ChoiceRow v-model="marks" :label="t.panels.marks" :names="t.panels.marksLevels" />
    <p class="font-hint">
      {{
        t.panels.marksHint(
          t.practice.percent(progress.terms.marks.words.accuracy),
          t.practice.wordsPerMinute(progress.terms.marks.words.speed),
        )
      }}
    </p>
    <h3>{{ t.panels.fonts }}</h3>
    <FontPicker v-model="textsFont" :label="t.panels.fontFor.texts" :fonts="FONTS" />
    <FontPicker
      v-model="interfaceFont"
      :label="t.panels.fontFor.interface"
      :fonts="['own', ...FONTS]"
    />
    <p class="font-hint">{{ t.panels.fontsHint }}</p>
  </section>
</template>
