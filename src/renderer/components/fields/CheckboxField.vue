<template>
  <div class="wpfb-check">
    <label :for="id" class="wpfb-check__label">
      <span class="wpfb-check__box-wrap">
        <input
          :id="id"
          type="checkbox"
          class="wpfb-check__input"
          :checked="modelValue"
          :required="required"
          :aria-invalid="!!error"
          :aria-describedby="error ? `${id}-error` : undefined"
          @change="$emit('update:modelValue', $event.target.checked)"
        />
        <span aria-hidden="true" class="wpfb-check__box" :class="{ 'is-checked': modelValue, 'is-error': error }">
          {{ modelValue ? '✓' : '' }}
        </span>
      </span>
      <span class="wpfb-check__text">
        <slot>{{ label }}</slot><span v-if="required" aria-hidden="true" class="wpfb-check__req"> *</span>
      </span>
    </label>
    <span v-if="error" :id="`${id}-error`" role="alert" class="wpfb-check__error">{{ error }}</span>
  </div>
</template>

<script setup>
defineProps({
  id: { type: String, required: true },
  label: { type: String, default: '' },
  modelValue: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
.wpfb-check {
  font-family: var(--wpfb-font-family-base);
  display: grid;
  gap: 6px;
}

.wpfb-check__label {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
}

.wpfb-check__box-wrap {
  position: relative;
  flex: none;
  margin-top: 1px;
}

.wpfb-check__input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: inherit;
  margin: 0;
}

.wpfb-check__box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 2px solid var(--wpfb-color-border);
  background: var(--wpfb-field-background);
  color: var(--wpfb-color-button-text);
  font-size: 13px;
  font-weight: 700;
  transition: all var(--wpfb-transition);
}

.wpfb-check__box.is-checked {
  border-color: var(--wpfb-color-primary);
  background: var(--wpfb-color-primary);
}

.wpfb-check__box.is-error { border-color: var(--wpfb-color-error); }

.wpfb-check__input:focus-visible + .wpfb-check__box {
  box-shadow: 0 0 0 var(--wpfb-focus-ring-width)
    color-mix(in srgb, var(--wpfb-focus-ring-color) 35%, transparent);
}

.wpfb-check__text {
  font-size: var(--wpfb-checkbox-font-size);
  color: var(--wpfb-color-text);
  line-height: 1.5;
}

.wpfb-check__req { color: var(--wpfb-color-error); }

.wpfb-check__error {
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-error);
  padding-inline-start: 34px;
}
</style>
