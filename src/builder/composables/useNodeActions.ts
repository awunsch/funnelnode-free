import { MarkerType, useVueFlow } from '@vue-flow/core'
import { useUiStore } from '../stores/ui'
import { shortId } from '../stepConfig'
import { reseedBlockIds } from '../../shared/result-blocks.js'
import { t } from '../i18n'
import { useAbTestActions } from '../../pro/builder/composables/useAbTestActions'

export const ARROW = { type: MarkerType.ArrowClosed, width: 16, height: 16, color: '#94a3b8' }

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

    if (__FB_PRO__ && source.type === 'calculation') {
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

    if (__FB_PRO__ && source.type === 'mapping') {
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

  function remove(): void {
    if (!window.confirm(t('confirm_delete_step'))) {
      return
    }
    removeNodes([nodeId])
    if (ui.selectedNodeId === nodeId) {
      ui.clear()
    }
  }

  const ab = __FB_PRO__ ? useAbTestActions(nodeId, buildCopy, ARROW) : null

  return { edit, duplicate, remove, ab }
}
