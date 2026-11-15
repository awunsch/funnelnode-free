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
