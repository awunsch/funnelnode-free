import { computed } from 'vue'
import { MarkerType, useVueFlow } from '@vue-flow/core'
import { useUiStore } from '../stores/ui'
import { shortId } from '../stepConfig'
import { reseedBlockIds } from '../../shared/result-blocks.js'
import { t, tf } from '../i18n'

const ARROW = { type: MarkerType.ArrowClosed, width: 16, height: 16, color: '#94a3b8' }

export function useNodeActions(nodeId: string) {
  const { findNode, getNodes, getEdges, addNodes, addEdges, removeNodes, removeEdges } =
    useVueFlow('wpfb')
  const ui = useUiStore()

  function edit(): void {
    ui.select(nodeId)
  }

  function buildCopy(source: any, position: { x: number; y: number }): any {
    const config = JSON.parse(JSON.stringify(source.data?.config ?? {}))

    for (const option of config.options ?? []) {
      option.id = shortId('opt')
    }
    for (const field of config.fields ?? []) {
      field.id = shortId('field')
    }
    for (const step of config.steps ?? []) {
      step.id = shortId('pstep')
    }
    for (const variant of config.variants ?? []) {
      variant.id = shortId('var')
    }
    for (const rule of config.rules ?? []) {
      rule.id = shortId('rule')
    }
    reseedBlockIds(config.blocks)

    if (source.type === 'calculation') {
      const used = new Set<string>()
      for (const n of getNodes.value as any[]) {
        if (n.type !== 'calculation') {
          continue
        }
        used.add(String(n.data?.config?.result_key || 'result'))
        for (const out of n.data?.config?.output ?? []) {
          if (out?.name) {
            used.add(String(out.name))
          }
        }
      }
      const unique = (base: string): string => {
        let key = base
        let suffix = 1
        while (used.has(key)) {
          suffix += 1
          key = `${base}${suffix}`
        }
        used.add(key)
        return key
      }
      config.result_key = unique(String(config.result_key || 'result').replace(/\d+$/, '') || 'result')
      for (const out of config.output ?? []) {
        if (out?.name) {
          out.name = unique(String(out.name))
        }
      }
    }

    if (source.type === 'mapping') {
      const used = new Set<string>()
      for (const n of getNodes.value as any[]) {
        if (n.type === 'mapping') {
          used.add(String(n.data?.config?.result_key || 'mapping'))
        }
      }
      const base = String(config.result_key || 'mapping').replace(/\d+$/, '') || 'mapping'
      let key = base
      let suffix = 1
      while (used.has(key)) {
        suffix += 1
        key = `${base}${suffix}`
      }
      config.result_key = key
    }

    return {
      id: shortId('step'),
      type: source.type,
      position,
      data: { label: source.data?.label ?? '', config },
    }
  }

  function duplicate(): void {
    const source = findNode(nodeId) as any
    if (!source) {
      return
    }
    const copy = buildCopy(source, { x: source.position.x + 40, y: source.position.y + 40 })
    addNodes([copy])
    ui.select(copy.id)
  }

  const canAbTest = computed(() => {
    const type = (findNode(nodeId) as any)?.type
    return type !== 'welcome' && type !== 'abtest'
  })

  function startAbTest(): void {
    const source = findNode(nodeId) as any
    if (!source || !canAbTest.value) {
      return
    }

    const height = source.dimensions?.height || 180
    const copy = buildCopy(source, {
      x: source.position.x,
      y: source.position.y + height + 70,
    })

    const varA = shortId('var')
    const varB = shortId('var')
    const split = {
      id: shortId('step'),
      type: 'abtest',
      position: { x: source.position.x - 320, y: source.position.y },
      data: {
        label: t('step_abtest'),
        config: {
          variants: [
            { id: varA, label: `${t('abtest_variant')} A`, weight: 50 },
            { id: varB, label: `${t('abtest_variant')} B`, weight: 50 },
          ],
        },
      },
    }

    addNodes([copy, split])

    const incoming = (getEdges.value as any[]).filter((e) => e.target === nodeId)
    if (incoming.length) {
      addEdges(
        incoming.map((e) => ({
          id: shortId('e'),
          source: e.source,
          sourceHandle: e.sourceHandle,
          target: split.id,
          targetHandle: e.targetHandle,
          data: e.data ? JSON.parse(JSON.stringify(e.data)) : undefined,
          markerEnd: ARROW,
        }))
      )
      removeEdges(incoming.map((e) => e.id))
    }

    addEdges([
      {
        id: shortId('e'),
        source: split.id,
        sourceHandle: varA,
        target: nodeId,
        targetHandle: 'out-l',
        markerEnd: ARROW,
      },
      {
        id: shortId('e'),
        source: split.id,
        sourceHandle: varB,
        target: copy.id,
        targetHandle: 'out-l',
        markerEnd: ARROW,
      },
    ])

    ui.select(split.id)
  }

  function remove(): void {
    if (!window.confirm(t('confirm_delete_step'))) {
      return
    }
    removeNodes([nodeId])
    if (ui.selectedNodeId === nodeId) {
      ui.clear()
    }
  }

  const isAbTest = computed(() => (findNode(nodeId) as any)?.type === 'abtest')

  function reach(seeds: string[], edges: any[]): Set<string> {
    const bySource: Record<string, any[]> = {}
    for (const e of edges) {
      ;(bySource[e.source] ??= []).push(e)
    }
    const seen = new Set<string>(seeds)
    const queue = [...seeds]
    while (queue.length) {
      const id = queue.shift() as string
      for (const e of bySource[id] ?? []) {
        if (!seen.has(e.target)) {
          seen.add(e.target)
          queue.push(e.target)
        }
      }
    }
    return seen
  }

  function dissolveAbTest(): void {
    const node = findNode(nodeId) as any
    if (!node || node.type !== 'abtest') {
      return
    }
    const variants: any[] = node.data?.config?.variants ?? []
    if (!variants.length) {
      return
    }
    const winner = variants.reduce((a, b) => (Number(b.weight) > Number(a.weight) ? b : a))

    const edges = getEdges.value as any[]
    const nodes = getNodes.value as any[]
    const winnerEdge = edges.find((e) => e.source === nodeId && e.sourceHandle === winner.id)
    if (!winnerEdge) {
      window.alert(t('ab_dissolve_no_target'))
      return
    }

    const incoming = edges.filter((e) => e.target === nodeId)
    const outgoing = edges.filter((e) => e.source === nodeId)
    const rewired = incoming.map((e) => ({
      id: shortId('e'),
      source: e.source,
      sourceHandle: e.sourceHandle,
      target: winnerEdge.target,
      targetHandle: winnerEdge.targetHandle,
      data: e.data ? JSON.parse(JSON.stringify(e.data)) : undefined,
      markerEnd: ARROW,
    }))
    const nextEdges = edges
      .filter((e) => e.source !== nodeId && e.target !== nodeId)
      .concat(rewired)

    const start =
      nodes.find((n) => n.type === 'welcome' && !nextEdges.some((e) => e.target === n.id)) ||
      nodes.find((n) => n.id !== nodeId && !nextEdges.some((e) => e.target === n.id)) ||
      nodes[0]
    const reachable = reach(start ? [start.id] : [], nextEdges)
    const loserHeads = outgoing.filter((e) => e.sourceHandle !== winner.id).map((e) => e.target)
    const loserReach = reach(loserHeads, nextEdges)
    const doomed = nodes.filter(
      (n) => n.id !== nodeId && loserReach.has(n.id) && !reachable.has(n.id)
    )

    let message = tf('ab_dissolve_confirm', winner.label || t('abtest_variant'))
    if (doomed.length) {
      message +=
        '\n\n' +
        tf('ab_dissolve_deletes', doomed.map((n) => n.data?.label || n.id).join(', '))
    }
    if (!window.confirm(message)) {
      return
    }

    removeEdges([...incoming, ...outgoing].map((e) => e.id))
    if (rewired.length) {
      addEdges(rewired)
    }
    removeNodes([nodeId, ...doomed.map((n) => n.id)])
    if (ui.selectedNodeId === nodeId || doomed.some((n) => n.id === ui.selectedNodeId)) {
      ui.clear()
    }
  }

  return { edit, duplicate, remove, startAbTest, canAbTest, isAbTest, dissolveAbTest }
}
