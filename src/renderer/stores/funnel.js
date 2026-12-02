import { reactive } from 'vue'
import { PLACEHOLDER_RE, replacePlaceholders } from '../../shared/placeholders.js'
import { pickNextTarget, runMapping } from '../composables/useConditions'
import { proLogicState } from '../../pro/renderer/logicState.js'
import { runCalculation } from '../../pro/renderer/composables/useCalculation'
import { createTracker } from '../../pro/renderer/tracking'
import { turnstileStore, holdForTurnstile, resetTurnstile } from '../../pro/renderer/turnstile.js'

const NOOP_TRACKER = { emit() {}, getCompleteEventId: () => '' }
import { richToHtml, escapeHtml } from '../rich'
import { progressDisplay as resolveProgress } from '../../shared/progress.js'

const VISIBLE_TYPES = ['welcome', 'choice', 'input', 'form', 'processing', 'result', 'link']

const isAutoStep = (type) => !VISIBLE_TYPES.includes(type)

const DATA_TYPES = ['choice', 'input', 'form']

const PROGRESS_TYPES = DATA_TYPES

function makeSessionId() {
  const bytes = new Uint8Array(16)
  globalThis.crypto.getRandomValues(bytes)
  return `funnelnode_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`
}

function serializeAnswer(value) {
  if (typeof File !== 'undefined' && value instanceof File) {
    return { file_name: value.name, file_size: value.size }
  }
  if (Array.isArray(value)) {
    return value.map(serializeAnswer)
  }
  return value
}

function longestRemaining(nodeId, byId, edgesBySource, stack = new Set()) {
  if (stack.has(nodeId)) {
    return 0
  }
  stack.add(nodeId)
  let best = 0
  for (const edge of edgesBySource[nodeId] ?? []) {
    const target = byId[edge.target]
    if (!target) {
      continue
    }
    if (target.type === 'result') {
      continue
    }
    const weight = PROGRESS_TYPES.includes(target.type) ? 1 : 0
    const length = weight + longestRemaining(target.id, byId, edgesBySource, stack)
    if (length > best) {
      best = length
    }
  }
  stack.delete(nodeId)
  return best
}

function trackView(config, tracker) {
  if (config.preview) {
    tracker.emit('funnel_view')
    return
  }
  if (!config.apiBase || !config.id) {
    return
  }
  const key = `funnelnode_viewed_${config.id}`
  try {
    if (window.sessionStorage.getItem(key)) {
      return
    }
    window.sessionStorage.setItem(key, '1')
  } catch {
  }
  const base = String(config.apiBase).replace(/\/$/, '')
  fetch(`${base}/funnel/${config.id}/view`, { method: 'POST', keepalive: true }).catch(() => {})
  tracker.emit('funnel_view')
}

