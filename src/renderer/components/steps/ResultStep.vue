<template>
  <div class="wpfb-step wpfb-result">
    <ResultBlocks v-if="hasBlocks" :blocks="cfg.blocks" :node="node" :has-next="hasNext" />

    <template v-else>
      <StepHeading :title="headline" />
      <div v-if="body" class="wpfb-result__body" v-html="body"></div>
    </template>

    <VideoBlock v-if="hasVideo" :video="cfg.video" />

    <iframe
      v-if="showBooking"
      :src="safeBookingUrl"
      class="wpfb-result__booking"
      title="Booking"
      loading="lazy"
    ></iframe>

    <FunnelButton v-if="showAutoNext" variant="primary" class="wpfb-cta" @click="store.next(node.id)">
      {{ cfg.next_button_text || labels('next') }}
    </FunnelButton>

    <FunnelButton v-if="showAutoRestart" variant="back" @click="store.restart()">{{ labels('restart') }}</FunnelButton>
  </div>
</template>

<script setup>
import { computed, inject, onMounted } from 'vue'
import StepHeading from '../StepHeading.vue'
import FunnelButton from '../FunnelButton.vue'
import VideoBlockPro from '../../../pro/renderer/components/VideoBlock.vue'
import { proActive } from '../../edition'
import ResultBlocks from '../ResultBlocks.vue'
import { resolveRich } from '../../stores/funnel'
import { safeUrl } from '../../url'

const props = defineProps({
  node: { type: Object, required: true },
})

const store = inject('wpfbStore')
const labels = inject('wpfbLabels')
const config = inject('wpfbConfig')
const VideoBlock = __FB_PRO__ ? VideoBlockPro : null

const cfg = computed(() => props.node.data?.config ?? {})
const headline = computed(() => resolveRich(cfg.value.headline || '', store))
const body = computed(() => resolveRich(cfg.value.body || '', store))

const blockList = computed(() => (Array.isArray(cfg.value.blocks) ? cfg.value.blocks : []))
const hasBlocks = computed(() => Array.isArray(cfg.value.blocks))

const hasVideo = computed(() => {
  const video = cfg.value.video
  if (!VideoBlock || !proActive(config)) {
    return false
  }
  return !!video && video.type && video.type !== 'none' && !!video.url
})

const safeBookingUrl = computed(() => safeUrl(cfg.value.booking_url))

const showBooking = computed(
  () => __FB_PRO__ && proActive(config) && !!cfg.value.show_booking && !!safeBookingUrl.value
)

const hasNext = computed(() => store.edges.some((edge) => edge.source === props.node.id))

const hasButtonBlock = (action) =>
  blockList.value.some((block) => block?.type === 'button' && (block.action || 'next') === action)

const showAutoNext = computed(() => hasNext.value && !hasButtonBlock('next'))
const showAutoRestart = computed(
  () => cfg.value.show_restart !== false && !hasButtonBlock('restart')
)

onMounted(() => {
  const redirect = safeUrl(cfg.value.redirect_url || config.settings?.redirect_url)
  const delay = Number(cfg.value.redirect_delay) || 0
  if (redirect && delay > 0) {
    window.setTimeout(() => {
      window.location.href = redirect
    }, delay * 1000)
  }
})
</script>

<style scoped>
.wpfb-result {
  justify-items: center;
}

.wpfb-result__body {
  font-size: var(--wpfb-text-base);
  color: var(--wpfb-color-text);
  line-height: var(--wpfb-line-height);
  white-space: pre-line;
  text-align: center;
}

.wpfb-result :deep(.wpfb-heading) {
  text-align: center;
}

.wpfb-result :deep(.wpfb-result__blocks) {
  justify-self: stretch;
}

.wpfb-result__booking {
  width: 100%;
  min-height: 480px;
  border: 1px solid var(--wpfb-color-border);
  border-radius: var(--wpfb-field-radius);
}
</style>
