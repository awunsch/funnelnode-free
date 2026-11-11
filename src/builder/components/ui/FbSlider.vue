<template>
  <div class="fbs">
    <div v-if="label" class="fbs__head">
      <label class="fbs__label">{{ label }}</label>
      <span class="fbs__value">{{ modelValue }}{{ unit }}</span>
    </div>
    <input
      type="range"
      class="fbs__range"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      :aria-label="label"
      @input="onInput"
    />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: number
    min?: number
    max?: number
    step?: number
    unit?: string
    label?: string
  }>(),
  { min: 0, max: 100, step: 1, unit: '', label: '' }
)

const emit = defineEmits<{ (e: 'update:modelValue', value: number): void }>()

function onInput(event: Event): void {
  emit('update:modelValue', Number((event.target as HTMLInputElement).value))
}
</script>

<style scoped>
.fbs {
  display: grid;
  gap: 6px;
}

.fbs__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fbs__label {
  font-size: var(--fb-text-sm);
  font-weight: 500;
  color: var(--fb-ink-2);
}

.fbs__value {
  font-size: var(--fb-text-xs);
  font-family: var(--fb-font-mono);
  color: var(--fb-ink-3);
}

.fbs__range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: var(--fb-line);
  outline: none;
  cursor: pointer;
}

.fbs__range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--fb-primary);
  border: 2px solid var(--fb-surface);
  box-shadow: var(--fb-shadow-sm);
  cursor: grab;
}

.fbs__range::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--fb-primary);
  border: 2px solid var(--fb-surface);
  box-shadow: var(--fb-shadow-sm);
  cursor: grab;
}

.fbs__range:focus-visible {
  box-shadow: 0 0 0 3px var(--fb-primary-soft);
}
</style>