export function createFunnelStore(config, labels) {
  const nodes = Array.isArray(config.graph?.nodes) ? config.graph.nodes : []
  const edges = Array.isArray(config.graph?.edges) ? config.graph.edges : []
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))

  const proActive = __FB_PRO__ && config.pro === true
  const tracker = __FB_PRO__ && proActive ? createTracker(config) : NOOP_TRACKER

  const edgesBySource = {}
  for (const edge of edges) {
    ;(edgesBySource[edge.source] ??= []).push(edge)
  }

  const startNode =
    nodes.find((n) => n.type === 'welcome' && !edges.some((e) => e.target === n.id)) ||
    nodes.find((n) => !edges.some((e) => e.target === n.id)) ||
    nodes[0]

  const store = reactive({
    nodes,
    edges,
    byId,
    locale: labels.locale,
    path: startNode ? [startNode.id] : [],
    answers: {},
    ...(__FB_PRO__ ? proLogicState() : {}),
    direction: 'forward',
    finished: false,
    sessionId: makeSessionId(),
    honeypot: '',
    ...(__FB_PRO__ ? turnstileStore(config) : {}),
    ...(__FB_PRO__ ? { _pro: proActive } : {}),
    _queue: [],
    _startedAt: 0,
    _token: '',
    _chain: null,
    _metaSent: false,
    _synced: false,
    _started: false,
    _completeFired: false,
    _lastSeenSent: null,

    get currentId() {
      return this.path[this.path.length - 1] ?? null
    },

    get currentStep() {
      return this.currentId ? this.byId[this.currentId] : null
    },

    get activeAnswers() {
      const active = {}
      for (const id of this.path) {
        if (this.answers[id] !== undefined) {
          active[id] = this.answers[id]
        }
      }
      return active
    },

    get stepIndex() {
      let count = 0
      for (const id of this.path) {
        const type = this.byId[id]?.type
        if (type === 'result') {
          count = 0
        } else if (PROGRESS_TYPES.includes(type)) {
          count += 1
        }
      }
      return count
    },

    get progressDisplay() {
      return resolveProgress(config.settings?.progress, {
        isQuestionStep: PROGRESS_TYPES.includes(this.currentStep?.type),
        isFirstSlide: this.isFirstSlide,
        stepTotal: this.stepTotal,
      })
    },

    get progressVisible() {
      return this.progressDisplay.visible
    },

    get isFirstSlide() {
      for (const id of this.path) {
        if (id === this.currentId) {
          return true
        }
        if (!isAutoStep(this.byId[id]?.type)) {
          return false
        }
      }
      return false
    },

    get stepTotal() {
      if (!this.currentId) {
        return this.stepIndex
      }
      return this.stepIndex + longestRemaining(this.currentId, this.byId, edgesBySource)
    },

    get canGoBack() {
      if (this.currentStep?.type === 'result' || this.currentStep?.type === 'processing') {
        return false
      }
      const skip = (type) => type === 'processing' || isAutoStep(type)
      return this.path.slice(0, -1).some((id) => !skip(this.byId[id]?.type))
    },

    setAnswer(stepId, answer) {
      this.answers[stepId] = answer
    },

    _resolveAutoStart() {
      let guard = 0
      while (
        this.currentStep &&
        isAutoStep(this.currentStep.type) &&
        guard < 50
      ) {
        guard += 1
        const current = this.currentStep
        this._runAuto(current)
        const targetId = pickNextTarget(current, this.edges, this)
        if (!targetId || !this.byId[targetId]) {
          return
        }
        this.path.push(targetId)
      }
    },

    next(originId) {
      if (originId && this.currentId !== originId) {
        return
      }
      this.direction = 'forward'
      let guard = 0
      const origin = this.currentStep
      let current = origin

      while (current && guard < 50) {
        guard += 1
        const targetId = pickNextTarget(current, this.edges, this)
        if (!targetId || !this.byId[targetId]) {
          this.finished = true
          this._emitComplete(origin)
          this.syncSubmission(origin, true)
          return
        }
        const target = this.byId[targetId]

        if (isAutoStep(target.type)) {
          this._runAuto(target)
          this.path.push(targetId)
          current = target
          continue
        }

        this.path.push(targetId)

        if (!this._started) {
          this._started = true
          tracker.emit('funnel_start', this._stepPayload(origin))
        }
        tracker.emit('step_view', this._stepPayload(target))

        const intermediateResult =
          target.type === 'result' &&
          target.data?.config?.intermediate === true &&
          this.edges.some((e) => e.source === target.id)
        const endsWithoutLead = target.type === 'result' && target.data?.config?.ends_without_lead === true
        const isComplete =
          (target.type === 'result' && !intermediateResult && !endsWithoutLead) ||
          target.type === 'link' ||
          (__FB_PRO__ && proActive && origin?.type === 'form' && origin.data?.config?.is_conversion === true)

        if (isComplete) {
          this._emitComplete(origin)
        }
        this.syncSubmission(origin, isComplete)
        this._touchSeen(endsWithoutLead)
        return
      }
    },

    _stepPayload(node) {
      return {
        step_id: node?.id ?? '',
        step_label: node?.data?.label ?? '',
        step_type: node?.type ?? '',
        step_index: this.stepIndex,
        steps_total: this.stepTotal,
      }
    },

    _emitComplete(origin) {
      if (this._completeFired) {
        return
      }
      this._completeFired = true
      tracker.emit('funnel_complete', {
        ...this._stepPayload(origin),
        ...(__FB_PRO__ ? { ab: { ...this.abAssignments } } : {}),
      })
    },

    _runAuto(node) {
      if (__FB_PRO__ && proActive) {
        if (node.type === 'calculation') {
          runCalculation(node, this)
        } else if (node.type === 'abtest') {
          this.assignVariant(node)
        } else if (node.type === 'mapping') {
          runMapping(node, this)
        }
      }
    },

    assignVariant(node) {
      if (!__FB_PRO__ || this.abAssignments[node.id]) {
        return
      }
      const variants = Array.isArray(node.data?.config?.variants) ? node.data.config.variants : []
      if (!variants.length) {
        return
      }
      const total = variants.reduce((sum, v) => sum + (Number(v.weight) || 0), 0)
      let pick = variants[0].id
      if (total > 0) {
        let roll = Math.random() * total
        for (const v of variants) {
          roll -= Number(v.weight) || 0
          if (roll < 0) {
            pick = v.id
            break
          }
        }
      } else {
        pick = variants[Math.floor(Math.random() * variants.length)].id
      }
      this.abAssignments[node.id] = pick

      const variant = variants.find((v) => v.id === pick)
      tracker.emit('ab_assign', {
        test_id: node.id,
        test_label: node.data?.label ?? '',
        variant_id: pick,
        variant_label: variant?.label ?? '',
      })
    },

    syncSubmission(step, completed) {
      if (config.preview || !step || !config.apiBase || !config.id) {
        return
      }
      const isData = DATA_TYPES.includes(step.type)
      if (!isData && !(completed && this._synced)) {
        return
      }

      const raw = this.answers[step.id] ?? {}
      const stepData = {}
      for (const [key, value] of Object.entries(raw)) {
        stepData[key] = serializeAnswer(value)
      }

      const payload = {
        session_id: this.sessionId,
        step_id: step.id,
        last_seen_step: this.currentId ?? step.id,
        step_data: stepData,
        completed: !!completed,
        hp: this.honeypot || '',
        path: [...this.path],
      }

      if (__FB_PRO__) {
        const calcKeys = Object.keys(this.calculations)
        if (calcKeys.length) {
          payload.calc = {}
          for (const key of calcKeys) {
            payload.calc[key] = this.calcFormatted[key] ?? String(this.calculations[key])
          }
        }

        if (Object.keys(this.abAssignments).length) {
          payload.ab = { ...this.abAssignments }
        }

        if (Object.keys(this.mappings).length) {
          payload.map = { ...this.mappings }
        }
      }

      if (completed && tracker.getCompleteEventId()) {
        payload.complete_event_id = tracker.getCompleteEventId()
      }

      if (!this._metaSent) {
        payload.meta = {
          referrer: document.referrer || '',
          page_url: window.location.href || '',
        }
        if (__FB_PRO__ && proActive) {
          const params = new URLSearchParams(window.location.search)
          Object.assign(payload.meta, {
            utm_source: params.get('utm_source') ?? '',
            utm_medium: params.get('utm_medium') ?? '',
            utm_campaign: params.get('utm_campaign') ?? '',
            utm_term: params.get('utm_term') ?? '',
            utm_content: params.get('utm_content') ?? '',
          })
        }
        this._metaSent = true
      }

      if (step.type === 'form') {
        const consentField = (step.data?.config?.fields ?? []).find((f) => f.type === 'consent')
        if (consentField && raw[consentField.id] === true) {
          payload.consent = {
            given: true,
            text:
              consentField.consent_text ||
              config.settings?.privacy?.consent_text ||
              labels('consent_default'),
          }
        }
      }

      this._synced = true
      this._lastSeenSent = payload.last_seen_step

      if (!(__FB_PRO__ && proActive)) {
        if (!completed) {
          if (!this._startedAt) {
            this._startedAt = Date.now()
          }
          this._queue.push(payload)
          return
        }
        const queued = this._queue.splice(0)
        if (this._startedAt) {
          payload.elapsed = Math.round((Date.now() - this._startedAt) / 1000)
        }
        if (queued.length) {
          payload.earlier = queued.map((p) => ({
            step_id: p.step_id,
            step_data: p.step_data,
          }))
          payload.meta = payload.meta ?? queued.find((p) => p.meta)?.meta
          payload.consent = payload.consent ?? queued.find((p) => p.consent)?.consent
        }
      }

      if (__FB_PRO__ && holdForTurnstile(this, payload)) {
        return
      }

      this._post(payload)
    },

    _post(payload) {
      const base = String(config.apiBase).replace(/\/$/, '')
      const send = () => {
        if (this._token) {
          payload.token = this._token
        }
        return fetch(`${base}/funnel/${config.id}/submission`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        })
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => {
            if (data?.token && data.session_id === payload.session_id && payload.session_id === this.sessionId) {
              this._token = String(data.token)
            }
          })
          .catch(() => {
          })
      }
      this._chain = this._chain ? this._chain.then(send) : send()
      return this._chain
    },

    _touchSeen(ended = false) {
      if (!(__FB_PRO__ && proActive) || config.preview || !config.apiBase || !config.id || !this._synced) {
        return
      }
      const seen = this.currentId
      if (!seen || (seen === this._lastSeenSent && !ended)) {
        return
      }
      this._lastSeenSent = seen
      const payload = {
        session_id: this.sessionId,
        step_id: seen,
        last_seen_step: seen,
        touch: true,
      }
      if (ended) {
        payload.ended = true
      }
      this._post(payload)
    },

    back() {
      if (this.path.length <= 1) {
        return
      }
      this.direction = 'back'
      this.path.pop()
      while (
        this.path.length > 1 &&
        (this.byId[this.currentId]?.type === 'processing' || isAutoStep(this.byId[this.currentId]?.type))
      ) {
        this.path.pop()
      }
      tracker.emit('step_view', this._stepPayload(this.currentStep))
    },

    markSeen() {
      trackView(config, tracker)
    },

    restart() {
      tracker.emit('funnel_restart', this._stepPayload(this.currentStep))
      this.direction = 'back'
      this.path = startNode ? [startNode.id] : []
      this.answers = {}
      if (__FB_PRO__) {
        Object.assign(this, proLogicState())
      }
      this.finished = false
      this.sessionId = makeSessionId()
      this.honeypot = ''
      this._queue = []
      this._startedAt = 0
      this._token = ''
      this._chain = null
      if (__FB_PRO__) {
        resetTurnstile(this)
      }
      this._metaSent = false
      this._synced = false
      this._started = false
      this._completeFired = false
      this._resolveAutoStart()
      if (this.currentStep) {
        tracker.emit('step_view', this._stepPayload(this.currentStep))
      }
    },
  })

  store._resolveAutoStart()

  if (store.currentStep) {
    tracker.emit('step_view', store._stepPayload(store.currentStep))
  }

  return store
}

