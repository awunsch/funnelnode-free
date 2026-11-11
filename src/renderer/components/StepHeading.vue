<template>
  <div class="wpfb-heading">
    <p ref="headingRef" role="heading" aria-level="2" tabindex="-1" class="wpfb-step-heading" v-html="title"></p>
    <p v-if="sub" class="wpfb-heading__sub" v-html="sub"></p>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  title: { type: String, default: '' },
  sub: { type: String, default: '' },
})

const headingRef = ref(null)
</script>

<style scoped>
.wpfb-heading {
  display: grid;
  gap: 8px;
}

.wpfb-step-heading {
  margin: 0;
  outline: none;
  font-family: var(--wpfb-font-family-heading);
  font-size: var(--wpfb-text-h2);
  font-weight: var(--wpfb-heading-weight);
  color: var(--wpfb-color-text);
  line-height: 1.25;
}

.wpfb-heading__sub {
  margin: 0;
  font-size: var(--wpfb-text-base);
  color: var(--wpfb-color-text-muted);
  line-height: var(--wpfb-line-height);
}
</style>
