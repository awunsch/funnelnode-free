<template>
  <div class="wpfb-result__blocks">
    <p
      v-if="!primaryHeadingId"
      class="wpfb-step-heading wpfb-visually-hidden"
      role="heading"
      aria-level="2"
      tabindex="-1"
    >{{ fallbackTitle }}</p>

    <div
      v-for="block in visible"
      :key="block.id"
      class="wpfb-block"
      :class="[
        `wpfb-block--${block.type}`,
        `wpfb-block--${alignOf(block)}`,
        boxOf(block) !== 'none' ? `is-${boxOf(block)}` : '',
      ]"
    >
      <component :is="components[block.type]" :block="block" />
    </div>
  </div>
</template>

<script setup>
import { computed, inject, provide, toRef } from 'vue'
import HeadingBlock from './blocks/HeadingBlock.vue'
import TextBlock from './blocks/TextBlock.vue'
import DividerBlock from './blocks/DividerBlock.vue'
import SpacerBlock from './blocks/SpacerBlock.vue'
import StatBlock from '../../pro/renderer/components/blocks/StatBlock.vue'
import IconListBlock from './blocks/IconListBlock.vue'
import ButtonBlock from './blocks/ButtonBlock.vue'
import QuoteBlock from '../../pro/renderer/components/blocks/QuoteBlock.vue'
import LogosBlock from '../../pro/renderer/components/blocks/LogosBlock.vue'
import ImageBlock from './blocks/ImageBlock.vue'
import { alignDefault } from '../../shared/result-blocks.js'
import { richToPlain } from '../rich'
import { resolveRich } from '../stores/funnel'
import { proActive } from '../edition'

const COMPONENTS = {
  heading: HeadingBlock,
  text: TextBlock,
  divider: DividerBlock,
  spacer: SpacerBlock,
  iconlist: IconListBlock,
  button: ButtonBlock,
  image: ImageBlock,
}

const PRO_COMPONENTS = __FB_PRO__ ? { stat: StatBlock, quote: QuoteBlock, logos: LogosBlock } : {}

const props = defineProps({
  blocks: { type: Array, default: () => [] },
  node: { type: Object, required: true },
  hasNext: { type: Boolean, default: false },
})

const store = inject('wpfbStore')
const config = inject('wpfbConfig')
const components = proActive(config) ? { ...COMPONENTS, ...PRO_COMPONENTS } : COMPONENTS

const visible = computed(() => props.blocks.filter((block) => block && components[block.type]))

const primaryHeadingId = computed(() => {
  const headings = visible.value.filter(
    (block) => block.type === 'heading' && String(block.text || '').trim()
  )
  return (headings.find((block) => block.level === 'h2') ?? headings[0])?.id ?? ''
})

provide('wpfbPrimaryHeadingId', primaryHeadingId)
provide('wpfbResultCtx', { node: props.node, hasNext: toRef(props, 'hasNext') })

const fallbackTitle = computed(() => {
  const lead = visible.value.find(
    (block) => (block.type === 'text' || typeof block.value === 'string') && (block.text || block.value)
  )
  const raw = lead ? richToPlain(resolveRich(lead.text || lead.value || '', store)) : ''
  const text = raw.trim() || props.node?.data?.label || ''
  return text.length > 80 ? `${text.slice(0, 80)}…` : text
})

function alignOf(block) {
  const align = block.align
  return align === 'start' || align === 'center' || align === 'end' ? align : alignDefault(block.type)
}

function boxOf(block) {
  return block.boxed === 'outline' || block.boxed === 'filled' ? block.boxed : 'none'
}
</script>

<style scoped>
.wpfb-result__blocks {
  display: grid;
  gap: var(--wpfb-space-md);
  width: 100%;
  max-width: var(--wpfb-result-width);
  margin-inline: auto;
}

.wpfb-block {
  display: grid;
}

.wpfb-block--start { text-align: start; justify-items: start; }
.wpfb-block--center { text-align: center; justify-items: center; justify-content: center; }
.wpfb-block--end { text-align: end; justify-items: end; }

.wpfb-block--text > *,
.wpfb-block--quote > *,
.wpfb-block--iconlist > * {
  max-width: var(--wpfb-measure);
}

.wpfb-block--center > * { margin-inline: auto; }

.wpfb-block.is-outline,
.wpfb-block.is-filled {
  padding: var(--wpfb-space-md);
  border-radius: var(--wpfb-card-radius);
}

.wpfb-block.is-outline {
  border: 1px solid var(--wpfb-color-border);
}

.wpfb-block.is-filled {
  background: color-mix(in srgb, var(--wpfb-color-text) 4%, transparent);
}
</style>
