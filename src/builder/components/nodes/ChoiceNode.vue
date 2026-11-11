<template>
  <div
    class="fb-node fb-node--choice"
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
        'fb-uhandle--hidden': !choiceVisibleHandles.has(h.id),
        'fb-uhandle--plus': multiple && !usedHandles.has(h.id),
      }"
      @click="multiple && onHandleClick(h.id, $event)"
    />

    <div class="fb-node__head">
      <span class="fb-node__icon"><i :class="['ti', icon]" aria-hidden="true"></i></span>
      <span class="fb-node__type">{{ typeLabel }}</span>
    </div>

    <div class="fb-node__body">
      <div class="fb-node__title">{{ title }}</div>
      <div v-if="question" class="fb-node__preview">{{ question }}</div>
    </div>

    <ul v-if="!multiple" class="fb-node__options">
      <li v-for="opt in options" :key="opt.id" class="fb-node__option">
        <i v-if="showIcons && opt.icon" :class="['ti', opt.icon, 'opt-icon']" aria-hidden="true"></i>
        <img v-if="showImages && opt.image_url" :src="opt.image_url" class="opt-thumb" alt="" />
        <span class="opt-label">{{ opt.label || 'Option' }}</span>
        <Handle
          :id="opt.id"
          type="source"
          :position="Position.Right"
          class="opt-handle"
          :class="{ 'fb-uhandle--plus': !usedHandles.has(opt.id) }"
          @click="onHandleClick(opt.id, $event)"
        />
      </li>
      <li class="fb-node__option fb-node__option--default">
        <span class="opt-label">{{ t('all_others') }}</span>
        <Handle
          id="__default"
          type="source"
          :position="Position.Right"
          class="opt-handle"
          :class="{ 'fb-uhandle--plus': !usedHandles.has('__default') }"
          @click="onHandleClick('__default', $event)"
        />
      </li>
    </ul>

    <ul v-else class="fb-node__options">
      <li v-for="opt in options" :key="opt.id" class="fb-node__option">
        <i v-if="showIcons && opt.icon" :class="['ti', opt.icon, 'opt-icon']" aria-hidden="true"></i>
        <img v-if="showImages && opt.image_url" :src="opt.image_url" class="opt-thumb" alt="" />
        <span class="opt-label">{{ opt.label || 'Option' }}</span>
      </li>
    </ul>

    <NodeToolbar :node-id="id" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle, Position, useVueFlow } from '@vue-flow/core'
import { STEP_LABELS, STEP_COLORS, STEP_COLORS_SOFT, STEP_ICONS } from '../../stepConfig'
import { t } from '../../i18n'
import { collectTextPlaceholders, humanizePlaceholders } from '../../composables/usePlaceholders'
import { UNIVERSAL_HANDLES, useUniversalHandles } from '../../composables/useUniversalHandles'
import { useUiStore } from '../../stores/ui'
import NodeToolbar from './NodeToolbar.vue'

const props = defineProps<{ id: string; data: Record<string, any>; selected?: boolean }>()

const { getNodes, getEdges } = useVueFlow('wpfb')
const { visibleHandles, usedHandles, connecting } = useUniversalHandles(props.id, 'choice')
const ui = useUiStore()

function onHandleClick(handleId: string, event: MouseEvent): void {
  event.stopPropagation()
  ui.openStepPicker({
    clientX: event.clientX,
    clientY: event.clientY,
    context: { mode: 'handle', source: props.id, sourceHandle: handleId },
  })
}

const choiceVisibleHandles = computed<Set<string>>(() => {
  if (multiple.value) {
    return visibleHandles.value
  }
  if (connecting.value) {
    return new Set(UNIVERSAL_HANDLES.map((h) => h.id))
  }
  return new Set([...usedHandles.value].filter((id) => id.startsWith('out-')))
})
const phItems = computed(() => collectTextPlaceholders(getNodes.value, getEdges.value, props.id))

const typeLabel = STEP_LABELS.choice
const accent = STEP_COLORS.choice
const accentSoft = STEP_COLORS_SOFT.choice
const icon = STEP_ICONS.choice

const title = computed(() => props.data?.label || 'Choice')
const question = computed(() => humanizePlaceholders(props.data?.config?.question, phItems.value))
const multiple = computed(() => !!props.data?.config?.multiple)
const showIcons = computed(() => props.data?.config?.display === 'icon')
const showImages = computed(() => props.data?.config?.display === 'image')
const options = computed(() =>
  Array.isArray(props.data?.config?.options) ? props.data.config.options : []
)
</script>
