import type { GraphNode } from '../types'

export function upstreamNodeIds(edges: GraphNode[], targetId: string): Set<string> {
  const incoming = new Map<string, string[]>()
  for (const e of edges) {
    const list = incoming.get(e.target) ?? []
    list.push(e.source)
    incoming.set(e.target, list)
  }

  const visited = new Set<string>()
  const stack = [...(incoming.get(targetId) ?? [])]
  while (stack.length) {
    const id = stack.pop() as string
    if (visited.has(id)) {
      continue
    }
    visited.add(id)
    stack.push(...(incoming.get(id) ?? []))
  }
  return visited
}
