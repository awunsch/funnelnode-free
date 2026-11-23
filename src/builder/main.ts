import '../pro/shared/result-blocks-pro.js'
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import FbButton from './components/ui/FbButton.vue'
import FbInput from './components/ui/FbInput.vue'
import FbTextarea from './components/ui/FbTextarea.vue'
import FbSelect from './components/ui/FbSelect.vue'
import FbSegmented from './components/ui/FbSegmented.vue'
import FbToggle from './components/ui/FbToggle.vue'
import FbNumber from './components/ui/FbNumber.vue'
import FbBadge from './components/ui/FbBadge.vue'

import App from './App.vue'
import GlobalSettings from './GlobalSettings.vue'

import '@fontsource/instrument-sans/latin-400.css'
import '@fontsource/instrument-sans/latin-500.css'
import '@fontsource/instrument-sans/latin-600.css'
import '@fontsource/instrument-sans/latin-700.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/jetbrains-mono/latin-600.css'
import '../tabler-subset.css'

import './tokens.css'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import './style.css'
import '../pro/builder/pro.css'

function registerUi(app: ReturnType<typeof createApp>): void {
  app.component('FbButton', FbButton)
  app.component('FbInput', FbInput)
  app.component('FbTextarea', FbTextarea)
  app.component('FbSelect', FbSelect)
  app.component('FbSegmented', FbSegmented)
  app.component('FbToggle', FbToggle)
  app.component('FbNumber', FbNumber)
  app.component('FbBadge', FbBadge)
}

const el = document.getElementById('funnelnode-builder')

if (el) {
  const app = createApp(App)
  app.use(createPinia())
  registerUi(app)
  app.mount(el)
}

const settingsEl = document.getElementById('funnelnode-settings')

if (settingsEl) {
  const app = createApp(GlobalSettings)
  registerUi(app)
  app.mount(settingsEl)
}
