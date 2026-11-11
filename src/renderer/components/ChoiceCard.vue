<template>
  <button
    type="button"
    class="wpfb-choice"
    :class="{ 'is-selected': selected, 'has-image': !!image }"
    :aria-pressed="selected"
  >
    <img
      v-if="image"
      :src="image"
      :alt="imageAlt"
      class="wpfb-choice__image"
      :class="{ 'wpfb-choice__image--svg': isSvg }"
    />
    <span class="wpfb-choice__row">
      <span v-if="icon && !image" aria-hidden="true" class="wpfb-choice__icon">
        <i :class="['ti', icon]"></i>
      </span>
      <span class="wpfb-choice__text">
        <span class="wpfb-choice__label">{{ label }}</span>
        <span v-if="description" class="wpfb-choice__desc">{{ description }}</span>
      </span>
      <span aria-hidden="true" class="wpfb-choice__mark" :class="{ 'is-multi': multi }">{{ selected ? '✓' : '' }}</span>
    </span>
  </button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, default: '' },
  description: { type: String, default: '' },
  icon: { type: String, default: '' },
  image: { type: String, default: '' },
  imageAlt: { type: String, default: '' },
  selected: { type: Boolean, default: false },
  multi: { type: Boolean, default: false },
})

const isSvg = computed(() => /\.svg(\?|#|$)/i.test(props.image))
</script>

<style scoped>
.wpfb-choice {
  font-family: var(--wpfb-font-family-base);
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  text-align: start;
  background: var(--wpfb-color-surface);
  border: var(--wpfb-field-border-width) solid
    color-mix(in srgb, var(--wpfb-color-primary) 30%, var(--wpfb-color-border));
  border-radius: var(--wpfb-field-radius);
  padding: 14px 16px;
  overflow: hidden;
  cursor: pointer;
  transition: border-color var(--wpfb-transition), background var(--wpfb-transition);
}

.wpfb-choice.has-image {
  flex-direction: column;
  align-items: stretch;
  padding: 0 0 14px;
  aspect-ratio: 1 / 1;
}

.wpfb-choice:hover { box-shadow: 0 0 0 1px var(--wpfb-color-primary); }

.wpfb-choice.is-selected {
  border-color: var(--wpfb-color-primary);
  background: color-mix(in srgb, var(--wpfb-color-primary) 6%, var(--wpfb-color-surface));
  box-shadow: 0 0 0 2px var(--wpfb-color-primary);
}

.wpfb-choice:focus-visible {
  outline: var(--wpfb-focus-ring-width) solid
    color-mix(in srgb, var(--wpfb-focus-ring-color) 45%, transparent);
  outline-offset: 2px;
}

.wpfb-choice__image {
  width: 100%;
  flex: 1;
  min-height: 0;
  object-fit: cover;
  display: block;
}

.wpfb-choice__image--svg {
  object-fit: contain;
  padding: 10%;
  box-sizing: border-box;
}

.wpfb-choice__row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  width: 100%;
  box-sizing: border-box;
}

.wpfb-choice.has-image .wpfb-choice__row {
  padding: 14px 16px 0;
  flex: none;
}

@media (max-width: 860px) {
  .wpfb-choice.has-image .wpfb-choice__mark {
    display: none;
  }
}

.wpfb-choice__icon {
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--wpfb-color-primary) 10%, var(--wpfb-color-surface));
  color: var(--wpfb-color-primary);
  font-size: 20px;
}

.wpfb-choice__text {
  flex: 1;
  min-width: 0;
}

.wpfb-choice__label {
  display: block;
  font-size: var(--wpfb-text-base);
  font-weight: 600;
  color: var(--wpfb-color-text);
  line-height: 1.4;
}

.wpfb-choice__desc {
  display: block;
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-text-muted);
  line-height: 1.5;
}

.wpfb-choice__mark {
  width: 22px;
  height: 22px;
  flex: none;
  border-radius: 999px;
  border: 2px solid var(--wpfb-color-border);
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--wpfb-color-button-text);
  font-size: 13px;
  font-weight: 700;
  transition: all var(--wpfb-transition);
}

.wpfb-choice__mark.is-multi { border-radius: 6px; }

.wpfb-choice.is-selected .wpfb-choice__mark {
  border-color: var(--wpfb-color-primary);
  background: var(--wpfb-color-primary);
}
</style>
