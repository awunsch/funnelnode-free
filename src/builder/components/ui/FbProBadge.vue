<template>
  <span class="fb-pro-badge">{{ t('pro_badge') }}</span>
</template>

<script setup lang="ts">
import { t } from '../../i18n'
</script>

<style scoped>
.fb-pro-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: var(--fb-radius-full);
  background: var(--fb-primary-soft);
  border: 1px solid var(--fb-primary-border);
  color: var(--fb-primary);
  font-size: 11px;
  font-weight: var(--fb-weight-semibold);
  line-height: 1.5;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
</style>
