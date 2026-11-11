<template>
  <div class="wpfb-card">
    <ProgressBar
      v-if="store.progressVisible"
      :current="store.stepIndex"
      :total="store.stepTotal"
      :show-label="store.progressDisplay.showLabel"
    />
    <StepRouter />
    <TurnstileWidget v-if="TurnstileWidget && pro && store.turnstileNeeded" />
  </div>

  <TrustBar v-if="showTrustBar" :bar="trustBar" />
</template>

<script setup>
import { computed, inject } from 'vue'
import ProgressBar from './components/ProgressBar.vue'
import StepRouter from './components/StepRouter.vue'
import TrustBarPro from '../pro/renderer/components/TrustBar.vue'
import TurnstileWidgetPro from '../pro/renderer/components/TurnstileWidget.vue'
import { proActive } from './edition'

const store = inject('wpfbStore')
const config = inject('wpfbConfig')

const TrustBar = __FB_PRO__ ? TrustBarPro : null
const TurnstileWidget = __FB_PRO__ ? TurnstileWidgetPro : null
const pro = proActive(config)

const trustBar = computed(() => config.settings?.trust_bar ?? {})

const showTrustBar = computed(() => {
  const bar = trustBar.value
  if (!TrustBar || !pro || bar.enabled !== true || !store.currentStep) {
    return false
  }
  const type = store.currentStep.type
  switch (bar.show_on || 'welcome_form') {
    case 'welcome':
      return type === 'welcome'
    case 'welcome_form':
      return type === 'welcome' || type === 'form'
    default:
      return true
  }
})
</script>

<style scoped>
.wpfb-card {
  box-sizing: border-box;
  width: 100%;
  max-width: var(--wpfb-container-width);
  margin-inline: auto;
  background: var(--wpfb-color-surface);
  border-radius: var(--wpfb-card-radius);
  box-shadow: var(--wpfb-card-shadow);
  padding: 40px 44px;
  font-family: var(--wpfb-font-family-base);
  font-size: var(--wpfb-text-base);
  font-weight: var(--wpfb-body-weight);
  color: var(--wpfb-color-text);
  line-height: var(--wpfb-line-height);
  display: grid;
  gap: var(--wpfb-space-md);
  overflow: hidden;
}

@media (max-width: 480px) {
  .wpfb-card { padding: 24px 20px; }
}
</style>
