<template>
  <FieldShell :id="id" :label="label" :required="required" :error="error" :hint="hint" :show-optional="showOptional">
    <textarea
      v-if="type === 'textarea'"
      :id="id"
      class="wpfb-input wpfb-input--area"
      :class="{ 'is-error': error }"
      :rows="rows"
      :placeholder="placeholder"
      :value="modelValue"
      :required="required"
      :autocomplete="autocompleteAttr"
      :aria-invalid="!!error"
      :aria-describedby="describedBy"
      @input="onInput"
    ></textarea>
    <input
      v-else
      :id="id"
      class="wpfb-input"
      :class="{ 'is-error': error }"
      :type="htmlType"
      :inputmode="inputMode"
      :pattern="digits ? '[0-9]*' : undefined"
      :maxlength="digits && maxLength > 0 ? maxLength : undefined"
      :autocomplete="autocompleteAttr"
      :placeholder="placeholder"
      :value="modelValue"
      :required="required"
      :aria-invalid="!!error"
      :aria-describedby="describedBy"
      @input="onInput"
    />
  </FieldShell>
</template>

<script setup>
import { computed } from 'vue'
import FieldShell from './FieldShell.vue'
import { isDigitField, sanitizeDigits } from '../../../shared/field-validation.js'

const props = defineProps({
  id: { type: String, required: true },
  type: { type: String, default: 'text' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  modelValue: { type: [String, Number], default: '' },
  required: { type: Boolean, default: false },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  rows: { type: Number, default: 4 },
  showOptional: { type: Boolean, default: false },
  minLength: { type: Number, default: 0 },
  maxLength: { type: Number, default: 0 },
  autocomplete: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

const digits = computed(() =>
  isDigitField({ type: props.type, min_length: props.minLength, max_length: props.maxLength })
)

const htmlType = computed(() => {
  if (digits.value) return 'text'
  if (__FB_PRO__ && props.type === 'phone') return 'tel'
  if (props.type === 'date') return 'date'
  if (props.type === 'number') return 'number'
  if (props.type === 'email') return 'email'
  return 'text'
})

const inputMode = computed(() => {
  if (__FB_PRO__ && props.type === 'phone') return 'tel'
  if (digits.value) return 'numeric'
  if (props.type === 'number') return 'decimal'
  return undefined
})

const autocompleteAttr = computed(
  () => props.autocomplete || (props.type === 'email' ? 'email' : undefined)
)

function onInput(event) {
  const el = event.target
  if (!digits.value) {
    emit('update:modelValue', el.value)
    return
  }
  const raw = el.value
  const clean = sanitizeDigits(raw, props.maxLength)
  if (clean !== raw) {
    const pos = el.selectionStart ?? raw.length
    const caret = Math.min(sanitizeDigits(raw.slice(0, pos), 0).length, clean.length)
    el.value = clean
    try {
      el.setSelectionRange(caret, caret)
    } catch (e) {
    }
  }
  emit('update:modelValue', clean)
}

const describedBy = computed(() =>
  props.error ? `${props.id}-error` : props.hint ? `${props.id}-hint` : undefined
)
</script>

<style scoped>
.wpfb-input[type='number']::-webkit-inner-spin-button,
.wpfb-input[type='number']::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.wpfb-input[type='number'] {
  -moz-appearance: textfield;
  appearance: textfield;
}

.wpfb-input {
  font-family: var(--wpfb-font-family-base);
  font-size: var(--wpfb-text-base);
  line-height: 1.4;
  color: var(--wpfb-field-text);
  background: var(--wpfb-field-background);
  border: var(--wpfb-field-border-width) solid var(--wpfb-color-border);
  border-radius: var(--wpfb-field-radius);
  padding: 12px 14px;
  min-height: 44px;
  width: 100%;
  box-sizing: border-box;
  outline: none;
  transition: border-color var(--wpfb-transition), box-shadow var(--wpfb-transition);
}

.wpfb-input--area { resize: vertical; }

.wpfb-input.is-error { border-color: var(--wpfb-color-error); }

.wpfb-input:focus {
  border-color: var(--wpfb-focus-ring-color);
  box-shadow: 0 0 0 var(--wpfb-focus-ring-width)
    color-mix(in srgb, var(--wpfb-focus-ring-color) 30%, transparent);
}

.wpfb-input.is-error:focus {
  border-color: var(--wpfb-color-error);
  box-shadow: 0 0 0 var(--wpfb-focus-ring-width)
    color-mix(in srgb, var(--wpfb-color-error) 30%, transparent);
}
</style>
