<template>
  <div ref="canvasEl" class="wpfb-canvas">
    <VueFlow
      id="wpfb"
      :node-types="nodeTypes"
      :edge-types="edgeTypes"
      fit-view-on-init
      :min-zoom="0.2"
      :selection-mode="SelectionMode.Partial"
      :connection-mode="ConnectionMode.Loose"
      :edges-updatable="true"
      :edge-updater-radius="14"
    >
      <Background pattern-color="#cdcfe0" :gap="20" :size="1.4" />
    </VueFlow>

    <button v-if="isEmpty" type="button" class="fb-empty-ghost" @click="startFirstStep">
      <span class="fb-empty-ghost__plus"><i class="ti ti-plus" aria-hidden="true"></i></span>
      <span class="fb-empty-ghost__label">{{ t('first_step_cta') }}</span>
    </button>

    <StepPicker
      v-if="ui.stepPicker"
      :x="pickerPos.x"
      :y="pickerPos.y"
      :types="pickerTypes"
      @select="createFromPicker"
      @close="ui.closeStepPicker()"
    />

    <div class="fb-zoom">
      <button type="button" :aria-label="t('zoom_out')" @click="zoomOut()"><i class="ti ti-zoom-out" aria-hidden="true"></i></button>
      <span class="fb-zoom__label">{{ zoomPct }}%</span>
      <button type="button" :aria-label="t('zoom_in')" @click="zoomIn()"><i class="ti ti-zoom-in" aria-hidden="true"></i></button>
      <button type="button" :aria-label="t('zoom_fit')" @click="fitView()"><i class="ti ti-maximize" aria-hidden="true"></i></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, markRaw, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { VueFlow, useVueFlow, SelectionMode, ConnectionMode, MarkerType } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { useFunnelStore } from '../stores/funnel'
import { useUiStore } from '../stores/ui'
import { STEP_TYPES } from '../stepConfig'
import { buildStepNode } from '../composables/useCreateStep'
import StepPicker from './StepPicker.vue'
import { t } from '../i18n'
import type { StepType } from '../types'

import WelcomeNode from './nodes/WelcomeNode.vue'
import ChoiceNode from './nodes/ChoiceNode.vue'
import InputNode from './nodes/InputNode.vue'
import FormNode from './nodes/FormNode.vue'
import ProcessingNode from './nodes/ProcessingNode.vue'
import AbTestNode from '../../pro/builder/components/nodes/AbTestNode.vue'
import CalculationNode from '../../pro/builder/components/nodes/CalculationNode.vue'
import MappingNode from '../../pro/builder/components/nodes/MappingNode.vue'
import UnsupportedStepNode from './nodes/UnsupportedStepNode.vue'
import ResultNode from './nodes/ResultNode.vue'
import LinkNode from './nodes/LinkNode.vue'
import ConditionEdge from './edges/ConditionEdge.vue'

const store = useFunnelStore()
const ui = useUiStore()
const {
  setNodes,
  setEdges,
  addNodes,
  addEdges,
  removeEdges,
  updateEdge,
  findNode,
  findEdge,
  getNodes,
  getEdges,
  onConnect,
  onConnectStart,
  onConnectEnd,
  onEdgeUpdate,
  onEdgeUpdateStart,
  onEdgeUpdateEnd,
  onNodeClick,
  onEdgeClick,
  onEdgeMouseEnter,
  onEdgeMouseLeave,
  onPaneClick,
  project,
  zoomIn,
  zoomOut,
  fitView,
  viewport,
} = useVueFlow('wpfb')

const canvasEl = ref<HTMLElement | null>(null)

const ARROW = { type: MarkerType.ArrowClosed, width: 16, height: 16, color: '#94a3b8' }

const zoomPct = computed(() => Math.round((viewport.value?.zoom ?? 1) * 100))

