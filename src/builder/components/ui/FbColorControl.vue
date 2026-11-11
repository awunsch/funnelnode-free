<template>
  <div class="fbc">
    <label v-if="label" class="fbc__label">{{ label }}</label>
    <div class="fbc__row">
      <input
        type="color"
        class="fbc__swatch"
        :value="validColor || fallback"
        :aria-label="label || t('branding_primary')"
        @input="onPick"
      />
      <FbInput
        :model-value="modelValue"
        :placeholder="fallback"
        @update:model-value="(v: string) => $emit('update:modelValue', v)"
      />
      <span
        v-if="ratio !== null"
        class="fbc__ratio"
        :class="ratio >= 4.5 ? 'is-ok' : 'is-warn'"
        :title="t('contrast_hint')"
      >
        <i class="ti" :class="ratio >= 4.5 ? 'ti-circle-check' : 'ti-alert-triangle'" aria-hidden="true"></i>
        {{ displayRatio }}:1
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { t } from '../../i18n'
import { contrastRatio } from '../../composables/useContrast'
import FbInput from './FbInput.vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    contrastAgainst?: string
    fallback?: string
  }>(),
  { label: '', contrastAgainst: '', fallback: '#4f46e5' }
)

const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()

const validColor = computed(() =>
  /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(props.modelValue.trim()) ? props.modelValue.trim() : ''
)

const ratio = computed(() => {
  if (!props.contrastAgainst || !validColor.value) return null
  return contrastRatio(validColor.value, props.contrastAgainst)
})

const displayRatio = computed(() =>
  ratio.value === null ? '' : (Math.floor(ratio.value * 10) / 10).toFixed(1)
)

function onPick(event: Event): void {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<style scoped>
.fbc {
  display: grid;
  gap: 6px;
}

.fbc__label {
  font-size: var(--fb-text-sm);
  font-weight: 500;
  color: var(--fb-ink-2);
}

.fbc__row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.fbc__row > :nth-child(2) {
  flex: 1;
  min-width: 0;
}

.fbc__swatch {
  width: 36px;
  height: 32px;
  padding: 2px;
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-sm);
  background: var(--fb-surface);
  cursor: pointer;
  flex: none;
}

.fbc__ratio {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--fb-text-xs);
  font-family: var(--fb-font-mono);
  flex: none;
}

.fbc__ratio.is-ok { color: var(--fb-success); }
.fbc__ratio.is-warn { color: var(--fb-warning); }
</style>
