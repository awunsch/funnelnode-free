<template>
  <div class="fb-add__backdrop" @click="emit('close')"></div>
  <div
    class="fb-add__panel fb-step-picker"
    :style="{ left: `${x}px`, top: `${y}px` }"
    role="menu"
    :aria-label="t('choose_step_type')"
    @keydown.esc="emit('close')"
  >
    <span class="fb-add__heading">{{ t('choose_step_type') }}</span>
    <button
      v-for="type in shown"
      :key="type"
      class="fb-add__item"
      :class="itemClass(type)"
      role="menuitem"
      @click="pick(type)"
    >
      <span class="fb-add__icon" :style="{ background: colorsSoft[type], color: colors[type] }">
        <i :class="['ti', icons[type]]" aria-hidden="true"></i>
      </span>
      <span class="fb-add__text">
        <span class="fb-add__label">{{ labels[type] }}</span>
        <span class="fb-add__desc">{{ descriptions[type] }}</span>
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  STEP_LABELS,
  STEP_ICONS,
  STEP_COLORS,
  STEP_COLORS_SOFT,
  STEP_DESCRIPTIONS,
} from '../stepConfig'
import { t } from '../i18n'
import type { StepType } from '../types'
import { isProStep, openProUpsell } from '../stepConfig'
import { isPro, isProBuild, manageUrl } from '../edition'
import FbProBadge from '../../pro/builder/components/ui/FbProBadge.vue'

const props = defineProps<{
  x: number
  y: number
  types: StepType[]
}>()

const emit = defineEmits<{ select: [StepType]; close: [] }>()

const labels = STEP_LABELS
const icons = STEP_ICONS
const colors = STEP_COLORS
const colorsSoft = STEP_COLORS_SOFT
const descriptions = STEP_DESCRIPTIONS

const shown = computed(() => props.types.filter((type) => __FB_PRO__ || !isProStep(type)))
const itemClass = (type: any): string => (__FB_PRO__ && locked(type) ? 'is-pro-only' : '')
const locked = (type: StepType): boolean => __FB_PRO__ && !isPro && isProStep(type)

function pick(type: StepType): void {
  if (locked(type)) {
    openProUpsell(manageUrl)
    emit('close')
    return
  }
  emit('select', type)
}
</script>
