<template>
  <div class="wpfb-step wpfb-step--processing">
    <div class="wpfb-processing" aria-busy="true" aria-live="polite">
      <div class="wpfb-processing__label" v-html="rTitle"></div>
      <div v-if="rSub" class="wpfb-processing__sub" v-html="rSub"></div>

      <svg v-if="variant === 'spinner'" aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" class="wpfb-processing__spinner">
        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--wpfb-color-border)" stroke-width="4" />
        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--wpfb-color-primary)" stroke-width="4" stroke-linecap="round" stroke-dasharray="40 200" />
      </svg>

      <div v-else-if="variant === 'dots'" class="wpfb-processing__dots" aria-hidden="true">
        <span v-for="i in 3" :key="i" :style="{ animationDelay: `${(i - 1) * 0.15}s` }"></span>
      </div>

      <div v-else-if="variant === 'steps'" class="wpfb-processing__steps">
        <div
          v-for="(step, i) in stepList"
          :key="step.id || i"
          class="wpfb-processing__step"
          :class="{ 'is-done': i < activeStep, 'is-active': i === activeStep }"
          :style="{ '--wpfb-step-index': i }"
        >
          <span
            v-if="i < stepList.length - 1"
            class="wpfb-processing__rail"
            :class="{ 'is-filled': i < activeStep }"
            aria-hidden="true"
          ></span>
          <span aria-hidden="true" class="wpfb-processing__badge">
            <svg v-if="i === activeStep" class="wpfb-processing__arc" viewBox="0 0 22 22">
              <circle cx="11" cy="11" r="7.5" fill="none" stroke="currentColor" opacity="0.3" stroke-width="2.5" />
              <circle cx="11" cy="11" r="7.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="13 34" />
            </svg>
            <svg v-else-if="i < activeStep" class="wpfb-processing__checkmark" viewBox="0 0 22 22">
              <path d="M6.5 11.5l3.2 3.2 6-6.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="wpfb-processing__label-text">{{ step.label || step }}</span>
        </div>
      </div>

      <template v-else>
        <div class="wpfb-processing__track" role="progressbar" :aria-valuenow="progress" :aria-valuemin="0" :aria-valuemax="100">
          <div class="wpfb-processing__fill" :style="{ width: `${progress}%` }"></div>
        </div>
        <div class="wpfb-processing__pct">{{ progress }} %</div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { resolveRich } from '../../stores/funnel'

const props = defineProps({
  node: { type: Object, required: true },
})

const store = inject('wpfbStore')

const cfg = computed(() => props.node.data?.config ?? {})
const rTitle = computed(() => resolveRich(cfg.value.headline || '', store))
const rSub = computed(() => resolveRich(cfg.value.subtext || '', store))
const variant = computed(() => cfg.value.animation || 'progress')
const stepList = computed(() => (Array.isArray(cfg.value.steps) && cfg.value.steps.length ? cfg.value.steps : []))

const progress = ref(0)
const activeStep = ref(0)

let timers = []

onMounted(() => {
  const duration = Math.max(1, Number(cfg.value.duration) || 3) * 1000
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduced) {
    progress.value = 100
    timers.push(window.setTimeout(() => store.next(props.node.id), Math.min(duration, 1200)))
    return
  }

  const tick = 50
  const stepPct = 100 / (duration / tick)
  timers.push(
    window.setInterval(() => {
      progress.value = Math.min(100, Math.round(progress.value + stepPct))
    }, tick)
  )

  if (stepList.value.length) {
    const per = duration / stepList.value.length
    stepList.value.forEach((_, i) => {
      timers.push(window.setTimeout(() => (activeStep.value = i), per * i))
    })
    timers.push(
      window.setTimeout(() => (activeStep.value = stepList.value.length), Math.max(0, duration - 350))
    )
  }

  timers.push(window.setTimeout(() => store.next(props.node.id), duration))
})

onBeforeUnmount(() => {
  timers.forEach((t) => {
    window.clearTimeout(t)
    window.clearInterval(t)
  })
  timers = []
})
</script>

