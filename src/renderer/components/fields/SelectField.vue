<template>
  <FieldShell :id="id" :label="label" :required="required" :error="error" :hint="hint" :show-optional="showOptional">
    <select
      :id="id"
      class="wpfb-select"
      :class="{ 'is-error': error, 'is-empty': !modelValue }"
      :value="modelValue ?? ''"
      :required="required"
      :aria-invalid="!!error"
      :aria-describedby="error ? `${id}-error` : undefined"
      @change="$emit('update:modelValue', $event.target.value)"
    >
      <option value="" disabled>{{ placeholder || labels('choose') }}</option>
      <option v-for="opt in options" :key="opt" :value="opt">{{ opt }}</option>
    </select>
  </FieldShell>
</template>

<script setup>
import { inject } from 'vue'
import FieldShell from './FieldShell.vue'

defineProps({
  id: { type: String, required: true },
  label: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '' },
  modelValue: { type: String, default: '' },
  required: { type: Boolean, default: false },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  showOptional: { type: Boolean, default: false },
})

defineEmits(['update:modelValue'])

const labels = inject('wpfbLabels')
</script>

<style scoped>
.wpfb-select {
  font-family: var(--wpfb-font-family-base);
  font-size: var(--wpfb-text-base);
  line-height: 1.4;
  color: var(--wpfb-field-text);
  background: var(--wpfb-field-background);
  border: var(--wpfb-field-border-width) solid var(--wpfb-color-border);
  border-radius: var(--wpfb-field-radius);
  padding: 12px 38px 12px 14px;
  min-height: 44px;
  width: 100%;
  box-sizing: border-box;
  outline: none;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M6 9l6 6l6-6'/></svg>");
  background-repeat: no-repeat;
  background-position: right 12px center;
  transition: border-color var(--wpfb-transition), box-shadow var(--wpfb-transition);
}

.wpfb-select.is-empty { color: var(--wpfb-focus-ring-color); }
.wpfb-select.is-error { border-color: var(--wpfb-color-error); }

.wpfb-select:focus {
  border-color: var(--wpfb-focus-ring-color);
  box-shadow: 0 0 0 var(--wpfb-focus-ring-width)
    color-mix(in srgb, var(--wpfb-focus-ring-color) 30%, transparent);
}
</style>
