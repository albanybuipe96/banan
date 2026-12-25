<script setup lang="ts">
// The keyboard on the screen: a whole one, as on the desk, whose keys go down with the real ones.
// A guide for the eyes, not something to click.
import { computed } from 'vue'
import HandsView from './HandsView.vue'
import KeyCap from './KeyCap.vue'
import type { KeyboardProps } from './keyboard-props'
import { usePressedKeys } from '@/composables/use-pressed-keys'
import { KEY_ROWS } from '@/domain/keyboard/key-rows'
import { placeOf } from '@/domain/layouts/key-places'
import { t } from '@/strings/ar'

const props = defineProps<KeyboardProps>()
const pressed = usePressedKeys()

const learned = computed(() => new Set(props.learned))

/** Shift is held by the hand that isn't typing the letter. */
const shiftCode = computed(() => {
  if (!props.next?.shift) return null
  return placeOf(props.next.code)?.hand === 'left' ? 'ShiftRight' : 'ShiftLeft'
})

const isPressed = (code: string) => code.split(' ').some((one) => pressed.value.has(one))
</script>

<template>
  <div
    class="keyboard"
    :class="[`keyboard-${layout.keys}`, { 'with-hands': look.hands }]"
    dir="ltr"
    role="img"
    :aria-label="t.practice.keyboard"
  >
    <div class="key-rows">
      <div v-for="(row, index) in KEY_ROWS[layout.keys]" :key="index" class="key-row">
        <KeyCap
          v-for="shape in row"
          :key="shape.code"
          :shape="shape"
          :characters="layout.characters[shape.code]"
          :learned="learned"
          :latin="look.latin"
          :next="next?.code === shape.code ? next : null"
          :class="{
            held: shiftCode === shape.code,
            wrong: wrongCode === shape.code,
            pressed: isPressed(shape.code),
          }"
        />
      </div>
      <HandsView v-if="look.hands" :next="next" :faintness="look.faintness" />
    </div>
  </div>
</template>