export function resolveRich(text, store) {
  return resolvePlaceholders(richToHtml(text), store, true)
}

export function resolvePlaceholders(text, store, escapeValues = false) {
  if (!text) {
    return ''
  }

  const dict = {}

  for (const node of store.nodes) {
    const answer = store.activeAnswers[node.id]
    if (!answer) {
      continue
    }
    if (node.type === 'form') {
      const fields = node.data?.config?.fields ?? []
      for (const field of fields) {
        const raw = answer[field.id]
        const value = raw === undefined || raw === null ? '' : String(raw)
        dict[field.id] = value
        const type = field.type
        if ((type === 'email' || (__FB_PRO__ && type === 'phone')) && dict[type] === undefined) {
          dict[type] = value
        }
        if (type === 'text' && String(field.label).toLowerCase().includes('name') && dict.name === undefined) {
          dict.name = value
        }
      }
    }
    if (node.type === 'input' && answer.value !== undefined) {
      dict[node.id] = String(answer.value)
    }
    if (node.type === 'choice' && Array.isArray(answer.selected)) {
      const options = node.data?.config?.options ?? []
      const labels = answer.selected
        .map((id) => options.find((o) => o.id === id)?.label ?? '')
        .filter(Boolean)
      dict[node.id] = labels.join(', ')
    }
  }

  return replacePlaceholders(String(text), (key) => {
    if (__FB_PRO__ && key.startsWith('calc.')) {
      const calcKey = key.slice(5)
      return store.calcFormatted[calcKey] ?? (store.calculations[calcKey] != null ? String(store.calculations[calcKey]) : '')
    }
    if (__FB_PRO__ && key.startsWith('map.')) {
      const mapKey = key.slice(4)
      return store.mappings[mapKey] != null ? String(store.mappings[mapKey]) : ''
    }
    return dict[key] ?? ''
  }, escapeValues ? escapeHtml : (v) => v)
}

export { PLACEHOLDER_RE, replacePlaceholders }
