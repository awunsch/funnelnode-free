<template>
  <FbToggle
    :model-value="config.trust_enabled === true"
    :label="t('show_trust')"
    :description="t('show_trust_hint')"
    @update:model-value="(v) => (config.trust_enabled = v)"
  />
  <template v-if="config.trust_enabled === true">
    <div class="field"><label>{{ t('trust_text_label') }}</label><FbInput v-model="config.trust_text" /></div>
    <div class="field">
      <label>{{ t('display_icon') }}</label>
      <FbIconPicker :model-value="config.trust_icon ?? 'ti-shield-check'" @update:model-value="(v) => (config.trust_icon = v)" />
    </div>
    <div class="field"><label>{{ t('link_label_label') }}</label><FbInput v-model="config.link_label" /></div>
    <div class="field">
      <label>{{ t('link_target') }}</label>
      <FbSegmented
        :model-value="config.link_type || 'privacy'"
        :options="linkTypeOptions"
        :aria-label="t('link_target')"
        @update:model-value="(v) => (config.link_type = v)"
      />
    </div>
    <div v-if="config.link_type === 'custom'" class="field">
      <label>{{ t('link_url_label') }}</label>
      <FbInput v-model="config.link_url" placeholder="https://…" />
    </div>
    <p v-else class="hint">{{ t('privacy_link_hint') }}</p>
  </template>
</template>

<script setup lang="ts">
import { t } from '../i18n'
import FbToggle from './ui/FbToggle.vue'
import FbInput from './ui/FbInput.vue'
import FbSegmented from './ui/FbSegmented.vue'
import FbIconPicker from './ui/FbIconPicker.vue'

defineProps<{ config: Record<string, any> }>()

const linkTypeOptions = [
  { label: t('link_custom'), value: 'custom' },
  { label: t('link_privacy'), value: 'privacy' },
]
</script>
