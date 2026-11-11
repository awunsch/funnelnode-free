<template>
  <div class="wpfb-step wpfb-step--center">
    <VideoBlock v-if="hasVideo" :video="cfg.video" :fallback-poster="cfg.image_url || ''" />
    <img v-else-if="cfg.image_url" :src="cfg.image_url" alt="" class="wpfb-welcome__image" />
    <StepHeading :title="rTitle" :sub="rSub" />
    <FunnelButton variant="primary" class="wpfb-cta" @click="store.next(node.id)">
      {{ cfg.button_text || labels('next') }}
    </FunnelButton>
    <TrustBadge
      v-if="cfg.trust_enabled !== false"
      :privacy-url="trustLinkUrl"
      :text="cfg.trust_text || ''"
      :icon="cfg.trust_icon"
      :link-label="cfg.link_label"
    />
  </div>
</template>

<script setup>
import { computed, inject } from 'vue'
import StepHeading from '../StepHeading.vue'
import FunnelButton from '../FunnelButton.vue'
import TrustBadge from '../TrustBadge.vue'
import VideoBlockPro from '../../../pro/renderer/components/VideoBlock.vue'
import { proActive } from '../../edition'
import { resolveRich } from '../../stores/funnel'

const props = defineProps({
  node: { type: Object, required: true },
})

const store = inject('wpfbStore')
const labels = inject('wpfbLabels')
const config = inject('wpfbConfig')
const VideoBlock = __FB_PRO__ ? VideoBlockPro : null

const cfg = computed(() => props.node.data?.config ?? {})
const rTitle = computed(() => resolveRich(cfg.value.headline || '', store))
const rSub = computed(() => resolveRich(cfg.value.subtext || '', store))
const privacyUrl = computed(() => config.settings?.privacy?.privacy_url || '')

const hasVideo = computed(() => {
  const video = cfg.value.video
  if (!VideoBlock || !proActive(config)) {
    return false
  }
  return !!video && video.type && video.type !== 'none' && !!video.url
})

const trustLinkUrl = computed(() =>
  cfg.value.link_type === 'custom' ? cfg.value.link_url || '' : privacyUrl.value
)
</script>

<style scoped>
.wpfb-welcome__image {
  width: 100%;
  max-height: 220px;
  object-fit: cover;
  border-radius: var(--wpfb-field-radius);
  display: block;
}
</style>
