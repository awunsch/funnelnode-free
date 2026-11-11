<template>
  <div class="kpi">
    <div class="kpi__label">{{ label }}</div>
    <div class="kpi__row">
      <span class="kpi__value">{{ value }}</span>
      <span v-if="delta" class="kpi__delta" :class="deltaDirection">
        <i
          v-if="deltaDirection"
          class="ti"
          :class="deltaDirection === 'up' ? 'ti-trending-up' : 'ti-trending-down'"
          aria-hidden="true"
        ></i
        >{{ delta }}
      </span>
      <span v-if="trend && trend.length > 1" class="kpi__trend">
        <Sparkline :data="trend" />
      </span>
    </div>
    <div v-if="hint" class="kpi__hint">{{ hint }}</div>
  </div>
</template>

<script setup lang="ts">
import Sparkline from './Sparkline.vue'

defineProps<{
  label: string
  value: string
  delta?: string
  deltaDirection?: 'up' | 'down' | ''
  trend?: number[]
  hint?: string
}>()
</script>

<style scoped>
.kpi {
  background: var(--fb-surface);
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-lg);
  box-shadow: var(--fb-shadow-sm);
  padding: 16px;
  display: grid;
  gap: 8px;
  align-content: start;
}

.kpi__label {
  font-size: var(--fb-text-sm);
  color: var(--fb-ink-3);
  font-weight: 500;
}

.kpi__row {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.kpi__value {
  font-size: var(--fb-text-2xl);
  font-weight: var(--fb-weight-bold);
  color: var(--fb-ink);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.kpi__delta {
  font-size: var(--fb-text-sm);
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding-bottom: 2px;
  color: var(--fb-ink-3);
}

.kpi__delta.up { color: var(--fb-success); }
.kpi__delta.down { color: var(--fb-error, #c0392b); }

.kpi__trend { margin-inline-start: auto; }

.kpi__hint {
  font-size: var(--fb-text-xs);
  color: var(--fb-ink-3);
}
</style>