const BASE_NODE_TYPES: Record<string, unknown> = {
  welcome: markRaw(WelcomeNode),
  choice: markRaw(ChoiceNode),
  input: markRaw(InputNode),
  form: markRaw(FormNode),
  processing: markRaw(ProcessingNode),
  ...(__FB_PRO__
    ? { calculation: markRaw(CalculationNode), mapping: markRaw(MappingNode), abtest: markRaw(AbTestNode) }
    : {}),
  result: markRaw(ResultNode),
  link: markRaw(LinkNode),
}

const nodeTypes = computed(() => {
  const types = { ...BASE_NODE_TYPES }
  for (const node of getNodes.value as any[]) {
    if (node.type && !(node.type in types)) {
      types[node.type] = markRaw(UnsupportedStepNode)
    }
  }
  return types as any
})

const edgeTypes = {
  default: markRaw(ConditionEdge),
} as any

function loadGraph(): void {
  const graph = store.current?.graph ?? { nodes: [], edges: [] }
  const edges = Array.isArray(graph.edges) ? graph.edges : []

  for (const edge of edges as any[]) {
    edge.sourceHandle ??= 'out-b'
    edge.targetHandle ??= 'out-t'
    edge.markerEnd ??= ARROW
  }

  setNodes(Array.isArray(graph.nodes) ? graph.nodes : [])
  setEdges(edges)
  ensureUniqueCalcKeys()
  ensureChoiceRequiredDefault()
  ui.clear()
}

function ensureChoiceRequiredDefault(): void {
  for (const n of getNodes.value as any[]) {
    if (n.type === 'choice' && n.data?.config && n.data.config.required === undefined) {
      n.data.config.required = true
    }
  }
}

function ensureUniqueCalcKeys(): void {
  if (!__FB_PRO__) {
    return
  }
  const used = new Set<string>()

  for (const n of getNodes.value as any[]) {
    if (n.type !== 'calculation' || !n.data?.config) {
      continue
    }
    const cfg = n.data.config
    const oldKey = cfg.result_key || 'result'

    let key = oldKey
    if (used.has(key)) {
      let suffix = 1
      key = 'result'
      while (used.has(key)) {
        suffix += 1
        key = `result${suffix}`
      }
      cfg.result_key = key

      for (const e of getEdges.value as any[]) {
        if (e.source === n.id && e.data?.condition?.field === `calc.${oldKey}`) {
          e.data.condition.field = `calc.${key}`
        }
      }
    } else if (!cfg.result_key) {
      cfg.result_key = key
    }
    used.add(key)
  }
}

onMounted(loadGraph)
watch(() => store.current?.id, loadGraph)

