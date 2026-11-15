<template>
  <div class="wpfb-app" :class="{ 'is-editing': store.hasFunnelOpen }">
    <div v-if="!store.hasFunnelOpen" class="fb-shell">
      <RailNav active="funnels" />
      <div class="fb-shell__content">
        <div class="fb-shell__inner">
          <Dashboard v-if="store.statsFunnelId" :key="store.statsFunnelId" :funnel-id="store.statsFunnelId" />
          <FunnelList v-else />
        </div>
      </div>
    </div>

    <div v-else class="wpfb-editor">
      <Toolbar @close="store.closeFunnel()" />
      <div class="wpfb-workspace" data-tour="canvas">
        <div class="wpfb-editor__notices">
          <PublishNote />
        </div>
        <FunnelCanvas />
        <Sidebar />
      </div>
    </div>

    <SetupWizard v-if="wizardOpen && !store.hasFunnelOpen" @close="onWizardClose" />
    <TourGuide
      v-if="activeTour"
      :steps="activeTour === 'list' ? listSteps : builderSteps"
      @finish="endTour(true)"
      @dismiss="endTour(false)"
      @cta="tourCta"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useFunnelStore } from './stores/funnel'
import { useApi } from './composables/useApi'
import { listTourSteps, builderTourSteps } from './tours'
import { isProBuild } from './edition'
import Dashboard from './components/Dashboard.vue'
import FunnelList from './components/FunnelList.vue'
import LicenseBanner from '../pro/builder/components/LicenseBanner.vue'
import PublishNote from './components/PublishNote.vue'
import RailNav from './components/RailNav.vue'
import SetupWizard from './components/SetupWizard.vue'
import Toolbar from './components/Toolbar.vue'
import TourGuide from './components/TourGuide.vue'
import FunnelCanvas from './components/Canvas.vue'
import Sidebar from './components/Sidebar.vue'

const store = useFunnelStore()
const api = useApi()

const ob = window.funnelnodeBuilder?.onboarding
const wizardOpen = ref(!!ob?.canManage && (!ob?.wizardDone || !!ob?.forceWizard))
const tourListDone = ref(ob?.tourListDone !== false)
const tourBuilderDone = ref(ob?.tourBuilderDone !== false)
const activeTour = ref<null | 'list' | 'builder'>(null)

const listSteps = listTourSteps()
const builderSteps = builderTourSteps()

function startListTourIfPending(): void {
  if (!tourListDone.value && !store.hasFunnelOpen) {
    activeTour.value = 'list'
  }
}

function onWizardClose(action?: 'tour' | 'create'): void {
  wizardOpen.value = false
  if (action === 'create') {
    store.requestNewFunnel()
    return
  }
  if (action === 'tour') {
    tourListDone.value = false
    activeTour.value = 'list'
    return
  }
  startListTourIfPending()
}

function endTour(_completed: boolean): void {
  const key = activeTour.value === 'builder' ? 'tour_builder' : 'tour_list'
  if (activeTour.value === 'builder') {
    tourBuilderDone.value = true
  } else {
    tourListDone.value = true
  }
  activeTour.value = null
  api.completeOnboarding(key).catch(() => {
  })
}

function tourCta(): void {
  endTour(true)
  store.requestNewFunnel()
}

watch(
  () => store.hasFunnelOpen,
  (open) => {
    if (open && !tourBuilderDone.value) {
      window.setTimeout(() => {
        if (store.hasFunnelOpen) {
          activeTour.value = 'builder'
        }
      }, 500)
    }
    if (!open && activeTour.value === 'builder') {
      activeTour.value = null
    }
  }
)

onMounted(async () => {
  await store.fetchFunnels()

  if (window.funnelnodeBuilder.funnelId > 0) {
    await store.openFunnel(window.funnelnodeBuilder.funnelId)
  }

  if (!wizardOpen.value) {
    startListTourIfPending()
  }
})
</script>
