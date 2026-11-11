import { computed, ref, watch } from 'vue'
import { useVueFlow } from '@vue-flow/core'
import { useUiStore } from '../stores/ui'

const MAX_ENTRIES = 50
const DEBOUNCE_MS = 350

function serialize(nodes: any[], edges: any[]): string {
  return JSON.stringify({
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.type,
      position: { x: n.position.x, y: n.position.y },
      data: n.data,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      sourceHandle: e.sourceHandle,
      target: e.target,
      targetHandle: e.targetHandle,
      data: e.data,
      markerEnd: e.markerEnd,
    })),
  })
}

export function useHistory() {
  const { getNodes, getEdges, setNodes, setEdges } = useVueFlow('wpfb')
  const ui = useUiStore()

  const stack = ref<string[]>([])
  const pointer = ref(-1)
  let timer: number | null = null

  const canUndo = computed(() => pointer.value > 0)
  const canRedo = computed(() => pointer.value < stack.value.length - 1)

  function record(): void {
    const json = serialize(getNodes.value as any[], getEdges.value as any[])
    if (stack.value[pointer.value] === json) {
      return
    }
    stack.value.splice(pointer.value + 1)
    stack.value.push(json)
    if (stack.value.length > MAX_ENTRIES) {
      stack.value.shift()
    }
    pointer.value = stack.value.length - 1
  }

  watch(
    [getNodes, getEdges],
    () => {
      if (timer !== null) {
        window.clearTimeout(timer)
      }
      timer = window.setTimeout(() => {
        timer = null
        record()
      }, DEBOUNCE_MS)
    },
    { deep: true }
  )

  function apply(json: string): void {
    const graph = JSON.parse(json) as { nodes: any[]; edges: any[] }
    setNodes(graph.nodes)
    setEdges(graph.edges)
    if (ui.selectedNodeId && !graph.nodes.some((n) => n.id === ui.selectedNodeId)) {
      ui.clear()
    }
  }

  function undo(): void {
    if (timer !== null) {
      window.clearTimeout(timer)
      timer = null
      record()
    }
    if (!canUndo.value) {
      return
    }
    pointer.value -= 1
    apply(stack.value[pointer.value])
  }

  function redo(): void {
    if (!canRedo.value) {
      return
    }
    pointer.value += 1
    apply(stack.value[pointer.value])
  }

  return { canUndo, canRedo, undo, redo }
}
