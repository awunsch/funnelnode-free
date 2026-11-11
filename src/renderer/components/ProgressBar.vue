<template>
  <div class="wpfb-progress">
    <div :class="showLabel ? 'wpfb-progress__label' : 'wpfb-visually-hidden'">{{ labelText }}</div>

    <div
      v-if="style === 'dots'"
      class="wpfb-progress__dots"
      role="progressbar"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :aria-valuenow="pct"
    >
      <span
        v-for="i in total"
        :key="i"
        class="wpfb-progress__dot"
        :class="{ 'is-done': i <= current }"
      ></span>
    </div>

    <div
      v-else
      class="wpfb-progress__track"
      role="progressbar"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :aria-valuenow="pct"
    >
      <div class="wpfb-progress__fill" :style="{ width: `${pct}%` }"></div>
    </div>
  </div>
</template>

<script setup>
import { computed, inject } from 'vue'

const props = defineProps({
  current: { type: Number, default: 1 },
  total: { type: Number, default: 5 },
  showLabel: { type: Boolean, default: true },
})

const labels = inject('wpfbLabels')
const config = inject('wpfbConfig')

const style = computed(() =>
  props.showLabel ? config?.settings?.theme?.progress_style || 'bar' : 'bar'
)

const pct = computed(() => Math.min(100, Math.round((props.current / Math.max(props.total, 1)) * 100)))
const labelText = computed(() => labels('step_of', props.current, props.total))
</script>

<style scoped>
.wpfb-progress {
  font-family: var(--wpfb-font-family-base);
}

.wpfb-progress__label {
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-text-muted);
  margin-bottom: var(--wpfb-space-xs);
}

.wpfb-progress__track {
  height: 6px;
  border-radius: 999px;
  background: var(--wpfb-color-border);
  overflow: hidden;
}

.wpfb-progress__fill {
  height: 100%;
  border-radius: 999px;
  background: var(--wpfb-color-primary);
  transition: width var(--wpfb-transition);
}

.wpfb-progress__dots {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wpfb-progress__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--wpfb-color-border);
  transition: background var(--wpfb-transition), transform var(--wpfb-transition);
}

.wpfb-progress__dot.is-done {
  background: var(--wpfb-color-primary);
}

@media (prefers-reduced-motion: reduce) {
  .wpfb-progress__dot,
  .wpfb-progress__fill {
    transition: none;
  }
}
</style>
