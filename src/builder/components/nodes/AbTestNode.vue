<template>
  <div
    class="fb-node fb-node--abtest"
    :class="{ selected }"
    :style="{ '--acc': accent, '--acc-soft': accentSoft }"
  >
    <Handle
      v-for="h in UNIVERSAL_HANDLES"
      :id="h.id"
      :key="h.id"
      type="source"
      :position="h.position"
      class="fb-uhandle"
      :class="{ 'fb-uhandle--hidden': !abVisibleHandles.has(h.id) }"
    />

    <div class="fb-node__head">
      <span class="fb-node__icon"><i :class="['ti', icon]" aria-hidden="true"></i></span>
      <span class="fb-node__type">{{ typeLabel }}</span>
    </div>

    <div class="fb-node__body">
      <div class="fb-node__title">{{ title }}</div>
      <div class="fb-node__preview">{{ t('abtest_node_hint') }}</div>
    </div>

    <ul class="fb-node__options">
      <li v-for="v in variants" :key="v.id" class="fb-node__option">
        <span class="opt-label">{{ v.label || t('abtest_variant') }}</span>
        <span class="ab-weight">{{ v.weight }} %</span>
        <Handle
          :id="v.id"
          type="source"
          :position="Position.Right"
          class="opt-handle"
          :class="{ 'fb-uhandle--plus': !usedHandles.has(v.id) }"
          @click="onHandleClick(v.id, $event)"
        />
      </li>
    </ul>

    <NodeToolbar :node-id="id" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { STEP_LABELS, STEP_COLORS, STEP_COLORS_SOFT, STEP_ICONS } from '../../stepConfig'
import { t } from '../../i18n'
import { UNIVERSAL_HANDLES, useUniversalHandles } from '../../composables/useUniversalHandles'
import { useUiStore } from '../../stores/ui'
import NodeToolbar from './NodeToolbar.vue'

const props = defineProps<{ id: string; data: Record<string, any>; selected?: boolean }>()

const { usedHandles, connecting } = useUniversalHandles(props.id, 'abtest')
const ui = useUiStore()

function onHandleClick(handleId: string, event: MouseEvent): void {
  event.stopPropagation()
  ui.openStepPicker({
    clientX: event.clientX,
    clientY: event.clientY,
    context: { mode: 'handle', source: props.id, sourceHandle: handleId },
  })
}

const abVisibleHandles = computed<Set<string>>(() => {
  if (connecting.value) {
    return new Set(UNIVERSAL_HANDLES.map((h) => h.id))
  }
  return new Set([...usedHandles.value].filter((id) => id.startsWith('out-')))
})

const typeLabel = STEP_LABELS.abtest
const accent = STEP_COLORS.abtest
const accentSoft = STEP_COLORS_SOFT.abtest
const icon = STEP_ICONS.abtest

const title = computed(() => props.data?.label || STEP_LABELS.abtest)
const variants = computed(() =>
  Array.isArray(props.data?.config?.variants) ? props.data.config.variants : []
)
</script>
