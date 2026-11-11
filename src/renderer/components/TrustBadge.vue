<template>
  <div class="wpfb-trust">
    <i v-if="iconClass" :class="['ti', iconClass]" class="wpfb-trust__icon" aria-hidden="true"></i>
    <span>
      {{ text || labels('trust') }}<template v-if="safeHref && linkText">
        ·
        <a :href="safeHref" target="_blank" rel="noopener">{{ linkText }}</a>
      </template>
    </span>
  </div>
</template>

<script setup>
import { computed, inject } from 'vue'
import { safeUrl } from '../url'

const props = defineProps({
  privacyUrl: { type: String, default: '' },
  text: { type: String, default: '' },
  icon: { type: String, default: undefined },
  linkLabel: { type: String, default: undefined },
})

const labels = inject('wpfbLabels')

const iconClass = computed(() => (props.icon === '' ? '' : props.icon || 'ti-shield-check'))
const linkText = computed(() => (props.linkLabel === '' ? '' : props.linkLabel || labels('privacy')))
const safeHref = computed(() => safeUrl(props.privacyUrl))
</script>

<style scoped>
.wpfb-trust {
  font-family: var(--wpfb-font-family-base);
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  line-height: 1.5;
}

.wpfb-trust__icon {
  flex: none;
  font-size: 16px;
  color: var(--wpfb-color-success);
}

.wpfb-trust a { color: var(--wpfb-color-primary); }
</style>
