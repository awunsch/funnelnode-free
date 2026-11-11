<template>
  <span class="fb-badge" :class="`fb-badge--${kind}`">{{ label }}</span>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{ label: string; kind?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' }>(),
  { kind: 'neutral' }
)
</script>

<style scoped>
.fb-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: var(--fb-radius-full);
  font-size: var(--fb-text-xs);
  font-weight: var(--fb-weight-medium);
  line-height: 1.5;
  white-space: nowrap;
}

.fb-badge--neutral { background: var(--fb-surface-2); color: var(--fb-ink-2); border: 1px solid var(--fb-line); }
.fb-badge--success { background: var(--fb-success-soft); color: var(--fb-success); }
.fb-badge--warning { background: var(--fb-warning-soft); color: var(--fb-warning); }
.fb-badge--danger { background: var(--fb-error-soft); color: var(--fb-error); }
.fb-badge--info { background: var(--fb-info-soft); color: var(--fb-info); }
</style>
