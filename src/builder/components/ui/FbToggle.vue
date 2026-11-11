<template>
  <div class="fb-toggle" :class="{ 'is-disabled': disabled }">
    <span class="fb-toggle__text">
      <span class="fb-toggle__label">{{ label }}</span>
      <span v-if="description" class="fb-toggle__desc">{{ description }}</span>
    </span>
    <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :aria-label="label"
      :disabled="disabled"
      class="fb-toggle__switch"
      :class="{ 'is-on': modelValue }"
      @click="$emit('update:modelValue', !modelValue)"
    >
      <span class="fb-toggle__knob"></span>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: boolean; label: string; description?: string; disabled?: boolean }>()
defineEmits<{ 'update:modelValue': [boolean] }>()
</script>

<style scoped>
.fb-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.fb-toggle.is-disabled { opacity: 0.55; }

.fb-toggle__text { display: grid; gap: 2px; min-width: 0; }
.fb-toggle__label { font-size: var(--fb-text-sm); color: var(--fb-ink); }
.fb-toggle__desc { font-size: var(--fb-text-xs); color: var(--fb-ink-3); line-height: 1.4; }

.fb-toggle__switch {
  flex: none;
  width: 38px;
  height: 22px;
  border-radius: var(--fb-radius-full);
  border: none;
  background: var(--fb-line-strong);
  cursor: pointer;
  padding: 0;
  position: relative;
  transition: background var(--fb-dur-base) var(--fb-ease);
}

.fb-toggle__switch.is-on { background: var(--fb-primary); }
.fb-toggle__switch:disabled { cursor: not-allowed; }

.fb-toggle__switch:focus-visible {
  outline: none;
  box-shadow: var(--fb-focus-ring);
}

.fb-toggle__knob {
  position: absolute;
  top: 3px;
  inset-inline-start: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: var(--fb-shadow-sm);
  transition: transform var(--fb-dur-base) var(--fb-ease-out);
}

.fb-toggle__switch.is-on .fb-toggle__knob { transform: translateX(16px); }
</style>
