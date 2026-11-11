<template>
  <svg
    v-if="points.length"
    :width="width"
    :height="height"
    :viewBox="`0 0 ${width} ${height}`"
    aria-hidden="true"
    class="fb-sparkline"
  >
    <path :d="areaPath" :fill="color" opacity="0.1" />
    <path
      :d="linePath"
      fill="none"
      :stroke="color"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <circle :cx="points[points.length - 1][0]" :cy="points[points.length - 1][1]" r="2.5" :fill="color" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ data: number[]; width?: number; height?: number; color?: string }>(),
  { width: 120, height: 32, color: 'var(--fb-primary)' }
)

const points = computed<Array<[number, number]>>(() => {
  if (props.data.length < 2) return []
  const max = Math.max(...props.data)
  const min = Math.min(...props.data)
  const range = max - min || 1
  return props.data.map((v, i) => [
    (i / (props.data.length - 1)) * (props.width - 4) + 2,
    props.height - 3 - ((v - min) / range) * (props.height - 8),
  ])
})

const linePath = computed(() =>
  points.value.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
)

const areaPath = computed(() => {
  const pts = points.value
  if (!pts.length) return ''
  return (
    linePath.value +
    ` L${pts[pts.length - 1][0].toFixed(1)},${props.height} L${pts[0][0].toFixed(1)},${props.height} Z`
  )
})
</script>

<style scoped>
.fb-sparkline { display: block; }
</style>
