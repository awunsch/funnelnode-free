export interface StatsKpi {
  value: number
  prev: number
}

export interface DropoffStage {
  id: string
  label: string
  entries: number
  dropoff: number
}

export interface AnswerDistribution {
  step_id: string
  label: string
  options: Array<{ label: string; n: number; pct: number }>
}

export interface AbTestVariantStats {
  id: string
  label: string
  weight: number
  leads: number
  completed: number
  rate: number
}

export interface AbTestStats {
  node_id: string
  label: string
  variants: AbTestVariantStats[]
}

export interface FunnelStats {
  window_days: number
  from: string
  to: string
  kpis: {
    views: StatsKpi
    leads: StatsKpi
    rate: StatsKpi
    duration: StatsKpi
  }
  series: {
    days: string[]
    views: number[]
    leads: number[]
    completed: number[]
  }
  dropoff: DropoffStage[]
  distributions: AnswerDistribution[]
  abtests: AbTestStats[]
}

export interface TemplateItem {
  id: string
  source: 'local' | 'remote'
  title: string
  description: string
  use_case: string
  icon: string
  step_count: number
  locale?: string
}

export interface FunnelListItem {
  id: number
  title: string
  status: 'draft' | 'published'
  submission_count: number
  lead_count: number
  modified: string
  step_count: number
  draft_differs: boolean
  checklist: {
    recipients: boolean
    confirmation: boolean
    webhook: boolean
  }
}

export interface FunnelGraph {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export type GraphNode = any
export type GraphEdge = any

export interface FunnelDetail {
  id: number
  title: string
  status: 'draft' | 'published'
  graph: FunnelGraph
  settings: Record<string, unknown>
  draft_differs?: boolean
  version: string
}

export type StepType =
  | 'welcome'
  | 'choice'
  | 'input'
  | 'form'
  | 'processing'
  | 'calculation'
  | 'mapping'
  | 'abtest'
  | 'result'
  | 'link'
