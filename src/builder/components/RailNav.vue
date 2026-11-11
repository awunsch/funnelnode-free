<template>
  <aside class="fb-rail">
    <div class="fb-rail__brand">
      <img v-if="brandLogo" class="fb-rail__logo" :src="brandLogo" alt="FunnelNode" />
      <template v-else>FunnelNode</template>
      <a
        v-if="!isProBuild"
        class="fb-rail__edition is-free"
        :href="upgradeUrl"
        :title="t('edition_free_title')"
      >{{ t('edition_free') }}</a>
      <a
        v-else-if="!isPro"
        class="fb-rail__edition is-lapsed"
        :href="manageUrl"
        :title="t('edition_lapsed_title')"
      >{{ t('pro_badge') }} <i class="ti ti-alert-triangle" aria-hidden="true"></i></a>
      <span v-else class="fb-rail__edition is-pro">{{ t('pro_badge') }}</span>
    </div>

    <a class="fb-rail__item" :class="{ 'is-active': active === 'funnels' }" :href="nav.funnels">
      <i class="ti ti-list-details" aria-hidden="true"></i>{{ t('rail_funnels') }}
    </a>
    <a
      class="fb-rail__item"
      :class="{ 'is-active': active === 'submissions' }"
      :href="nav.submissions"
      data-tour="rail-submissions"
    >
      <i class="ti ti-inbox" aria-hidden="true"></i>{{ t('rail_submissions') }}
    </a>
    <a
      class="fb-rail__item"
      :class="{ 'is-active': active === 'settings' }"
      :href="nav.settings"
      data-tour="rail-settings"
    >
      <i class="ti ti-settings" aria-hidden="true"></i>{{ t('rail_settings') }}
    </a>

    <span class="fb-rail__spacer"></span>

    <a v-if="!isProBuild" class="fb-rail__upsell" :href="upgradeUrl">
      <span class="fb-rail__upsell-title"><i class="ti ti-sparkles" aria-hidden="true"></i>{{ t('upsell_title') }}</span>
      <span class="fb-rail__upsell-text">{{ t('upsell_text') }}</span>
      <span class="fb-rail__upsell-cta">{{ t('upsell_cta') }} <i class="ti ti-arrow-right" aria-hidden="true"></i></span>
    </a>

    <a class="fb-rail__item" :href="nav.docs || 'https://docs.funnelnode.io'" target="_blank" rel="noopener">
      <i class="ti ti-book-2" aria-hidden="true"></i>{{ t('rail_docs') }}
      <i class="ti ti-external-link fb-rail__ext" aria-hidden="true"></i>
    </a>

    <div v-if="version" class="fb-rail__version">{{ tf('rail_version', version) }}</div>
  </aside>
</template>

<script setup lang="ts">
import { t, tf } from '../i18n'
import { isPro, isProBuild, manageUrl, upgradeUrl } from '../edition'

defineProps<{ active: 'funnels' | 'submissions' | 'settings' }>()

const nav = window.wpfbBuilder?.nav ?? { funnels: '#', submissions: '#', settings: '#', docs: '' }
const brandLogo = window.wpfbBuilder?.brandLogo ?? ''
const version = window.wpfbBuilder?.version ?? ''
</script>
