<template>
  <textarea
    class="fb-textarea"
    :rows="rows"
    :value="modelValue"
    :placeholder="placeholder"
    @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
  ></textarea>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{ modelValue: string; rows?: number; placeholder?: string }>(),
  { rows: 2 }
)
defineEmits<{ 'update:modelValue': [string] }>()
</script>

<style scoped>
.fb-textarea {
  width: 100%;
  box-sizing: border-box;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-base);
  color: var(--fb-ink);
  background: var(--fb-surface);
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-md);
  padding: 8px 10px;
  line-height: 1.5;
  resize: vertical;
  transition: border-color var(--fb-dur-fast) var(--fb-ease), box-shadow var(--fb-dur-fast) var(--fb-ease);
}

.fb-textarea::placeholder { color: var(--fb-ink-3); }

.fb-textarea:focus {
  outline: none;
  border-color: var(--fb-primary);
  box-shadow: var(--fb-focus-ring);
}
</style>
