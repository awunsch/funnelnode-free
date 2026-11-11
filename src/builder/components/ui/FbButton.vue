<template>
  <button
    type="button"
    class="fb-btn"
    :class="[`fb-btn--${variant}`, `fb-btn--${size}`, { 'is-icon': iconOnly }]"
    :disabled="disabled || loading"
  >
    <i v-if="loading" class="ti ti-loader-2 fb-btn__spin" aria-hidden="true"></i>
    <i v-else-if="icon" :class="['ti', icon]" aria-hidden="true"></i>
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    size?: 'sm' | 'md'
    icon?: string
    loading?: boolean
    disabled?: boolean
  }>(),
  { variant: 'secondary', size: 'md' }
)

const slots = useSlots()
const iconOnly = computed(() => !slots.default && !!props.icon)
</script>

<style scoped>
.fb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--fb-font-ui);
  font-weight: var(--fb-weight-medium);
  line-height: 1;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: var(--fb-radius-md);
  cursor: pointer;
  transition: background var(--fb-dur-fast) var(--fb-ease),
    border-color var(--fb-dur-fast) var(--fb-ease), color var(--fb-dur-fast) var(--fb-ease);
}

.fb-btn:focus-visible {
  outline: none;
  box-shadow: var(--fb-focus-ring);
}

.fb-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.fb-btn:active:not(:disabled) { transform: scale(0.98); }

.fb-btn .ti { font-size: 1.15em; }

.fb-btn--md { padding: 8px 14px; font-size: var(--fb-text-base); }
.fb-btn--sm { padding: 6px 11px; font-size: var(--fb-text-sm); }
.fb-btn--md.is-icon { padding: 8px; width: 36px; height: 36px; }
.fb-btn--sm.is-icon { padding: 6px; width: 32px; height: 32px; }

.fb-btn--primary { background: var(--fb-primary); color: #fff; }
.fb-btn--primary:hover:not(:disabled) { background: var(--fb-primary-hover); }

.fb-btn--secondary {
  background: var(--fb-surface);
  color: var(--fb-ink-2);
  border-color: var(--fb-line-strong);
}
.fb-btn--secondary:hover:not(:disabled) {
  background: var(--fb-surface-2);
  border-color: var(--fb-ink-3);
  color: var(--fb-ink);
}

.fb-btn--ghost { background: none; color: var(--fb-ink-2); }
.fb-btn--ghost:hover:not(:disabled) { background: var(--fb-surface-2); color: var(--fb-ink); }

.fb-btn--danger { background: none; color: var(--fb-error); }
.fb-btn--danger:hover:not(:disabled) { background: var(--fb-error-soft); }

.fb-btn__spin { animation: fb-btn-spin 0.9s linear infinite; }
@keyframes fb-btn-spin { to { transform: rotate(360deg); } }
</style>
