function answerValue(ctx, field) {
  if (typeof field === 'string' && field.startsWith('calc.')) {
    return ctx.calculations[field.slice(5)]
  }
  const answer = (ctx.activeAnswers ?? ctx.answers)[field]
  if (answer == null) {
    return undefined
  }
  if (Array.isArray(answer.selected)) {
    return answer.selected
  }
  if (answer.value !== undefined) {
    return answer.value
  }
  return answer
}

export function evaluateCondition(condition, ctx) {
  if (!condition || !condition.field || !condition.operator) {
    return false
  }
  const left = answerValue(ctx, condition.field)
  const right = condition.value

  switch (condition.operator) {
    case 'contains':
      return Array.isArray(left) ? left.includes(right) : String(left ?? '').includes(String(right))
    case 'not_contains':
      return Array.isArray(left) ? !left.includes(right) : !String(left ?? '').includes(String(right))
    case 'equals':
      if (Array.isArray(left)) {
        return left.length === 1 && String(left[0]) === String(right)
      }
      return String(left ?? '') === String(right ?? '')
    case 'not_equals':
      if (Array.isArray(left)) {
        return !(left.length === 1 && String(left[0]) === String(right))
      }
      return String(left ?? '') !== String(right ?? '')
    case 'greater_than':
      return Number(left) > Number(right)
    case 'less_than':
      return Number(left) < Number(right)
    case 'between': {
      const num = Number(left)
      const a = Number(right)
      const b = Number(condition.value2)
      if (!Number.isFinite(num) || !Number.isFinite(a) || !Number.isFinite(b)) {
        return false
      }
      return num >= Math.min(a, b) && num <= Math.max(a, b)
    }
    default:
      return false
  }
}

export function runMapping(node, ctx) {
  const config = node.data?.config ?? {}
  const key = String(config.result_key || 'mapping')

  let output = String(config.fallback ?? '')
  for (const rule of config.rules ?? []) {
    if (evaluateCondition(rule, ctx)) {
      output = String(rule.output ?? '')
      break
    }
  }

  ctx.mappings[key] = output
}

export function pickNextTarget(node, edges, ctx) {
  const outgoing = edges.filter((e) => e.source === node.id)
  if (!outgoing.length) {
    return null
  }

  const config = node.data?.config ?? {}

  if (__FB_PRO__ && node.type === 'abtest') {
    const assigned = ctx.abAssignments?.[node.id]
    if (assigned) {
      const bound = outgoing.find((e) => e.sourceHandle === assigned)
      if (bound) {
        return bound.target
      }
    }
  }

  if (node.type === 'choice' && !config.multiple) {
    const selected = ctx.answers[node.id]?.selected?.[0]
    if (selected) {
      const bound = outgoing.find((e) => e.sourceHandle === selected)
      if (bound) {
        return bound.target
      }
    }
    const fallback = outgoing.find((e) => e.sourceHandle === '__default')
    if (fallback) {
      return fallback.target
    }
  }

  if (__FB_PRO__ && ctx._pro) {
    for (const edge of outgoing) {
      if (edge.data?.condition && evaluateCondition(edge.data.condition, ctx)) {
        return edge.target
      }
    }
  }

  const plain = outgoing.find(
    (e) => !e.data?.condition && (!e.sourceHandle || String(e.sourceHandle).startsWith('out-'))
  )
  if (plain) {
    return plain.target
  }

  if (!(__FB_PRO__ && ctx._pro)) {
    const optionIds = new Set((config.options ?? []).map((o) => o.id))
    const first = outgoing.find((e) => !optionIds.has(e.sourceHandle))
    if (first) {
      return first.target
    }
  }
  return null
}
