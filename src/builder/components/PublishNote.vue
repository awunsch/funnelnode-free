<template>
  <div v-if="store.publishedNotice" class="fb-publish-note">
    <i class="ti ti-rocket" aria-hidden="true"></i>
    <span>{{ t('publish_note_text') }}</span>
    <code class="fb-publish-note__code">[funnelnode id={{ store.publishedNotice }}]</code>
    <FbButton
      variant="secondary"
      size="sm"
      :icon="copied ? 'ti-check' : 'ti-copy'"
      @click="copy"
    >
      {{ copied ? t('shortcode_copied') : t('copy_action') }}
    </FbButton>
    <button
      type="button"
      class="fb-publish-note__close"
      :aria-label="t('close')"
      @click="store.publishedNotice = null"
    >
      <i class="ti ti-x" aria-hidden="true"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useFunnelStore } from '../stores/funnel'
import { copyText } from '../composables/useClipboard'
import { t } from '../i18n'
import FbButton from './ui/FbButton.vue'

const store = useFunnelStore()
const copied = ref(false)

async function copy(): Promise<void> {
  await copyText(`[funnelnode id=${store.publishedNotice}]`)
  copied.value = true
  window.setTimeout(() => (copied.value = false), 1500)
}
</script>
