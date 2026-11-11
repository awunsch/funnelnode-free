export type EdgeConditionType = 'calc' | 'choice' | 'input-number' | 'input-text' | null

export function isOptionBound(sourceNode: any, sourceHandle: string | null | undefined): boolean {
  return (
    !!sourceHandle &&
    !sourceHandle.startsWith('out-') &&
    (sourceNode?.type === 'choice' || sourceNode?.type === 'abtest')
  )
}

export function edgeConditionType(
  sourceNode: any,
  sourceHandle: string | null | undefined
): EdgeConditionType {
  if (!sourceNode || isOptionBound(sourceNode, sourceHandle)) {
    return null
  }
  if (sourceNode.type === 'calculation') {
    return 'calc'
  }
  if (sourceNode.type === 'choice' && sourceNode.data?.config?.multiple) {
    return 'choice'
  }
  if (sourceNode.type === 'input') {
    return sourceNode.data?.config?.field_type === 'number' ? 'input-number' : 'input-text'
  }
  return null
}

export function defaultConditionFor(
  sourceNode: any,
  type: EdgeConditionType
): Record<string, unknown> {
  if (type === 'calc') {
    const key = sourceNode?.data?.config?.result_key || 'result'
    return { field: `calc.${key}`, operator: 'greater_than', value: 0 }
  }
  if (type === 'choice') {
    const first = sourceNode?.data?.config?.options?.[0]?.id ?? ''
    return { field: sourceNode?.id, operator: 'contains', value: first }
  }
  if (type === 'input-number') {
    return { field: sourceNode?.id, operator: 'greater_than', value: 0 }
  }
  return { field: sourceNode?.id, operator: 'equals', value: '' }
}
