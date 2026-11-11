<template>
  <input
    class="fb-number"
    type="number"
    :value="zeroEmpty && !modelValue ? '' : modelValue"
    :min="min"
    :max="max"
    :step="step"
    :placeholder="placeholder"
    @input="onInput"
  />
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: number
    min?: number
    max?: number
    step?: number
    placeholder?: string
    zeroEmpty?: boolean
  }>(),
  { step: 1, placeholder: '', zeroEmpty: false }
)
const emit = defineEmits<{ 'update:modelValue': [number] }>()

function onInput(event: Event): void {
  const value = Number((event.target as HTMLInputElement).value)
  emit('update:modelValue', Number.isNaN(value) ? 0 : value)
}
</script>

<style scoped>
.fb-number {
  width: 100%;
  box-sizing: border-box;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-base);
  color: var(--fb-ink);
  background: var(--fb-surface);
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-md);
  padding: 8px 10px;
  line-height: 1.4;
  transition: border-color var(--fb-dur-fast) var(--fb-ease), box-shadow var(--fb-dur-fast) var(--fb-ease);
}

.fb-number:focus {
  outline: none;
  border-color: var(--fb-primary);
  box-shadow: var(--fb-focus-ring);
}
</style>
