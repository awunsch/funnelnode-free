<template>
  <input
    class="fb-input"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{ modelValue: string; placeholder?: string; type?: string }>(),
  { type: 'text' }
)
defineEmits<{ 'update:modelValue': [string] }>()
</script>

<style scoped>
.fb-input {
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

.fb-input::placeholder { color: var(--fb-ink-3); }

.fb-input:focus {
  outline: none;
  border-color: var(--fb-primary);
  box-shadow: var(--fb-focus-ring);
}
</style>
