<template>
  <FunnelButton
    v-if="visible"
    :variant="block.variant === 'secondary' ? 'secondary' : 'primary'"
    :class="[`wpfb-btn-${action}`, { 'wpfb-cta': !fullWidth }]"
    :full-width="fullWidth"
    :href="action === 'url' ? href : undefined"
    :target="action === 'url' ? target : undefined"
    @click="onClick"
  >
    {{ label }}
  </FunnelButton>
</template>

<script setup>
import { computed, inject, unref } from 'vue'
import FunnelButton from '../FunnelButton.vue'
import { resolvePlaceholders } from '../../stores/funnel'
import { safeUrl } from '../../url'

const props = defineProps({ block: { type: Object, required: true } })

const store = inject('wpfbStore')
const labels = inject('wpfbLabels')
const ctx = inject('wpfbResultCtx', { hasNext: false })

const action = computed(() => props.block.action || 'next')
const fullWidth = computed(() => props.block.full_width === true)

const href = computed(() => safeUrl(props.block.url))
const target = computed(() => (props.block.target === '_blank' ? '_blank' : '_self'))

const label = computed(
  () => resolvePlaceholders(props.block.label || '', store, false) || defaultLabel.value
)

const defaultLabel = computed(() =>
  action.value === 'restart' ? labels('restart') : labels('next')
)

const visible = computed(() => {
  if (action.value === 'next') {
    return unref(ctx.hasNext) === true
  }
  if (action.value === 'url') {
    return !!href.value
  }
  return true
})

function onClick() {
  if (action.value === 'next') {
    store.next(ctx.node?.id)
  } else if (action.value === 'restart') {
    store.restart()
  }
}
</script>
