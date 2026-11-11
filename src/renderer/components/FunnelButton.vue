<template>
  <a
    v-if="safeHref"
    :href="safeHref"
    :target="target || undefined"
    :rel="target === '_blank' ? 'noopener noreferrer' : undefined"
    class="wpfb-btn"
    :class="[`wpfb-btn--${variant}`, { 'wpfb-btn--full': fullWidth }]"
  >
    <slot />
  </a>
  <button
    v-else
    :type="type"
    class="wpfb-btn"
    :class="[`wpfb-btn--${variant}`, { 'wpfb-btn--full': fullWidth }]"
    :disabled="disabled"
  >
    <span v-if="variant === 'back'" aria-hidden="true">←</span>
    <slot />
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { safeUrl } from '../url'

const props = defineProps({
  variant: { type: String, default: 'primary' },
  fullWidth: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  type: { type: String, default: 'button' },
  href: { type: String, default: '' },
  target: { type: String, default: '' },
})

const safeHref = computed(() => safeUrl(props.href))
</script>

<style scoped>
.wpfb-btn {
  font-family: var(--wpfb-font-family-base);
  font-size: var(--wpfb-button-font-size);
  font-weight: 600;
  line-height: 1.2;
  text-transform: var(--wpfb-button-transform, none);
  letter-spacing: var(--wpfb-button-letter-spacing, normal);
  border-radius: var(--wpfb-button-radius);
  padding: var(--wpfb-button-padding-y) var(--wpfb-button-padding-x);
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background var(--wpfb-transition), border-color var(--wpfb-transition);
}

.wpfb-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

a.wpfb-btn,
a.wpfb-btn:hover,
a.wpfb-btn:visited,
a.wpfb-btn:focus {
  text-decoration: none;
  box-sizing: border-box;
}

a.wpfb-btn--primary,
a.wpfb-btn--primary:hover,
a.wpfb-btn--primary:visited {
  color: var(--wpfb-color-button-text);
}

a.wpfb-btn--secondary,
a.wpfb-btn--secondary:visited {
  color: var(--wpfb-color-primary);
}

.wpfb-btn--full { width: 100%; }

.wpfb-btn--primary {
  background: var(--wpfb-color-primary);
  color: var(--wpfb-color-button-text);
  border: 1px solid transparent;
  box-shadow: var(--wpfb-button-shadow);
}

.wpfb-btn--primary:hover:not(:disabled) { background: var(--wpfb-color-primary-hover); }

.wpfb-btn--secondary {
  background: transparent;
  color: var(--wpfb-color-primary);
  border: 1px solid var(--wpfb-color-primary);
}

.wpfb-btn--secondary:hover:not(:disabled) {
  background: color-mix(in srgb, var(--wpfb-color-primary) 8%, transparent);
}

.wpfb-btn--back {
  background: transparent;
  color: var(--wpfb-color-text-muted);
  border: 1px solid transparent;
  box-shadow: none;
  padding: 8px 12px;
  font-weight: 500;
}

.wpfb-btn--back:hover:not(:disabled) { color: var(--wpfb-color-text); }

.wpfb-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 var(--wpfb-focus-ring-width)
    color-mix(in srgb, var(--wpfb-focus-ring-color) 40%, transparent);
}
</style>
