<template>
  <div class="panel">
    <header class="panel-head">
      <span class="panel-head__icon panel-head__icon--settings">
        <i class="ti ti-adjustments" aria-hidden="true"></i>
      </span>
      <span class="panel-head__name">{{ t('funnel_settings') }}</span>
    </header>

    <div v-if="ready" class="panel-body">
      <div class="acc-body">
        <div class="field">
          <label>{{ t('funnel_language_label') }}</label>
          <FbSegmented
            :model-value="funnelLocale"
            :options="[
              { label: 'Deutsch', value: 'de-DE' },
              { label: 'English', value: 'en-US' },
              { label: 'Français', value: 'fr-FR' },
            ]"
            :aria-label="t('funnel_language_label')"
            @update:model-value="setLocale"
          />
          <p class="hint">{{ t('funnel_language_hint') }}</p>
        </div>

        <hr />
        <FbSegmented
          v-model="activeTab"
          :options="[
            { label: t('tab_notifications'), value: 'notify' },
            { label: proLabel(t('tab_trust')), value: 'trust' },
            { label: t('tab_design'), value: 'design' },
            { label: proLabel(t('tab_tracking')), value: 'tracking' },
          ]"
          :aria-label="t('funnel_settings')"
        />

        <template v-if="activeTab === 'notify'">
        <FbToggle
          :model-value="email.notify_admin !== false"
          :label="t('notify_admin_label')"
          :description="t('notify_admin_hint')"
          @update:model-value="(v) => (email.notify_admin = v)"
        />
        <template v-if="email.notify_admin !== false">
          <div class="field">
            <label>{{ t('admin_email_label') }}</label>
            <FbInput v-model="email.admin_email" placeholder="lead@example.com, vertrieb@example.com" />
            <p class="hint">{{ t('admin_email_hint') }}</p>
            <p class="hint" :class="{ 'fs-fallback-warning': needsMailSetup }">
              <i v-if="needsMailSetup" class="ti ti-alert-triangle" aria-hidden="true"></i>
              {{ tf('effective_recipients', effectiveRecipients) }}
            </p>
          </div>
          <div class="field">
            <label>{{ t('subject_admin_label') }}</label>
            <FbTokenText key="fs-subject-admin" v-model="email.subject_admin" :tokens="mailTokens" :rich="false" />
          </div>
          <PlaceholderPalette v-if="mailTokens.length" :items="mailTokens" @insert="insertToken" />
        </template>

        <hr />
        <ProTeaser compact :feature="t('user_confirmation_label')" />

        <hr />
        <ProTeaser compact :feature="t('webhook_label')" />

        <hr />
        </template>

        <ProTeaser v-if="activeTab === 'trust'" :feature="t('tab_trust')" :text="t('trust_elements_hint')" />

        <template v-if="activeTab === 'design'">
          <ProTeaser compact :feature="t('tab_design')" :text="t('design_funnel_hint')" />

          <hr />
          <div class="field">
            <label>{{ t('progress_label') }}</label>
            <FbSelect
              :model-value="settingsRoot.progress || 'count'"
              :options="progressOptions"
              @update:model-value="(v) => (settingsRoot.progress = v)"
            />
            <p class="hint">{{ t('progress_hint') }}</p>
          </div>

          <FbToggle
            :model-value="settingsRoot.attention_nudge !== false"
            :label="t('nudge_label')"
            :description="t('nudge_hint')"
            @update:model-value="(v) => (settingsRoot.attention_nudge = v)"
          />
        </template>

        <ProTeaser v-if="activeTab === 'tracking'" :feature="t('tab_tracking')" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useVueFlow } from '@vue-flow/core'
import { useFunnelStore } from '../stores/funnel'
import { t, tf } from '../i18n'
import { useMailSetup } from '../composables/useMailSetup'
import { collectAllPlaceholders } from '../composables/usePlaceholders'
import { insertActiveToken } from '../composables/useTokenText'
import { isDark } from '../composables/useContrast'
import FbToggle from './ui/FbToggle.vue'
import FbInput from './ui/FbInput.vue'
import FbNumber from './ui/FbNumber.vue'
import FbSegmented from './ui/FbSegmented.vue'
import FbColorControl from './ui/FbColorControl.vue'
import FbTokenText from './ui/FbTokenText.vue'
import ImageListEditor from './ImageListEditor.vue'
import ImagePicker from './ImagePicker.vue'
import PlaceholderPalette from './PlaceholderPalette.vue'
import ProTeaser from './ProTeaser.vue'
import { isPro } from '../edition'

const proLabel = (label: string): string => (isPro ? label : `${label} · ${t('pro_badge')}`)

const store = useFunnelStore()
const { getNodes } = useVueFlow('wpfb')
const { needsMailSetup, effectiveRecipients } = useMailSetup()

const activeTab = ref('notify')

