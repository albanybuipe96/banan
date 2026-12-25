<script setup lang="ts">
// The sounds: how the keys sound, the music, and how loud each is.
import { computed } from 'vue'
import type { KeySoundId, Sounds } from '../../../shared/learning'
import MusicChoice from './MusicChoice.vue'
import VolumeSlider from './VolumeSlider.vue'
import { playKey } from '@/audio/key-player'
import { gainOf } from '@/domain/sounds/loudness'
import { useLearningStore } from '@/stores/learning-store'
import { useMusicStore } from '@/stores/music-store'
import { t } from '@/strings/ar'

const KEY_SOUNDS = Object.keys(t.sounds.keySounds) as KeySoundId[]
/** Typed to hear a sound: a few keys, and Space. */
const SAMPLE = ['KeyF', 'KeyJ', 'KeyD', 'Space']
const BETWEEN_KEYS = 130

const learning = useLearningStore()
const music = useMusicStore()

const keep = (changes: Partial<Sounds> = {}) => {
  const { learner, sounds } = learning
  if (learner) void learning.changeLearner(learner.id, { sounds: { ...sounds, ...changes } })
}
const volumeOf = (which: 'keysVolume' | 'musicVolume') =>
  computed<number>({
    get: () => learning.sounds[which],
    set: (volume) => learning.tryOut({ sounds: { ...learning.sounds, [which]: volume } }),
  })
const keysVolume = volumeOf('keysVolume')
const musicVolume = volumeOf('musicVolume')

function hear() {
  const { keys, keysVolume: volume } = learning.sounds
  SAMPLE.forEach((code, index) => {
    const down = index * BETWEEN_KEYS
    setTimeout(() => playKey(keys, 'down', code, gainOf(volume)), down)
    setTimeout(() => playKey(keys, 'up', code, gainOf(volume)), down + BETWEEN_KEYS / 2)
  })
}

function chooseKeys(keys: KeySoundId) {
  keep({ keys })
  hear()
}

function keepKeysVolume() {
  keep()
  hear()
}
</script>

<template>
  <section>
    <h3 id="key-sounds">{{ t.sounds.keys }}</h3>
    <div class="key-sounds" role="radiogroup" aria-labelledby="key-sounds">
      <button
        v-for="sound in KEY_SOUNDS"
        :key="sound"
        type="button"
        role="radio"
        :aria-checked="learning.sounds.keys === sound"
        @click="chooseKeys(sound)"
      >
        {{ t.sounds.keySounds[sound] }}
      </button>
    </div>
    <VolumeSlider
      v-if="learning.sounds.keys !== 'none'"
      v-model="keysVolume"
      :label="t.sounds.keysVolume"
      @chosen="keepKeysVolume"
    />

    <h3 class="music-title">{{ t.sounds.music }}</h3>
    <template v-if="music.tracks.length">
      <button
        type="button"
        role="switch"
        class="switch"
        :aria-checked="learning.sounds.music"
        @click="keep({ music: !learning.sounds.music })"
      >
        {{ t.sounds.playMusic }}
      </button>
      <VolumeSlider
        v-if="learning.sounds.music"
        v-model="musicVolume"
        :label="t.sounds.musicVolume"
        @chosen="keep()"
      />
    </template>
    <MusicChoice :is-on="learning.sounds.music" @play="keep({ music: true })" />
  </section>
</template>
