<template>
  <div class="wpfb-step wpfb-step--center">
    <StepHeading v-if="rTitle || rSub" :title="rTitle" :sub="rSub" />

    <p v-if="autoRedirect && remaining > 0" class="wpfb-link__countdown" role="status">
      {{ labels('redirect_in', String(remaining)) }}
    </p>

    <FunnelButton v-if="safeHref" variant="primary" class="wpfb-cta" :href="safeHref" :target="target">
      {{ cfg.button_text || labels('next') }}
      <span v-if="target === '_blank'" aria-hidden="true">↗</span>
    </FunnelButton>
  </div>
</template>

<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import StepHeading from '../StepHeading.vue'
import FunnelButton from '../FunnelButton.vue'
import { resolveRich } from '../../stores/funnel'
import { safeUrl } from '../../url'

const props = defineProps({
  node: { type: Object, required: true },
})

const store = inject('wpfbStore')
const labels = inject('wpfbLabels')

const cfg = computed(() => props.node.data?.config ?? {})
const rTitle = computed(() => resolveRich(cfg.value.headline || '', store))
const rSub = computed(() => resolveRich(cfg.value.subtext || '', store))
const target = computed(() => (cfg.value.target === '_blank' ? '_blank' : '_self'))
const safeHref = computed(() => safeUrl(cfg.value.url))

const autoRedirect = computed(
  () => cfg.value.auto_redirect === true && target.value === '_self' && !!safeHref.value
)

const remaining = ref(Math.max(0, Number(cfg.value.redirect_delay) || 0))
let timer = null

onMounted(() => {
  if (!autoRedirect.value) {
    return
  }
  if (remaining.value <= 0) {
    window.location.href = safeHref.value
    return
  }
  timer = window.setInterval(() => {
    remaining.value -= 1
    if (remaining.value <= 0) {
      window.clearInterval(timer)
      timer = null
      window.location.href = safeHref.value
    }
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) {
    window.clearInterval(timer)
  }
})
</script>

<style scoped>
.wpfb-link__countdown {
  margin: 0;
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-text-muted);
}
</style>
