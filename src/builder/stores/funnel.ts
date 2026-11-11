import { defineStore } from 'pinia'
import { useApi } from '../composables/useApi'
import { t } from '../i18n'
import type { FunnelDetail, FunnelListItem, GraphNode, GraphEdge } from '../types'

const api = useApi()

interface State {
  funnels: FunnelListItem[]
  current: FunnelDetail | null
  statsFunnelId: number | null
  loading: boolean
  saving: boolean
  message: string
  messageIsError: boolean
  newFunnelRequested: number
  publishedNotice: number | null
}

export const useFunnelStore = defineStore('funnel', {
  state: (): State => ({
    funnels: [],
    current: null,
    statsFunnelId: null,
    loading: false,
    saving: false,
    message: '',
    messageIsError: false,
    newFunnelRequested: 0,
    publishedNotice: null,
  }),

  getters: {
    hasFunnelOpen: (state): boolean => state.current !== null,
  },

  actions: {
    requestNewFunnel(): void {
      this.newFunnelRequested += 1
    },

    setError(error: unknown): void {
      this.message = error instanceof Error ? error.message : String(error)
      this.messageIsError = true
    },

    async fetchFunnels(): Promise<void> {
      this.loading = true
      try {
        this.funnels = await api.listFunnels()
      } catch (error) {
        this.setError(error)
      } finally {
        this.loading = false
      }
    },

    async createFunnel(title = ''): Promise<void> {
      this.loading = true
      try {
        const funnel = await api.createFunnel(title || undefined)
        await this.fetchFunnels()
        this.current = funnel
      } finally {
        this.loading = false
      }
    },

    async createFromTemplate(template: string, title: string): Promise<void> {
      this.loading = true
      try {
        const { id } = await api.createFromTemplate(template, title)
        await this.fetchFunnels()
        this.current = await api.getFunnel(id)
      } finally {
        this.loading = false
      }
    },

    async importFunnel(funnel: Record<string, unknown>, title: string): Promise<void> {
      this.loading = true
      try {
        await api.importFunnel(funnel, title)
        await this.fetchFunnels()
      } finally {
        this.loading = false
      }
    },

    async openFunnel(id: number): Promise<void> {
      this.loading = true
      try {
        this.current = await api.getFunnel(id)
      } catch (error) {
        this.setError(error)
      } finally {
        this.loading = false
      }
    },

    async unpublishFunnel(id: number): Promise<void> {
      if (!window.confirm(t('confirm_unpublish'))) {
        return
      }
      try {
        const updated = await api.updateFunnel(id, { unpublish: true })
        if (this.current?.id === id) {
          this.current.status = updated.status
          this.current.draft_differs = updated.draft_differs
        }
        this.message = t('msg_unpublished')
        this.messageIsError = false
        await this.fetchFunnels()
      } catch (error) {
        this.setError(error)
      }
    },

    async duplicateFunnel(id: number): Promise<void> {
      this.loading = true
      try {
        await api.duplicateFunnel(id)
        await this.fetchFunnels()
      } catch (error) {
        this.setError(error)
      } finally {
        this.loading = false
      }
    },

    async deleteFunnel(id: number): Promise<void> {
      if (!window.confirm(t('confirm_delete_funnel'))) {
        return
      }
      try {
        await api.deleteFunnel(id)
        if (this.current?.id === id) {
          this.current = null
        }
        await this.fetchFunnels()
      } catch (error) {
        this.setError(error)
      }
    },

    closeFunnel(): void {
      this.current = null
      this.message = ''
      this.messageIsError = false
      this.publishedNotice = null
    },

    openStats(id: number): void {
      this.statsFunnelId = id
    },

    closeStats(): void {
      this.statsFunnelId = null
    },

    async rename(title: string): Promise<void> {
      if (!this.current) {
        return
      }
      const previous = this.current.title
      this.current.title = title
      try {
        await api.updateFunnel(this.current.id, { title })
        this.message = t('msg_renamed')
        this.messageIsError = false
        await this.fetchFunnels()
      } catch (error) {
        this.current.title = previous
        this.setError(error)
      }
    },

    async save(nodes: GraphNode[], edges: GraphEdge[], publish = false): Promise<void> {
      if (!this.current) {
        return
      }
      this.saving = true
      try {
        const updated = await api.updateFunnel(this.current.id, {
          title: this.current.title,
          graph: { nodes, edges },
          settings: this.current.settings,
          publish,
        })
        if (this.current) {
          this.current.status = updated.status
          this.current.draft_differs = updated.draft_differs
        }
        this.message = publish ? t('msg_published') : t('msg_saved_draft')
        this.messageIsError = false
        if (publish) {
          this.publishedNotice = updated.id
        }
        await this.fetchFunnels()
      } catch (error) {
        this.setError(error)
      } finally {
        this.saving = false
      }
    },
  },
})
