<template>
  <p v-if="grace" class="fb-notice-warning">
    <i class="ti ti-alert-triangle" aria-hidden="true"></i>
    <span>
      {{ tf('license_grace_notice', String(graceDaysLeft)) }}
      <a :href="manageUrl">{{ t('license_manage') }}</a>
    </span>
  </p>
  <p v-else-if="lapsed" class="fb-notice-warning">
    <i class="ti ti-alert-triangle" aria-hidden="true"></i>
    <span>
      {{ t('license_inactive_notice') }}
      <a :href="manageUrl">{{ t('license_manage') }}</a>
    </span>
  </p>
</template>

<script setup lang="ts">
import { t, tf } from '../i18n'
import { isPro, isProBuild, inGrace, graceDaysLeft, manageUrl } from '../edition'

const grace = isProBuild && inGrace
const lapsed = isProBuild && !isPro && !inGrace
</script>
