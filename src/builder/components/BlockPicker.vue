<template>
  <div class="fb-add__backdrop" @click="emit('close')"></div>
  <div
    ref="panel"
    class="fb-add__panel fb-block-picker"
    :style="{ left: `${pos.x}px`, top: `${pos.y}px` }"
    role="menu"
    :aria-label="t('choose_block_type')"
    @keydown.esc="emit('close')"
  >
    <span class="fb-add__heading">{{ t('choose_block_type') }}</span>
    <button
      v-for="type in shown"
      :key="type"
      class="fb-add__item"
      :class="itemClass(type)"
      role="menuitem"
      @click="pick(type)"
    >
      <span class="fb-add__icon">
        <i :class="['ti', BLOCK_ICONS[type]]" aria-hidden="true"></i>
      </span>
      <span class="fb-add__text">
        <span class="fb-add__label">{{ BLOCK_LABELS[type] }}</span>
        <span class="fb-add__desc">{{ BLOCK_DESCRIPTIONS[type] }}</span>
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { BLOCK_TYPES } from '../../shared/result-blocks.js'
import { BLOCK_LABELS, BLOCK_ICONS, BLOCK_DESCRIPTIONS, PRO_BLOCK_TYPES } from '../blockConfig'
import { t } from '../i18n'
import { isPro, isProBuild, manageUrl } from '../edition'
import { openProUpsell } from '../stepConfig'
import FbProBadge from '../../pro/builder/components/ui/FbProBadge.vue'

const props = defineProps<{ x: number; y: number }>()
const emit = defineEmits<{ (e: 'select', type: string): void; (e: 'close'): void }>()

const MARGIN = 8

const shown = BLOCK_TYPES.filter((type: string) => __FB_PRO__ || !PRO_BLOCK_TYPES.has(type))
const itemClass = (type: any): string => (__FB_PRO__ && locked(type) ? 'is-pro-only' : '')
const locked = (type: string): boolean => __FB_PRO__ && !isPro && PRO_BLOCK_TYPES.has(type)

function pick(type: string): void {
  if (locked(type)) {
    openProUpsell(manageUrl)
    emit('close')
    return
  }
  emit('select', type)
}

const panel = ref<HTMLElement | null>(null)
const pos = ref({ x: props.x, y: props.y })

onMounted(() => {
  const el = panel.value
  if (!el) {
    return
  }
  const { width, height } = el.getBoundingClientRect()
  pos.value = {
    x: Math.max(MARGIN, Math.min(props.x, window.innerWidth - width - MARGIN)),
    y: Math.max(MARGIN, Math.min(props.y, window.innerHeight - height - MARGIN)),
  }
  el.focus?.()
})
</script>

<style scoped>
.fb-block-picker {
  position: fixed;
  z-index: 60;
  max-height: min(70vh, 520px);
  overflow-y: auto;
}

.fb-block-picker .fb-add__icon {
  background: var(--fb-surface-2);
  color: var(--fb-ink-2);
}
</style>
