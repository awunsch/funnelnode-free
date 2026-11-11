<template>
  <p class="wpfb-text" :class="{ 'wpfb-text--small': isSmall }" v-html="html"></p>
</template>

<script setup>
import { computed, inject } from 'vue'
import { resolveRich } from '../../stores/funnel'

const props = defineProps({ block: { type: Object, required: true } })

const store = inject('wpfbStore')

const isSmall = computed(() => props.block.variant === 'small')
const html = computed(() => resolveRich(props.block.text || '', store))
</script>

<style scoped>
.wpfb-text {
  margin: 0;
  font-size: var(--wpfb-text-base);
  color: var(--wpfb-color-text);
  line-height: var(--wpfb-line-height);
}

.wpfb-text--small {
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-text-muted);
}

.wpfb-text--small :deep(strong) { color: var(--wpfb-color-text); }
</style>
