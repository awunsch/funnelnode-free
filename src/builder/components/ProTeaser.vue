<template>
  <div class="fb-pro-teaser" :class="{ 'is-compact': compact }">
    <div class="fb-pro-teaser__head">
      <FbProBadge />
      <strong v-if="feature">{{ tf('pro_locked_title', feature) }}</strong>
    </div>
    <p class="fb-pro-teaser__text">{{ lapsed ? t('license_inactive_notice') : (text || t('pro_locked_text')) }}</p>
    <a class="fb-pro-teaser__cta" :href="lapsed ? manageUrl : upgradeUrl" target="_blank" rel="noopener">
      <i class="ti ti-sparkles" aria-hidden="true"></i>
      {{ lapsed ? t('license_manage') : t('pro_upgrade') }}
    </a>
  </div>
</template>

<script setup lang="ts">
import { t, tf } from '../i18n'
import { isProBuild, upgradeUrl, manageUrl } from '../edition'
import FbProBadge from './ui/FbProBadge.vue'

withDefaults(defineProps<{ feature?: string; text?: string; compact?: boolean }>(), {
  feature: '',
  text: '',
  compact: false,
})

const lapsed = isProBuild
</script>

<style scoped>
.fb-pro-teaser {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border: 1px dashed var(--fb-primary-border);
  border-radius: var(--fb-radius-md);
  background: var(--fb-primary-soft);
  color: var(--fb-ink-2);
  font-size: var(--fb-text-sm);
}
.fb-pro-teaser.is-compact { padding: 10px 12px; gap: 6px; }
.fb-pro-teaser__head { display: flex; align-items: center; gap: 8px; color: var(--fb-ink); }
.fb-pro-teaser__text { margin: 0; line-height: 1.5; }
.fb-pro-teaser__cta {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--fb-primary);
  font-weight: var(--fb-weight-semibold);
  text-decoration: none;
}
.fb-pro-teaser__cta:hover { text-decoration: underline; }
</style>
