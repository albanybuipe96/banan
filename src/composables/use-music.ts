/** Plays the learner's music behind every page: one track after another, and round again. */
import { computed, onUnmounted, ref, watch } from 'vue'
import { gainOf } from '@/domain/sounds/loudness'
import { useLearningStore } from '@/stores/learning-store'
import { useMusicStore } from '@/stores/music-store'

/** What a learner does that lets a browser play sounds. */
const GESTURES = ['pointerdown', 'keydown'] as const

export function useMusic(): void {
  const learning = useLearningStore()
  const music = useMusicStore()
  const player = new Audio()
  const isHidden = ref(document.hidden)
  const track = computed(() => (learning.learner && learning.sounds.music ? music.current : null))
  let address = ''
  let opened: string | null = null

  function play() {
    if (track.value?.id !== opened || !opened || isHidden.value) return
    // the browser refuses until the learner does something: tried again then
    player.play().catch(() => {})
  }

  async function open(id: string | undefined) {
    player.pause()
    if (!id) return
    // turned on again: it goes on from where it was
    if (id === opened) return play()
    const file = await music.read(id)
    // another was chosen, or it was turned off, while this one was read
    if (track.value?.id !== id) return
    // a file that has gone is passed over, unless it is the only one
    if (!file) return void (music.tracks.length > 1 && music.next())
    URL.revokeObjectURL(address)
    address = URL.createObjectURL(file)
    player.src = address
    opened = id
    play()
  }

  /** The end of a track that is alone begins it again. */
  function goOn() {
    if (music.tracks.length > 1) return music.next()
    player.currentTime = 0
    play()
  }

  const onGesture = () => player.paused && play()
  const onVisibility = () => (isHidden.value = document.hidden)

  watch(() => track.value?.id, open, { immediate: true })
  watch(isHidden, (hidden) => (hidden ? player.pause() : play()))
  watch(
    () => gainOf(learning.sounds.musicVolume) * (track.value?.gain ?? 1),
    (volume) => (player.volume = volume),
    { immediate: true },
  )
  player.addEventListener('ended', goOn)
  document.addEventListener('visibilitychange', onVisibility)
  for (const gesture of GESTURES) window.addEventListener(gesture, onGesture)
  onUnmounted(() => {
    player.pause()
    document.removeEventListener('visibilitychange', onVisibility)
    for (const gesture of GESTURES) window.removeEventListener(gesture, onGesture)
  })
}
