<script setup lang="ts">
// The keyboard on the screen: a guide for the eyes, not something to click.
import { computed } from 'vue'
import type { KeyboardProps } from './keyboard-props'
import { KEY_PLACES } from '@/domain/layouts/key-places'
import { pressFor } from '@/domain/layouts/layouts'
import type { KeyPlace, RowName } from '@/domain/layouts/types'
import { t } from '@/strings/ar'

const props = defineProps<KeyboardProps>()

const learnedCodes = computed(
  () => new Set(['Space', ...props.learned.map((key) => pressFor(props.layout, key)?.code)]),
)

const rows = computed(() => {
  const names: RowName[] = ['number', 'top', 'home', 'bottom', 'space']
  return names
    .map((name) => ({ name, keys: KEY_PLACES.filter((place) => place.row === name) }))
    .filter(({ name, keys }) => name !== 'number' || keys.some(({ code }) => isLearned(code)))
})

const isLearned = (code: string) => learnedCodes.value.has(code)

/** The keys with a small bump, where the index fingers rest. */
const isBump = (code: string) => code === 'KeyF' || code === 'KeyJ'

const classesOf = (place: KeyPlace) => [
  `finger-${place.finger}`,
  {
    faded: !isLearned(place.code),
    next: props.next?.code === place.code,
    wrong: props.wrongCode === place.code,
    bump: isBump(place.code),
  },
]
</script>

<template>
  <div class="keyboard" dir="ltr" role="img" :aria-label="t.practice.keyboard">
    <div v-for="row in rows" :key="row.name" class="key-row" :class="`row-${row.name}`">
      <span
        v-for="place in row.keys"
        :key="place.code"
        class="key"
        :class="classesOf(place)"
        :data-code="place.code"
        >{{ layout.characters[place.code]?.base.trim() }}</span
      >
    </div>
  </div>
</template>
