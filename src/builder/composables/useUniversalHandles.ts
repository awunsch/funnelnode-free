import { computed } from 'vue'
import { Position, useVueFlow } from '@vue-flow/core'

export const UNIVERSAL_HANDLES = [
  { id: 'out-t', position: Position.Top },
  { id: 'out-r', position: Position.Right },
  { id: 'out-b', position: Position.Bottom },
  { id: 'out-l', position: Position.Left },
] as const

export function useUniversalHandles(nodeId: string, nodeType: string) {
  const { getEdges, connectionStartHandle } = useVueFlow('wpfb')

  const canHaveIn = nodeType !== 'welcome'
  const canHaveOut = nodeType !== 'link'

  const usedHandles = computed<Set<string>>(() => {
    const used = new Set<string>()
    for (const edge of getEdges.value as any[]) {
      if (edge.source === nodeId) {
        used.add(String(edge.sourceHandle ?? 'out-b'))
      }
      if (edge.target === nodeId) {
        used.add(String(edge.targetHandle ?? 'out-t'))
      }
    }
    return used
  })

  const connecting = computed(() => !!connectionStartHandle.value)

  const visibleHandles = computed<Set<string>>(() => {
    const all = new Set<string>(UNIVERSAL_HANDLES.map((h) => h.id))
    const edges = getEdges.value as any[]

    if (connecting.value && canHaveIn) {
      return all
    }

    let hasOut = false
    let hasIn = false
    const used = new Set<string>()

    for (const edge of edges) {
      if (edge.source === nodeId) {
        hasOut = true
        used.add(String(edge.sourceHandle ?? 'out-b'))
      }
      if (edge.target === nodeId) {
        hasIn = true
        used.add(String(edge.targetHandle ?? 'out-t'))
      }
    }

    const fullyWired = (hasOut || !canHaveOut) && (hasIn || !canHaveIn)
    if (!fullyWired) {
      return all
    }

    return new Set([...used].filter((id) => all.has(id)))
  })

  return { visibleHandles, usedHandles, canHaveOut, connecting }
}
