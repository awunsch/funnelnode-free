<template>
  <hr class="wpfb-divider" :class="[`is-${block.style || 'solid'}`, `is-${block.width || 'full'}`]" />
</template>

<script setup>
defineProps({ block: { type: Object, required: true } })
</script>

<style scoped>
.wpfb-divider {
  width: 100%;
  margin: 0;
  border: 0;
  border-top: 1px solid var(--wpfb-color-border);
}

.wpfb-divider.is-dashed { border-top-style: dashed; }
.wpfb-divider.is-short { width: 64px; }
</style>
