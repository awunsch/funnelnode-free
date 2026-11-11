<template>
  <BaseEdge :id="id" :path="pathData[0]" :marker-end="markerEnd" :style="style" />

  <EdgeLabelRenderer v-if="label || showActions">
    <div
      class="fb-edge-stack nodrag nopan"
      :style="{ transform: `translate(-50%, -50%) translate(${pathData[1]}px, ${pathData[2]}px)` }"
      @mouseenter="ui.hoverEdge(id)"
      @mouseleave="ui.leaveEdge()"
    >
      <div
        v-if="label"
        class="fb-edge-label"
        :class="{ 'is-selected': isSelected }"
        role="button"
        tabindex="0"
        :title="t('edit_connection')"
        @click="ui.selectEdge(id)"
        @keyup.enter="ui.selectEdge(id)"
      >
        <i class="ti ti-arrows-split-2" aria-hidden="true"></i>
        <span>{{ label }}</span>
      </div>

      <template v-if="showActions">
        <button
          type="button"
          class="fb-edge-action fb-edge-action--insert"
          @click="insertStep"
        >
          <i class="ti ti-plus" aria-hidden="true"></i>{{ t('insert_step') }}
        </button>
        <button
          v-if="canAddCondition"
          type="button"
          class="fb-edge-action fb-edge-action--add"
          @click="addCondition"
        >
          <i class="ti ti-plus" aria-hidden="true"></i>{{ t('condition') }}
        </button>
        <button
          type="button"
          class="fb-edge-action fb-edge-action--delete"
          @click="deleteEdge"
        >
          <i class="ti ti-trash" aria-hidden="true"></i>{{ t('delete_connection') }}
        </button>
      </template>
    </div>
  </EdgeLabelRenderer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { BaseEdge, EdgeLabelRenderer, getBezierPath, useVueFlow, type Position } from '@vue-flow/core'
import { useUiStore } from '../../stores/ui'
import { edgeConditionType, defaultConditionFor } from '../../composables/useEdgeCondition'
import { t } from '../../i18n'
import { isPro } from '../../edition'

const props = defineProps<{
  id: string
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
  sourcePosition: Position
  targetPosition: Position
  label?: string
  selected?: boolean
  markerEnd?: string
  style?: Record<string, unknown>
  data?: Record<string, any>
  sourceNode?: any
  sourceHandleId?: string | null
}>()

const ui = useUiStore()
const { findEdge, removeEdges } = useVueFlow('wpfb')

const pathData = computed(() =>
  getBezierPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: props.sourcePosition,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: props.targetPosition,
  })
)

const isSelected = computed(() => ui.selectedEdgeId === props.id)
const showActions = computed(() => ui.hoveredEdgeId === props.id || isSelected.value)

const canAddCondition = computed(
  () =>
    isPro &&
    !props.data?.condition &&
    edgeConditionType(props.sourceNode, props.sourceHandleId) !== null
)

function addCondition(): void {
  const edge = findEdge(props.id)
  if (!edge) {
    return
  }
  const type = edgeConditionType(props.sourceNode, props.sourceHandleId)
  edge.data = {
    ...(edge.data ?? {}),
    condition: defaultConditionFor(props.sourceNode, type),
  }
  ui.selectEdge(props.id)
}

function deleteEdge(): void {
  removeEdges([props.id])
  if (ui.selectedEdgeId === props.id) {
    ui.clear()
  }
}

function insertStep(event: MouseEvent): void {
  ui.openStepPicker({
    clientX: event.clientX,
    clientY: event.clientY,
    context: { mode: 'edge', edgeId: props.id },
  })
}
</script>

<style scoped>
.fb-edge-stack {
  position: absolute;
  pointer-events: all;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.fb-edge-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: var(--fb-surface);
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-full);
  padding: 4px 10px;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-xs);
  font-weight: var(--fb-weight-medium);
  color: var(--fb-ink-2);
  box-shadow: var(--fb-shadow-sm);
  cursor: pointer;
  white-space: nowrap;
  transition: border-color var(--fb-dur-fast) var(--fb-ease), color var(--fb-dur-fast) var(--fb-ease),
    box-shadow var(--fb-dur-fast) var(--fb-ease);
}

.fb-edge-label .ti {
  font-size: 13px;
  color: var(--fb-primary);
}

.fb-edge-label:hover {
  border-color: var(--fb-line-strong);
  color: var(--fb-ink);
  box-shadow: var(--fb-shadow-md);
}

.fb-edge-label.is-selected {
  border-color: var(--fb-primary);
  color: var(--fb-primary);
  box-shadow: 0 0 0 3px rgba(91, 91, 214, 0.18), var(--fb-shadow-md);
}

.fb-edge-label:focus-visible {
  outline: none;
  box-shadow: var(--fb-focus-ring);
}

@keyframes fb-edge-action-in {
  from { opacity: 0; transform: translateY(3px); }
  to { opacity: 1; transform: translateY(0); }
}

.fb-edge-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: var(--fb-surface);
  border-radius: var(--fb-radius-full);
  padding: 5px 11px;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-xs);
  font-weight: var(--fb-weight-medium);
  box-shadow: var(--fb-shadow-md);
  cursor: pointer;
  white-space: nowrap;
  animation: fb-edge-action-in var(--fb-dur-fast) var(--fb-ease-out);
}

.fb-edge-action .ti { font-size: 13px; }

.fb-edge-action--insert {
  border: 1px solid var(--fb-line-strong);
  color: var(--fb-ink-2);
}

.fb-edge-action--insert:hover {
  background: var(--fb-surface-2);
  border-color: var(--fb-ink-3);
}

.fb-edge-action--add {
  border: 1px dashed var(--fb-primary-border);
  color: var(--fb-primary);
}

.fb-edge-action--add:hover {
  background: var(--fb-primary-soft);
  border-color: var(--fb-primary);
}

.fb-edge-action--delete {
  border: 1px solid var(--fb-error-soft);
  color: var(--fb-error);
}

.fb-edge-action--delete:hover {
  background: var(--fb-error-soft);
  border-color: var(--fb-error);
}

.fb-edge-action:focus-visible {
  outline: none;
  box-shadow: var(--fb-focus-ring);
}
</style>
