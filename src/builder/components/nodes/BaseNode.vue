<template>
  <div
    class="fb-node"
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
      :class="{
        'fb-uhandle--hidden': !visibleHandles.has(h.id),
        'fb-uhandle--plus': canHaveOut && !usedHandles.has(h.id),
      }"
      @click="onHandleClick(h.id, $event)"
    />

    <div class="fb-node__head">
      <span class="fb-node__icon"><i :class="['ti', icon]" aria-hidden="true"></i></span>
      <span class="fb-node__type">{{ typeLabel }}</span>
    </div>

    <img v-if="image" :src="image" class="fb-node__image" alt="" />

    <div class="fb-node__body">
      <div class="fb-node__title">{{ title }}</div>
      <div v-if="summary" class="fb-node__preview">{{ summary }}</div>
    </div>

    <NodeToolbar :node-id="nodeId" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle, useNode } from '@vue-flow/core'
import { STEP_LABELS, STEP_COLORS, STEP_COLORS_SOFT, STEP_ICONS } from '../../stepConfig'
import { UNIVERSAL_HANDLES, useUniversalHandles } from '../../composables/useUniversalHandles'
import { useUiStore } from '../../stores/ui'
import NodeToolbar from './NodeToolbar.vue'
import type { StepType } from '../../types'

const props = withDefaults(
  defineProps<{
    type: StepType
    title: string
    summary: string
    selected?: boolean
    image?: string
  }>(),
  { image: '' }
)

const { id: nodeId } = useNode()
const { visibleHandles, usedHandles, canHaveOut } = useUniversalHandles(nodeId, props.type)
const ui = useUiStore()

function onHandleClick(handleId: string, event: MouseEvent): void {
  if (!canHaveOut) {
    return
  }
  event.stopPropagation()
  ui.openStepPicker({
    clientX: event.clientX,
    clientY: event.clientY,
    context: { mode: 'handle', source: nodeId, sourceHandle: handleId },
  })
}

const typeLabel = computed(() => STEP_LABELS[props.type])
const accent = computed(() => STEP_COLORS[props.type])
const accentSoft = computed(() => STEP_COLORS_SOFT[props.type])
const icon = computed(() => STEP_ICONS[props.type])
</script>
