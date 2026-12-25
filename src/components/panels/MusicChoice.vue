<script setup lang="ts">
// The learner's own music: adding files, the list with the one that plays, and taking one away.
import { useTemplateRef } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { useMusicStore } from '@/stores/music-store'
import { t } from '@/strings/ar'

defineProps<{ isOn: boolean }>()
const emit = defineEmits<{ play: [] }>()
const music = useMusicStore()
const input = useTemplateRef('input')

function choose(id: string) {
  music.play(id)
  emit('play')
}

async function add() {
  const { files } = input.value!
  const before = music.tracks.length
  await music.add([...(files ?? [])])
  // so that the same file can be chosen again after it was taken away
  if (input.value) input.value.value = ''
  if (music.tracks.length > before) emit('play')
}
</script>

<template>
  <ul v-if="music.tracks.length" class="tracks">
    <li v-for="track in music.tracks" :key="track.id">
      <button
        type="button"
        class="track"
        :aria-current="isOn && music.current?.id === track.id"
        @click="choose(track.id)"
      >
        <AppIcon :name="isOn && music.current?.id === track.id ? 'music' : 'play'" :size="18" />
        <bdi>{{ track.name }}</bdi>
      </button>
      <button
        type="button"
        class="track-remove"
        :aria-label="t.sounds.remove(track.name)"
        :title="t.sounds.remove(track.name)"
        @click="music.remove(track.id)"
      >
        <AppIcon name="remove" :size="17" />
      </button>
    </li>
  </ul>
  <p v-else class="font-hint">{{ t.sounds.noMusic }}</p>
  <input
    ref="input"
    type="file"
    accept="audio/*"
    multiple
    hidden
    :aria-label="t.sounds.add"
    @change="add"
  />
  <button type="button" class="add-music" :disabled="music.isAdding" @click="input?.click()">
    <AppIcon name="add" :size="20" />
    {{ music.isAdding ? t.sounds.adding : t.sounds.add }}
  </button>
  <p v-if="music.problem" class="music-problem" role="alert">
    {{ t.sounds.problems[music.problem.kind] }} <bdi>{{ music.problem.names.join('، ') }}</bdi>
  </p>
</template>
