<template>
  <div class="wpfb-spacer" :class="`is-${block.size || 'md'}`" aria-hidden="true"></div>
</template>

<script setup>
defineProps({ block: { type: Object, required: true } })
</script>

<style scoped>
.wpfb-spacer.is-sm { height: var(--wpfb-space-xs); }
.wpfb-spacer.is-md { height: var(--wpfb-space-sm); }
.wpfb-spacer.is-lg { height: var(--wpfb-space-lg); }
.wpfb-spacer.is-xl { height: var(--wpfb-space-xl); }
</style>
