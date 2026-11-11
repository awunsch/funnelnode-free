<template>
  <div class="field">
    <label>{{ t('available_placeholders') }}</label>
    <div class="wpfb-ph">
      <button
        v-for="p in items"
        :key="p.ph"
        type="button"
        class="wpfb-ph__badge"
        :class="{ 'is-optional': p.optional }"
        :title="p.optional ? t('ph_optional_warn') : p.ph"
        @mousedown.prevent="pick(p)"
      >
        <i :class="['ti', p.icon]" aria-hidden="true"></i>{{ p.label }}
      </button>
    </div>

    <div v-if="pending" class="wpfb-ph__ask">
      <label :for="askId">{{ tf('ph_fallback_label', pending.label) }}</label>
      <div class="wpfb-ph__askrow">
        <FbInput
          :id="askId"
          v-model="fallback"
          :placeholder="t('ph_fallback_placeholder')"
          @keydown.enter.prevent="confirm"
          @keydown.esc.prevent="cancel"
        />
        <FbButton variant="primary" size="sm" @mousedown.prevent="confirm">{{ t('insert') }}</FbButton>
        <FbButton variant="ghost" size="sm" @mousedown.prevent="cancel">{{ t('cancel') }}</FbButton>
      </div>
      <p class="hint">{{ fallback.trim() ? tf('ph_fallback_hint', fallback.trim()) : t('ph_fallback_empty_hint') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { t, tf } from '../i18n'
import FbButton from './ui/FbButton.vue'
import FbInput from './ui/FbInput.vue'

interface Item { ph: string; label: string; icon: string; optional?: boolean }

defineProps<{ items: Item[] }>()
const emit = defineEmits<{ insert: [string] }>()

const askId = `wpfb-ph-${Math.random().toString(36).slice(2, 8)}`
const pending = ref<Item | null>(null)
const fallback = ref('')

function pick(item: Item): void {
  if (!item.optional) {
    emit('insert', item.ph)
    return
  }
  pending.value = item
  fallback.value = ''
  nextTick(() => document.getElementById(askId)?.focus())
}

function confirm(): void {
  const item = pending.value
  if (!item) {
    return
  }
  const clean = fallback.value.trim().replace(/[{}|]/g, '')
  emit('insert', clean ? `${item.ph.slice(0, -1)}|${clean}}` : item.ph)
  cancel()
}

function cancel(): void {
  pending.value = null
  fallback.value = ''
}
</script>
