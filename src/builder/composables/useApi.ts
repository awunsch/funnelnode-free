import { withQuery } from '../../shared/rest-url.js'
import type { FunnelDetail, FunnelListItem, FunnelStats, TemplateItem } from '../types'

const config = window.funnelnodeBuilder

interface UpdatePayload {
  title?: string
  graph?: { nodes: unknown[]; edges: unknown[] }
  settings?: Record<string, unknown>
  publish?: boolean
  unpublish?: boolean
}

export class ApiError extends Error {
  code: string

  constructor(message: string, code: string) {
    super(message)
    this.code = code
  }
}

async function request<T>(
  path: string,
  method = 'GET',
  body?: unknown,
  query: Record<string, string> = {}
): Promise<T> {
  const response = await fetch(withQuery(config.apiBase + path, query), {
    method,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'X-WP-Nonce': config.nonce,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    const raw = await response.text()
    let message = `Request failed (${response.status}).`
    let code = 'funnelnode_request_failed'
    try {
      const parsed = JSON.parse(raw)
      if (typeof parsed?.message === 'string' && parsed.message) {
        message = parsed.message
      }
      if (typeof parsed?.code === 'string' && parsed.code) {
        code = parsed.code
      }
    } catch {
    }
    throw new ApiError(message, code)
  }

  return response.json() as Promise<T>
}

export function useApi() {
  return {
    listFunnels: () => request<FunnelListItem[]>('/funnels'),
    createFunnel: (title?: string) => request<FunnelDetail>('/funnels', 'POST', { title }),
    getFunnel: (id: number) => request<FunnelDetail>(`/funnels/${id}`),
    updateFunnel: (id: number, payload: UpdatePayload) =>
      request<FunnelDetail>(`/funnels/${id}`, 'PUT', payload),
    deleteFunnel: (id: number) => request<{ deleted: boolean; id: number }>(`/funnels/${id}`, 'DELETE'),
    duplicateFunnel: (id: number) => request<{ id: number }>(`/funnels/${id}/duplicate`, 'POST'),

    getTemplates: () => request<TemplateItem[]>('/templates'),
    createFromTemplate: (template: string, title: string) =>
      request<{ id: number }>('/funnels/from-template', 'POST', { template, title }),
    importFunnel: (funnel: Record<string, unknown>, title: string) =>
      request<{ id: number }>('/funnels/import', 'POST', { funnel, title }),
    exportFunnelUrl: (id: number) =>
      withQuery(`${config.apiBase}/funnels/${id}/export-funnel`, { _wpnonce: config.nonce }),

    getStats: (id: number, from?: string, to?: string) =>
      request<FunnelStats>(
        `/funnels/${id}/stats`,
        'GET',
        undefined,
        from && to ? { from, to } : {}
      ),

    ...(__FB_PRO__
      ? {
          adoptWinner: (id: number, testId: string, variantId: string) =>
            request<{ ok: boolean }>(`/funnels/${id}/adopt-winner`, 'POST', {
              test_id: testId,
              variant_id: variantId,
            }),
          exportCsvUrl: (id: number) =>
            withQuery(`${config.apiBase}/funnels/${id}/export`, { _wpnonce: config.nonce }),
        }
      : {}),

    getSettings: () => request<Record<string, any>>('/settings'),
    saveSettings: (payload: Record<string, unknown>) =>
      request<Record<string, any>>('/settings', 'PUT', payload),
    getBranding: () => request<Record<string, any>>('/settings/branding'),
    saveBranding: (payload: Record<string, unknown>) =>
      request<Record<string, any>>('/settings/branding', 'PUT', payload),
    sendTestMail: (recipient?: string) =>
      request<{ ok: boolean; recipient: string; error: string; transcript?: string[] }>(
        '/settings/test-mail',
        'POST',
        { recipient: recipient || '' }
      ),
    getMailLog: () => request<Array<Record<string, any>>>('/settings/mail-log'),

    completeOnboarding: (key: 'wizard' | 'tour_list' | 'tour_builder') =>
      request<{ ok: boolean }>('/onboarding/complete', 'POST', { key }),
    resetTours: () => request<{ ok: boolean }>('/onboarding/reset-tours', 'POST'),
  }
}
