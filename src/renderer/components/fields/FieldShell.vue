<template>
  <div class="wpfb-field">
    <label v-if="label" :for="id" class="wpfb-field__label">
      {{ label }}<span v-if="required" aria-hidden="true" class="wpfb-field__req"> *</span>
      <span v-if="!required && showOptional" class="wpfb-field__optional">({{ labels('optional') }})</span>
    </label>
    <slot />
    <span v-if="hint && !error" :id="`${id}-hint`" class="wpfb-field__hint">{{ hint }}</span>
    <span v-if="error" :id="`${id}-error`" role="alert" class="wpfb-field__error">
      <span aria-hidden="true" class="wpfb-field__error-mark">!</span>{{ error }}
    </span>
  </div>
</template>

<script setup>
import { inject } from 'vue'

defineProps({
  id: { type: String, required: true },
  label: { type: String, default: '' },
  required: { type: Boolean, default: false },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  showOptional: { type: Boolean, default: false },
})

const labels = inject('wpfbLabels')
</script>

<style scoped>
.wpfb-field {
  font-family: var(--wpfb-font-family-base);
  display: grid;
  gap: 6px;
}

.wpfb-field__label {
  font-size: var(--wpfb-text-sm);
  font-weight: 600;
  color: var(--wpfb-color-text);
}

.wpfb-field__req { color: var(--wpfb-color-error); }

.wpfb-field__optional {
  font-weight: 400;
  color: var(--wpfb-color-text-muted);
  margin-inline-start: 4px;
}

.wpfb-field__hint {
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-text-muted);
  line-height: 1.5;
}

.wpfb-field__error {
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-error);
  line-height: 1.5;
  display: flex;
  gap: 6px;
}

.wpfb-field__error-mark { font-weight: 700; }
</style>
