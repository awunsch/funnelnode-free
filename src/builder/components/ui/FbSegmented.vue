<template>
  <div class="fb-seg" role="group" :aria-label="ariaLabel">
    <button
      v-for="o in normalized"
      :key="o.value"
      type="button"
      class="fb-seg__item"
      :class="{ 'is-active': o.value === modelValue }"
      :aria-pressed="o.value === modelValue"
      @click="$emit('update:modelValue', o.value)"
    >
      <i v-if="o.icon" :class="['ti', o.icon]" aria-hidden="true"></i>
      {{ o.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type Option = string | { label: string; value: string; icon?: string }

const props = defineProps<{ modelValue: string; options: Option[]; ariaLabel?: string }>()
defineEmits<{ 'update:modelValue': [string] }>()

const normalized = computed(() =>
  props.options.map((o) => (typeof o === 'string' ? { label: o, value: o } : o))
)
</script>

<style scoped>
.fb-seg {
  display: flex;
  gap: 2px;
  padding: 2px;
  background: var(--fb-surface-2);
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-md);
}

.fb-seg__item {
  flex: 1 1 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 6px 8px;
  border: none;
  background: none;
  border-radius: var(--fb-radius-sm);
  cursor: pointer;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-sm);
  color: var(--fb-ink-2);
  white-space: nowrap;
  transition: background var(--fb-dur-fast) var(--fb-ease), color var(--fb-dur-fast) var(--fb-ease);
}

.fb-seg__item:hover:not(.is-active) { color: var(--fb-ink); }

.fb-seg__item.is-active {
  background: var(--fb-surface);
  color: var(--fb-ink);
  font-weight: var(--fb-weight-semibold);
  box-shadow: var(--fb-shadow-sm);
}

.fb-seg__item:focus-visible {
  outline: none;
  box-shadow: var(--fb-focus-ring);
}
</style>
