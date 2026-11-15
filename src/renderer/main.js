import { createApp } from 'vue'
import App from './App.vue'
import { createFunnelStore } from './stores/funnel'
import { createLabels } from './i18n'
import { createA11y } from './composables/useA11y'
import { getSessionId } from './composables/useSession'
import { onceVisible } from './composables/useVisibility'
import { createAttentionNudge } from './composables/useAttentionNudge'

import '../tabler-subset.css'

import './tokens.css'
import './global.css'

function mountFunnel(container) {
  const id = Number(container.dataset.funnel)
  const config = window.funnelnodeFunnels?.[id] ?? (__FB_PRO__ ? window.wpfbFunnels?.[id] : undefined)
  if (!config || container.dataset.wpfbMounted) {
    return
  }
  container.dataset.wpfbMounted = '1'

  const labels = createLabels(config.settings)
  const store = createFunnelStore(config, labels)
  const a11y = createA11y(container)

  config.sessionId = getSessionId(id)

  const app = createApp(App)
  app.provide('wpfbConfig', config)
  app.provide('wpfbLabels', labels)
  app.provide('wpfbStore', store)
  app.provide('wpfbA11y', a11y)
  app.provide('wpfbRoot', container)
  app.mount(container)
  a11y.attach()

  const nudge = createAttentionNudge(container, store, config)
  onceVisible(container, () => {
    store.markSeen()
    nudge.arm()
  })
}

function boot() {
  document.querySelectorAll('.wpfb-funnel[data-funnel]').forEach(mountFunnel)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot)
} else {
  boot()
}
