import { defineStore } from 'pinia'

export type StepPickerContext =
  | { mode: 'drag'; source: string; sourceHandle: string }
  | { mode: 'handle'; source: string; sourceHandle: string }
  | { mode: 'edge'; edgeId: string }
  | { mode: 'blank' }

export interface StepPickerRequest {
  clientX: number
  clientY: number
  context: StepPickerContext
}

interface State {
  selectedNodeId: string | null
  selectedEdgeId: string | null
  hoveredEdgeId: string | null
  settingsOpen: boolean
  stepPicker: StepPickerRequest | null
}

let hoverTimer: ReturnType<typeof setTimeout> | null = null

export const useUiStore = defineStore('ui', {
  state: (): State => ({
    selectedNodeId: null,
    selectedEdgeId: null,
    hoveredEdgeId: null,
    settingsOpen: false,
    stepPicker: null,
  }),

  actions: {
    select(id: string): void {
      this.selectedNodeId = id
      this.selectedEdgeId = null
      this.settingsOpen = false
    },
    selectEdge(id: string): void {
      this.selectedEdgeId = id
      this.selectedNodeId = null
      this.settingsOpen = false
    },
    clear(): void {
      this.selectedNodeId = null
      this.selectedEdgeId = null
    },
    toggleSettings(): void {
      this.settingsOpen = !this.settingsOpen
      if (this.settingsOpen) {
        this.selectedNodeId = null
        this.selectedEdgeId = null
      }
    },

    openStepPicker(request: StepPickerRequest): void {
      this.stepPicker = request
    },
    closeStepPicker(): void {
      this.stepPicker = null
    },

    hoverEdge(id: string): void {
      if (hoverTimer) {
        clearTimeout(hoverTimer)
        hoverTimer = null
      }
      this.hoveredEdgeId = id
    },

    leaveEdge(): void {
      if (hoverTimer) {
        clearTimeout(hoverTimer)
      }
      hoverTimer = setTimeout(() => {
        this.hoveredEdgeId = null
        hoverTimer = null
      }, 200)
    },
  },
})
