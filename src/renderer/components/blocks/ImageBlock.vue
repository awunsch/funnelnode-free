<template>
  <figure v-if="src" class="wpfb-image" :class="`is-${block.size || 'full'}`">
    <img :src="src" :alt="block.alt || ''" loading="lazy" />
    <figcaption v-if="caption" class="wpfb-image__caption" v-html="caption"></figcaption>
  </figure>
</template>

<script setup>
import { computed, inject } from 'vue'
import { resolveRich } from '../../stores/funnel'
import { safeUrl } from '../../url'

const props = defineProps({ block: { type: Object, required: true } })

const store = inject('wpfbStore')

const src = computed(() => safeUrl(props.block.url))
const caption = computed(() => resolveRich(props.block.caption || '', store))
</script>

<style scoped>
.wpfb-image {
  margin: 0;
  display: grid;
  gap: 6px;
  width: 100%;
}

.wpfb-image img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  border-radius: var(--wpfb-field-radius);
}

.wpfb-image.is-full img { width: 100%; }
.wpfb-image.is-medium { max-width: 60%; }
.wpfb-image.is-small { max-width: 320px; }

.wpfb-image__caption {
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-text-muted);
}
</style>