<style scoped>
.wpfb-step--processing { padding: var(--wpfb-space-lg) 0; }

.wpfb-processing {
  font-family: var(--wpfb-font-family-base);
  display: grid;
  gap: 16px;
  justify-items: center;
  text-align: center;
}

.wpfb-processing__label {
  font-size: var(--wpfb-text-h3);
  font-weight: var(--wpfb-heading-weight);
  color: var(--wpfb-color-text);
  line-height: 1.35;
}

.wpfb-processing__sub {
  font-size: var(--wpfb-text-base);
  color: var(--wpfb-color-text-muted);
}

@keyframes wpfbSpin { to { transform: rotate(360deg); } }
@keyframes wpfbPulse {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

.wpfb-processing__spinner { animation: wpfbSpin 900ms linear infinite; }

.wpfb-processing__dots { display: flex; gap: 8px; }

.wpfb-processing__dots span {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: var(--wpfb-color-primary);
  animation: wpfbPulse 1.2s ease-in-out infinite;
}

.wpfb-processing__steps {
  display: grid;
  justify-items: start;
  text-align: start;
}

@keyframes wpfbRowIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

.wpfb-processing__step {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 14px;
  font-size: var(--wpfb-text-base);
  color: var(--wpfb-color-text-muted);
  transition: color var(--wpfb-transition);
  animation: wpfbRowIn 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: calc(var(--wpfb-step-index, 0) * 60ms);
}

.wpfb-processing__step:last-child { padding-bottom: 0; }

.wpfb-processing__step.is-done,
.wpfb-processing__step.is-active { color: var(--wpfb-color-text); }

.wpfb-processing__rail {
  position: absolute;
  inset-inline-start: 10px;
  top: 24px;
  bottom: 2px;
  width: 2px;
  border-radius: 999px;
  background: var(--wpfb-color-border);
  overflow: hidden;
}

.wpfb-processing__rail::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--wpfb-color-success);
  transform: scaleY(0);
  transform-origin: top;
  transition: transform var(--wpfb-transition);
}

.wpfb-processing__rail.is-filled::after { transform: scaleY(1); }

.wpfb-processing__badge {
  width: 22px;
  height: 22px;
  flex: none;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--wpfb-color-border);
  color: var(--wpfb-color-button-text);
  transition: background var(--wpfb-transition);
  position: relative;
  z-index: 1;
}

.wpfb-processing__step.is-done .wpfb-processing__badge { background: var(--wpfb-color-success); }
.wpfb-processing__step.is-active .wpfb-processing__badge { background: var(--wpfb-color-primary); }

.wpfb-processing__arc {
  width: 22px;
  height: 22px;
  animation: wpfbSpin 900ms linear infinite;
}

@keyframes wpfbCheckDraw { to { stroke-dashoffset: 0; } }

.wpfb-processing__checkmark {
  width: 14px;
  height: 14px;
}

.wpfb-processing__checkmark path {
  stroke-dasharray: 16;
  stroke-dashoffset: 16;
  animation: wpfbCheckDraw 220ms cubic-bezier(0.16, 1, 0.3, 1) 120ms forwards;
}

.wpfb-processing__track {
  width: 100%;
  max-width: 320px;
  height: 8px;
  border-radius: 999px;
  background: var(--wpfb-color-border);
  overflow: hidden;
}

.wpfb-processing__fill {
  height: 100%;
  background: var(--wpfb-color-primary);
  border-radius: 999px;
  transition: width 100ms linear;
}

.wpfb-processing__pct {
  font-size: var(--wpfb-text-sm);
  color: var(--wpfb-color-text-muted);
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  .wpfb-processing__spinner,
  .wpfb-processing__dots span,
  .wpfb-processing__arc,
  .wpfb-processing__step { animation: none; }

  .wpfb-processing__checkmark path {
    animation: none;
    stroke-dashoffset: 0;
  }

  .wpfb-processing__rail::after { transition: none; }
}
</style>
