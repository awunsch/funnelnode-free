import { upstreamNodeIds } from './useUpstream'
import { STEP_ICONS } from '../stepConfig'

export interface PlaceholderItem {
  ph: string
  label: string
  icon: string
  optional?: boolean
}

export function collectTextPlaceholders(
  nodes: any[],
  edges: any[],
  nodeId: string
): PlaceholderItem[] {
  return collect(nodes, upstreamNodeIds(edges as any[], nodeId))
}

export function collectAllPlaceholders(
  nodes: any[],
  funnelTitleLabel: string,
  dateLabel = '',
  timeLabel = ''
): PlaceholderItem[] {
  const items = collect(nodes, null)
  if (timeLabel) {
    items.unshift({ ph: '{time}', label: timeLabel, icon: 'ti-clock' })
  }
  if (dateLabel) {
    items.unshift({ ph: '{date}', label: dateLabel, icon: 'ti-calendar' })
  }
  items.unshift({ ph: '{funnel_title}', label: funnelTitleLabel, icon: 'ti-flag-check' })
  return items
}

function collect(nodes: any[], upstream: Set<string> | null): PlaceholderItem[] {
  const seen = new Set<string>()
  const items: PlaceholderItem[] = []

  const push = (ph: string, label: string, icon: string, optional = false) => {
    if (!seen.has(ph)) {
      seen.add(ph)
      items.push({ ph, label, icon, optional })
    }
  }

  for (const n of nodes) {
    if (upstream && !upstream.has(n.id)) {
      continue
    }
    const stepLabelText = n.data?.label || n.id
    const cfg = n.data?.config ?? {}

    if (n.type === 'input') {
      push(`{${n.id}}`, stepLabelText, STEP_ICONS.input, cfg.required === false)
    } else if (n.type === 'choice') {
      push(`{${n.id}}`, stepLabelText, STEP_ICONS.choice, cfg.required === false)
    } else if (n.type === 'form') {
      for (const field of cfg.fields ?? []) {
        if (['consent', ...(__FB_PRO__ ? ['file'] : [])].includes(field.type)) {
          continue
        }
        push(`{${field.id}}`, field.label || field.id, STEP_ICONS.form, !field.required)
      }
    } else if (__FB_PRO__ && n.type === 'calculation') {
      const key = cfg.result_key || 'result'
      push(`{calc.${key}}`, stepLabelText, STEP_ICONS.calculation)
      for (const out of cfg.output ?? []) {
        if (out?.name) {
          push(`{calc.${out.name}}`, `${stepLabelText} · ${out.label || out.name}`, STEP_ICONS.calculation)
        }
      }
    } else if (__FB_PRO__ && n.type === 'mapping') {
      push(`{map.${cfg.result_key || 'mapping'}}`, stepLabelText, STEP_ICONS.mapping)
    }
  }
  return items
}

export function humanizePlaceholders(text: string | undefined, items: PlaceholderItem[]): string {
  if (!text) {
    return ''
  }
  const plain = new DOMParser().parseFromString(String(text), 'text/html').body.textContent ?? ''
  const byPh = new Map(items.map((i) => [i.ph, i.label]))
  return plain.replace(/\{([\w.-]+)(?:\|[^}]*)?\}/g, (match, key) => byPh.get(`{${key}}`) ?? match)
}
