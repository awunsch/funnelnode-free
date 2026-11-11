<template>
  <div class="fb-select">
    <select
      class="fb-select__native"
      :value="modelValue"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-for="o in normalized" :key="o.value" :value="o.value" :disabled="o.disabled">{{ o.label }}</option>
    </select>
    <i class="ti ti-chevron-down fb-select__chevron" aria-hidden="true"></i>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type Option = string | { label: string; value: string; disabled?: boolean }

const props = defineProps<{ modelValue: string; options: Option[] }>()
defineEmits<{ 'update:modelValue': [string] }>()

const normalized = computed(() =>
  props.options.map((o) => (typeof o === 'string' ? { label: o, value: o, disabled: false } : o))
)
</script>

<style scoped>
.fb-select { position: relative; width: 100%; }

.fb-select__native {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  appearance: none;
  -webkit-appearance: none;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-base);
  color: var(--fb-ink);
  background: var(--fb-surface);
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-md);
  padding: 8px 32px 8px 10px;
  line-height: 1.4;
  cursor: pointer;
  transition: border-color var(--fb-dur-fast) var(--fb-ease), box-shadow var(--fb-dur-fast) var(--fb-ease);
}

.fb-select__native:focus {
  outline: none;
  border-color: var(--fb-primary);
  box-shadow: var(--fb-focus-ring);
}

.fb-select__chevron {
  position: absolute;
  inset-inline-end: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--fb-ink-3);
  font-size: 15px;
  pointer-events: none;
}
</style>
