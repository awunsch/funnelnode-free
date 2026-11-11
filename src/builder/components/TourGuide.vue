<template>
  <Teleport to="body">
    <div class="fb-tour" role="dialog" :aria-label="step?.title">
      <div class="fb-tour__shield" @click="dismiss"></div>
      <div v-if="rect" class="fb-tour__spot" :style="spotStyle"></div>

      <div v-if="step" ref="popEl" class="fb-tour__popover" :style="popStyle">
        <button type="button" class="fb-tour__close" :aria-label="t('tour_close')" @click="dismiss">
          <i class="ti ti-x" aria-hidden="true"></i>
        </button>
        <span class="fb-tour__counter">{{ tf('step_counter', index + 1, steps.length) }}</span>
        <h4 class="fb-tour__title">{{ step.title }}</h4>
        <p class="fb-tour__text">{{ step.text }}</p>
        <div class="fb-tour__actions">
          <FbButton v-if="index > 0" variant="ghost" size="sm" @click="go(-1)">{{ t('back') }}</FbButton>
          <span class="fb-tour__spacer"></span>
          <FbButton v-if="step.cta" variant="primary" size="sm" icon="ti-plus" @click="emit('cta')">
            {{ step.cta }}
          </FbButton>
          <FbButton v-else-if="isLast" variant="primary" size="sm" icon="ti-check" @click="finish">
            {{ t('tour_done') }}
          </FbButton>
          <FbButton v-else variant="primary" size="sm" icon="ti-arrow-right" @click="go(1)">
            {{ t('next') }}
          </FbButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { t, tf } from '../i18n'
import FbButton from './ui/FbButton.vue'
import type { TourStep } from '../tours'

const props = defineProps<{ steps: TourStep[] }>()
const emit = defineEmits<{ finish: []; dismiss: []; cta: [] }>()

const index = ref(-1)
const rect = ref<DOMRect | null>(null)
const popEl = ref<HTMLElement | null>(null)
const popSize = ref({ w: 320, h: 200 })

const step = computed(() => props.steps[index.value] ?? null)
const isLast = computed(() => index.value === props.steps.length - 1)

function resolvable(s: TourStep): HTMLElement | null | false {
  if (!s.target) {
    return null
  }
  const el = document.querySelector<HTMLElement>(s.target)
  return el && el.getClientRects().length > 0 ? el : false
}

function measure(): void {
  const s = step.value
  if (!s) {
    return
  }
  const el = resolvable(s)
  rect.value = el ? el.getBoundingClientRect() : null
  void nextTick(() => {
    if (popEl.value) {
      popSize.value = { w: popEl.value.offsetWidth, h: popEl.value.offsetHeight }
    }
  })
}

function go(dir: 1 | -1): void {
  let next = index.value + dir
  while (next >= 0 && next < props.steps.length && false === resolvable(props.steps[next])) {
    next += dir
  }
  if (next < 0) {
    return
  }
  if (next >= props.steps.length) {
    finish()
    return
  }
  index.value = next
  const el = resolvable(props.steps[next])
  if (el) {
    el.scrollIntoView({ block: 'center', behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }
  measure()
  window.setTimeout(measure, 350)
}

function finish(): void {
  emit('finish')
}

function dismiss(): void {
  emit('dismiss')
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const spotStyle = computed(() => {
  const r = rect.value
  if (!r) {
    return {}
  }
  const pad = 6
  return {
    top: `${r.top - pad}px`,
    left: `${r.left - pad}px`,
    width: `${r.width + pad * 2}px`,
    height: `${r.height + pad * 2}px`,
  }
})

const popStyle = computed(() => {
  const r = rect.value
  if (!r) {
    return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
  }
  const vw = window.innerWidth
  const vh = window.innerHeight
  const { w, h } = popSize.value
  const gap = 12
  const margin = 12

  const clampX = (x: number): number => Math.min(Math.max(margin, x), vw - w - margin)
  const clampY = (y: number): number => Math.min(Math.max(margin, y), vh - h - margin)
  const fits = (top: number, left: number): boolean =>
    top >= margin && left >= margin && top + h <= vh - margin && left + w <= vw - margin

  const candidates: Record<string, { top: number; left: number }> = {
    bottom: { top: r.bottom + gap, left: clampX(r.left) },
    top: { top: r.top - gap - h, left: clampX(r.left) },
    right: { top: clampY(r.top), left: r.right + gap },
    left: { top: clampY(r.top), left: r.left - gap - w },
  }
  const order = [step.value?.placement ?? 'bottom', 'bottom', 'top', 'right', 'left']
  for (const key of order) {
    const c = candidates[key]
    if (c && fits(c.top, c.left)) {
      return { top: `${c.top}px`, left: `${c.left}px` }
    }
  }

  return { top: `${clampY(r.top + 16)}px`, left: `${clampX(r.left + 16)}px` }
})

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    dismiss()
  } else if (event.key === 'ArrowRight') {
    go(1)
  } else if (event.key === 'ArrowLeft') {
    go(-1)
  }
}

function onResize(): void {
  measure()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', onResize)
  go(1)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', onResize)
})
</script>