function onZoomKeydown(event: KeyboardEvent): void {
  const target = event.target as HTMLElement | null
  if (
    target &&
    (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
  ) {
    return
  }
  if (!(event.metaKey || event.ctrlKey) || event.altKey) {
    return
  }
  if (event.key === '+' || event.key === '=' || event.code === 'NumpadAdd') {
    event.preventDefault()
    zoomIn()
  } else if (event.key === '-' || event.key === '_' || event.code === 'NumpadSubtract') {
    event.preventDefault()
    zoomOut()
  } else if (event.key === '0' || event.code === 'Numpad0') {
    event.preventDefault()
    fitView()
  }
}

onMounted(() => window.addEventListener('keydown', onZoomKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onZoomKeydown))

function connectionAllowed(connection: { source: string; target: string }): boolean {
  if (connection.source === connection.target) {
    return false
  }
  if (findNode(connection.target)?.type === 'welcome') {
    return false
  }
  if (findNode(connection.source)?.type === 'link') {
    return false
  }
  return true
}

onConnect((connection) => {
  didConnect = true
  if (!connectionAllowed(connection)) {
    return
  }

  if (findNode(connection.source)?.type === 'welcome') {
    const existing = getEdges.value.filter((e) => e.source === connection.source)
    if (existing.length) {
      removeEdges(existing.map((e) => e.id))
    }
  }

  addEdges([{ ...connection, id: `edge_${Math.random().toString(36).slice(2, 10)}`, markerEnd: ARROW }])
})

onEdgeUpdate(({ edge, connection }) => {
  didConnect = true
  if (!connectionAllowed(connection)) {
    return
  }

  if (findNode(connection.source)?.type === 'welcome') {
    const others = getEdges.value.filter(
      (e) => e.source === connection.source && e.id !== edge.id
    )
    if (others.length) {
      removeEdges(others.map((e) => e.id))
    }
  }

  if (edge.source !== connection.source && edge.data?.condition) {
    edge.data = { ...edge.data, condition: null }
    edge.label = undefined
  }

  updateEdge(edge, connection)
})

const CONNECTED_TYPES = STEP_TYPES.filter((type) => type !== 'welcome')

const pickerTypes = computed<StepType[]>(() =>
  ui.stepPicker && ui.stepPicker.context.mode !== 'blank' ? CONNECTED_TYPES : STEP_TYPES
)

const isEmpty = computed(() => getNodes.value.length === 0)

function startFirstStep(event: MouseEvent): void {
  ui.openStepPicker({
    clientX: event.clientX,
    clientY: event.clientY,
    context: { mode: 'blank' },
  })
}

const pickerPos = computed(() => {
  const rect = canvasEl.value?.getBoundingClientRect()
  if (!ui.stepPicker || !rect) {
    return { x: 0, y: 0 }
  }
  return {
    x: Math.min(ui.stepPicker.clientX - rect.left, rect.width - 280),
    y: Math.min(ui.stepPicker.clientY - rect.top, rect.height - 320),
  }
})

let connectStart: { nodeId: string; handleId: string | null } | null = null
let didConnect = false
let updatingEdge = false

onEdgeUpdateStart(() => {
  updatingEdge = true
})
onEdgeUpdateEnd(() => {
  window.setTimeout(() => {
    updatingEdge = false
  }, 0)
})

onConnectStart(({ nodeId, handleId }) => {
  connectStart = nodeId ? { nodeId, handleId: handleId ?? null } : null
  didConnect = false
})

onConnectEnd((event) => {
  const start = connectStart
  connectStart = null
  if (!start || didConnect || updatingEdge || !(event instanceof MouseEvent)) {
    return
  }
  const target = event.target as HTMLElement | null
  if (!target?.closest?.('.vue-flow__pane')) {
    return
  }
  if (findNode(start.nodeId)?.type === 'link') {
    return
  }
  ui.openStepPicker({
    clientX: event.clientX,
    clientY: event.clientY,
    context: { mode: 'drag', source: start.nodeId, sourceHandle: start.handleId ?? 'out-b' },
  })
})

function facingHandle(dx: number, dy: number): string {
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'out-l' : 'out-r'
  }
  return dy > 0 ? 'out-t' : 'out-b'
}

const NEW_W = 234
const NEW_H = 170
const GAP = 90

function placeFromHandle(
  sourceNode: any,
  handleId: string
): { position: { x: number; y: number }; facing: string } {
  const { x, y } = sourceNode.position
  const w = sourceNode.dimensions?.width || NEW_W
  const h = sourceNode.dimensions?.height || NEW_H
  const centerX = x + w / 2 - NEW_W / 2

  switch (handleId) {
    case 'out-t':
      return { position: { x: centerX, y: y - GAP - NEW_H }, facing: 'out-b' }
    case 'out-b':
      return { position: { x: centerX, y: y + h + GAP }, facing: 'out-t' }
    case 'out-l':
      return { position: { x: x - GAP - NEW_W, y }, facing: 'out-r' }
    default:
      return { position: { x: x + w + GAP, y }, facing: 'out-l' }
  }
}

