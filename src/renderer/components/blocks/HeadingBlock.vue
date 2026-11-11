<template>
  <p
    :class="isPrimary ? 'wpfb-step-heading' : 'wpfb-block-heading'"
    role="heading"
    :aria-level="isPrimary ? 2 : 3"
    :tabindex="isPrimary ? -1 : undefined"
    v-html="html"
  ></p>
</template>

<script setup>
import { computed, inject } from 'vue'
import { resolveRich } from '../../stores/funnel'

const props = defineProps({ block: { type: Object, required: true } })

const store = inject('wpfbStore')
const primaryHeadingId = inject('wpfbPrimaryHeadingId', null)

const isPrimary = computed(() => props.block.id === primaryHeadingId?.value)
const html = computed(() => resolveRich(props.block.text || '', store))
</script>

<style scoped>
.wpfb-step-heading,
.wpfb-block-heading {
  margin: 0;
  outline: none;
  font-family: var(--wpfb-font-family-heading);
  font-weight: var(--wpfb-heading-weight);
  color: var(--wpfb-color-text);
  line-height: 1.25;
}

.wpfb-step-heading { font-size: var(--wpfb-text-h2); }
.wpfb-block-heading { font-size: var(--wpfb-text-h3); }
</style>
