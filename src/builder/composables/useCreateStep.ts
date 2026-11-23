import { STEP_LABELS, defaultConfig, shortId } from '../stepConfig'
import type { StepType } from '../types'

export function buildStepNode(
  type: StepType,
  position: { x: number; y: number },
  existingNodes: any[]
): any {
  const config = defaultConfig(type)

  if (__FB_PRO__ && type === 'calculation') {
    const used = new Set(
      existingNodes
        .filter((n) => n.type === 'calculation')
        .map((n) => n.data?.config?.result_key || 'result')
    )
    let key = 'result'
    let suffix = 1
    while (used.has(key)) {
      suffix += 1
      key = `result${suffix}`
    }
    ;(config as any).result_key = key
  }

  return {
    id: shortId('step'),
    type,
    position,
    data: { label: STEP_LABELS[type], config },
  }
}