function pushClearOfSource(sourceNode: any, pos: { x: number; y: number }): { x: number; y: number } {
  const { x, y } = sourceNode.position
  const w = sourceNode.dimensions?.width || NEW_W
  const h = sourceNode.dimensions?.height || NEW_H
  const margin = 48

  const minX = x - NEW_W - margin
  const maxX = x + w + margin
  const minY = y - NEW_H - margin
  const maxY = y + h + margin

  if (pos.x <= minX || pos.x >= maxX || pos.y <= minY || pos.y >= maxY) {
    return pos
  }

  const exits = [
    { d: pos.x - minX, apply: () => ({ ...pos, x: minX }) },
    { d: maxX - pos.x, apply: () => ({ ...pos, x: maxX }) },
    { d: pos.y - minY, apply: () => ({ ...pos, y: minY }) },
    { d: maxY - pos.y, apply: () => ({ ...pos, y: maxY }) },
  ]
  exits.sort((a, b) => a.d - b.d)
  return exits[0].apply()
}

function newEdgeId(): string {
  return `edge_${Math.random().toString(36).slice(2, 10)}`
}

function createFromPicker(type: StepType): void {
  const request = ui.stepPicker
  ui.closeStepPicker()
  if (!request) {
    return
  }
  const context = request.context

  if (context.mode === 'blank') {
    const rect = canvasEl.value?.getBoundingClientRect()
    const flow = project({
      x: (rect?.width ?? 800) / 2,
      y: (rect?.height ?? 500) / 2.5,
    })
    const node = buildStepNode(type, { x: flow.x - NEW_W / 2, y: flow.y }, getNodes.value as any[])
    addNodes([node])
    ui.select(node.id)
    return
  }

  if (context.mode === 'edge') {
    const edge = findEdge(context.edgeId) as any
    const sourceNode = edge ? findNode(edge.source) : null
    const targetNode = edge ? findNode(edge.target) : null
    if (!edge || !sourceNode || !targetNode) {
      return
    }
    const mid = {
      x: (sourceNode.position.x + targetNode.position.x) / 2,
      y: (sourceNode.position.y + targetNode.position.y) / 2,
    }
    const node = buildStepNode(type, mid, getNodes.value as any[])
    addNodes([node])
    removeEdges([edge.id])
    addEdges([
      {
        id: newEdgeId(),
        source: edge.source,
        sourceHandle: edge.sourceHandle,
        target: node.id,
        targetHandle: 'out-t',
        data: edge.data,
        label: edge.label,
        markerEnd: ARROW,
      },
      {
        id: newEdgeId(),
        source: node.id,
        sourceHandle: 'out-b',
        target: edge.target,
        targetHandle: edge.targetHandle ?? 'out-t',
        markerEnd: ARROW,
      },
    ])
    ui.select(node.id)
    return
  }

  const sourceNode = findNode(context.source)
  if (!sourceNode) {
    return
  }

  let position: { x: number; y: number }
  let targetHandle: string

  if (context.mode === 'drag') {
    const rect = canvasEl.value?.getBoundingClientRect()
    const flow = project({
      x: request.clientX - (rect?.left ?? 0),
      y: request.clientY - (rect?.top ?? 0),
    })
    position = pushClearOfSource(sourceNode, { x: flow.x - NEW_W / 2, y: flow.y - 30 })
    targetHandle = facingHandle(position.x - sourceNode.position.x, position.y - sourceNode.position.y)
  } else {
    const placed = placeFromHandle(sourceNode, context.sourceHandle)
    position = placed.position
    targetHandle = placed.facing
  }

  if (sourceNode.type === 'welcome') {
    const existing = getEdges.value.filter((e) => e.source === sourceNode.id)
    if (existing.length) {
      removeEdges(existing.map((e) => e.id))
    }
  }

  const node = buildStepNode(type, position, getNodes.value as any[])
  addNodes([node])
  addEdges([
    {
      id: newEdgeId(),
      source: context.source,
      sourceHandle: context.sourceHandle,
      target: node.id,
      targetHandle,
      markerEnd: ARROW,
    },
  ])
  ui.select(node.id)
}

onNodeClick(({ node }) => ui.select(node.id))
onEdgeClick(({ edge }) => ui.selectEdge(edge.id))
onEdgeMouseEnter(({ edge }) => ui.hoverEdge(edge.id))
onEdgeMouseLeave(() => ui.leaveEdge())
onPaneClick(() => ui.clear())
</script>
