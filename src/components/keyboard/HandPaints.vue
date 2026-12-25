<script setup lang="ts">
// The colours and blurs both hands are painted with.
</script>

<template>
  <defs>
    <linearGradient id="hand-skin" gradientUnits="userSpaceOnUse" x1="0" y1="230" x2="0" y2="620">
      <stop offset="0" stop-color="#e2a888" />
      <stop offset="0.3" stop-color="#dba57f" />
      <stop offset="1" stop-color="#cf9870" />
    </linearGradient>
    <linearGradient id="hand-nail" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0" stop-color="#fbe3d8" />
      <stop offset="0.45" stop-color="#f3c6b6" />
      <stop offset="1" stop-color="#d99f8b" />
    </linearGradient>
    <radialGradient id="hand-bump" cx="0.42" cy="0.36" r="0.6">
      <stop offset="0" stop-color="#ffe6cf" stop-opacity="0.85" />
      <stop offset="0.5" stop-color="#f3c7a3" stop-opacity="0.4" />
      <stop offset="1" stop-color="#f3c7a3" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="hand-dip">
      <stop offset="0" stop-color="#7a4327" stop-opacity="0.5" />
      <stop offset="1" stop-color="#7a4327" stop-opacity="0" />
    </radialGradient>
    <filter id="hand-blur" filterUnits="userSpaceOnUse" x="-100" y="0" width="1700" height="900">
      <feGaussianBlur stdDeviation="8" />
    </filter>
  </defs>
</template>
