<script setup lang="ts">
// A word with what is typed of it in its colour. The two spans keep the letters joined.
defineProps<{ word: string; typed: number }>()
</script>

<template>
  <span dir="rtl" class="typed-word"
    ><span class="run-typed">{{ word.slice(0, typed) }}</span
    ><span>{{ word.slice(typed) }}</span></span
  >
</template>