const funnelLocale = computed(() => {
  const lang = String((store.current?.settings as any)?.i18n?.locale ?? 'de-DE')
    .slice(0, 2)
    .toLowerCase()
  return lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : 'en-US'
})

function setLocale(locale: string): void {
  const settings = (store.current?.settings ?? {}) as Record<string, any>
  settings.i18n ??= {}
  settings.i18n.locale = locale
}

const mailTokens = computed(() =>
  collectAllPlaceholders(
    getNodes.value as any[],
    t('funnel_title_token'),
    t('date_token'),
    t('time_token')
  )
)

function insertToken(ph: string): void {
  insertActiveToken(ph)
}

const progressOptions = [
  { label: t('progress_count'), value: 'count' },
  { label: t('progress_bar_only'), value: 'bar' },
  { label: t('progress_from_second'), value: 'count_from_2' },
  { label: t('progress_off'), value: 'off' },
]

const showOnOptions = [
  { label: t('show_on_welcome'), value: 'welcome' },
  { label: t('show_on_welcome_form'), value: 'welcome_form' },
  { label: t('show_on_all'), value: 'all' },
]

watch(
  () => store.current,
  (current) => {
    if (!current) {
      return
    }
    const settings = (current.settings ??= {}) as Record<string, any>
    settings.email ??= {}
    settings.email.notify_admin ??= true
    settings.email.admin_email ??= ''
    settings.email.subject_admin ??= ''
    settings.attention_nudge ??= true
    settings.progress ??= 'count'
    if (__FB_PRO__) {
      settings.email.user_confirmation ??= false
      settings.email.user_email_field ??= ''
      settings.email.subject_user ??= ''
      settings.email.body_user ??= ''
      settings.webhook ??= {}
      settings.webhook.enabled ??= false
      settings.webhook.url ??= ''
      settings.webhook.secret ??= ''
      settings.webhook.signed_links ??= false
      settings.webhook.send_enrichment ??= false
      settings.tracking ??= {}
      settings.tracking.events ??= 'inherit'
      settings.tracking.meta_event ??= 'lead'
      settings.spam ??= {}
      settings.spam.turnstile ??= false
      settings.branding ??= {}
      settings.branding.primary_color ??= ''
      settings.branding.button_text_color ??= ''
      settings.branding.card_background ??= ''
      settings.branding.text_color ??= ''
      settings.trust_bar ??= {}
      const tb = settings.trust_bar
      tb.enabled ??= false
      tb.show_on ??= 'welcome_form'
      tb.headline ??= ''
      tb.rating ??= {}
      tb.rating.enabled ??= false
      tb.rating.value ??= 4.8
      tb.rating.count ??= 0
      tb.rating.source ??= 'Google'
      tb.rating.link_url ??= ''
      tb.logos ??= {}
      tb.logos.enabled ??= false
      tb.logos.slider ??= false
      tb.logos.style ??= 'gray'
      tb.logos.items ??= []
      tb.badges ??= {}
      tb.badges.enabled ??= false
      tb.badges.items ??= []
    }
  },
  { immediate: true }
)

const trust = computed<any>(() => store.current?.settings?.trust_bar ?? null)

const ready = computed<boolean>(() => !!store.current && (!__FB_PRO__ || !!trust.value))
const email = computed<any>(() => (store.current?.settings as any)?.email ?? {})
const webhook = computed<any>(() => (store.current?.settings as any)?.webhook ?? {})

const tracking = computed<any>(() => (store.current?.settings as any)?.tracking ?? {})

const globalTracking = (__FB_PRO__ ? window.funnelnodeBuilder?.tracking ?? {} : {}) as Record<string, any>
const globalEventsOn = __FB_PRO__ && globalTracking.events_enabled !== false
const globalMetaBridge = __FB_PRO__ && !!globalTracking.bridge_meta

const spam = computed<any>(() => (store.current?.settings as any)?.spam ?? {})

const branding = computed<any>(() => (store.current?.settings as any)?.branding ?? {})

const settingsRoot = computed<any>(() => (store.current?.settings ?? {}) as Record<string, any>)

const globalBranding = (window.funnelnodeBuilder?.branding ?? {}) as Record<string, string>

const isHex = (v: unknown): boolean => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(v ?? '').trim())

function effectiveColor(key: string, tokenDefault: string): string {
  if (isHex(branding.value[key])) return String(branding.value[key]).trim()
  if (isHex(globalBranding[key])) return String(globalBranding[key]).trim()
  return tokenDefault
}

const effectiveButtonText = computed(() => effectiveColor('button_text_color', '#ffffff'))

const autoTextColor = computed(() =>
  isDark(effectiveColor('card_background', '#ffffff')) ? '#f9fafb' : '#111827'
)

const turnstileReady = __FB_PRO__ && !!window.funnelnodeBuilder?.spam?.turnstile_ready
</script>

<style scoped>
.fs-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
</style>
