<template>
  <div class="panel">
    <header class="panel-head">
      <span class="panel-head__icon panel-head__icon--settings">
        <i class="ti ti-adjustments" aria-hidden="true"></i>
      </span>
      <span class="panel-head__name">{{ t('funnel_settings') }}</span>
    </header>

    <div v-if="trust" class="panel-body">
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
        <template v-if="isPro">
        <FbToggle
          :model-value="email.user_confirmation === true"
          :label="t('user_confirmation_label')"
          :description="t('user_confirmation_hint')"
          @update:model-value="(v) => (email.user_confirmation = v)"
        />
        <template v-if="email.user_confirmation === true">
          <div class="field">
            <label>{{ t('subject_user_label') }}</label>
            <FbTokenText key="fs-subject-user" v-model="email.subject_user" :tokens="mailTokens" :rich="false" />
          </div>
          <div class="field">
            <label>{{ t('body_user_label') }}</label>
            <FbTokenText key="fs-body-user" v-model="email.body_user" :tokens="mailTokens" multiline />
            <p class="hint">{{ t('body_user_editor_hint') }}</p>
          </div>
          <PlaceholderPalette v-if="mailTokens.length" :items="mailTokens" @insert="insertToken" />
        </template>
        </template>
        <ProTeaser v-else compact :feature="t('user_confirmation_label')" />

        <hr />
        <template v-if="isPro">
        <FbToggle
          :model-value="webhook.enabled === true"
          :label="t('webhook_label')"
          :description="t('webhook_hint')"
          @update:model-value="(v) => (webhook.enabled = v)"
        />
        <template v-if="webhook.enabled === true">
          <div class="field">
            <label>{{ t('webhook_url_label') }}</label>
            <FbInput v-model="webhook.url" placeholder="https://hooks.example.com/…" />
          </div>
          <div class="field">
            <label>{{ t('webhook_secret_label') }}</label>
            <FbInput v-model="webhook.secret" autocomplete="off" />
            <p class="hint">{{ t('webhook_secret_hint') }}</p>
          </div>
          <FbToggle
            :model-value="webhook.signed_links === true"
            :label="t('webhook_signed_label')"
            :description="t('webhook_signed_hint')"
            @update:model-value="(v) => (webhook.signed_links = v)"
          />
          <FbToggle
            :model-value="webhook.send_enrichment === true"
            :label="t('webhook_enrichment_label')"
            :description="t('webhook_enrichment_hint')"
            @update:model-value="(v) => (webhook.send_enrichment = v)"
          />
        </template>
        </template>
        <ProTeaser v-else compact :feature="t('webhook_label')" />

        <hr />
        <FbToggle
          v-if="isPro"
          :model-value="spam.turnstile === true"
          :label="t('turnstile_funnel_label')"
          :description="turnstileReady ? t('turnstile_funnel_hint') : t('turnstile_keys_missing')"
          :disabled="!turnstileReady"
          @update:model-value="(v) => (spam.turnstile = v)"
        />
        </template>

        <ProTeaser v-if="activeTab === 'trust' && !isPro" :feature="t('tab_trust')" :text="t('trust_elements_hint')" />
        <template v-else-if="activeTab === 'trust'">
        <p class="hint">{{ t('trust_elements_hint') }}</p>

        <FbToggle
          :model-value="trust.enabled === true"
          :label="t('show_trust_bar')"
          @update:model-value="(v) => (trust.enabled = v)"
        />

        <template v-if="trust.enabled === true">
          <div class="field">
            <label>{{ t('trust_show_on') }}</label>
            <FbSegmented
              :model-value="trust.show_on || 'welcome_form'"
              :options="showOnOptions"
              :aria-label="t('trust_show_on')"
              @update:model-value="(v) => (trust.show_on = v)"
            />
          </div>

          <div class="field">
            <label>{{ t('trust_headline_label') }}</label>
            <FbInput v-model="trust.headline" :placeholder="t('trust_headline_placeholder')" />
          </div>

          <hr />
          <FbToggle
            :model-value="trust.rating.enabled === true"
            :label="t('rating_section')"
            :description="t('rating_hint')"
            @update:model-value="(v) => (trust.rating.enabled = v)"
          />
          <template v-if="trust.rating.enabled === true">
            <div class="fs-grid">
              <div class="field">
                <label>{{ t('rating_value') }}</label>
                <FbNumber v-model="trust.rating.value" :min="0" :max="5" :step="0.1" />
              </div>
              <div class="field">
                <label>{{ t('rating_count') }}</label>
                <FbNumber v-model="trust.rating.count" :min="0" />
              </div>
            </div>
            <div class="field">
              <label>{{ t('rating_source') }}</label>
              <FbInput v-model="trust.rating.source" placeholder="Google" />
            </div>
            <div class="field">
              <label>{{ t('rating_link') }}</label>
              <FbInput v-model="trust.rating.link_url" placeholder="https://…" />
            </div>
          </template>

          <hr />
          <FbToggle
            :model-value="trust.logos.enabled === true"
            :label="t('logos_section')"
            :description="t('logos_hint')"
            @update:model-value="(v) => (trust.logos.enabled = v)"
          />
          <template v-if="trust.logos.enabled === true">
            <ImageListEditor :items="trust.logos.items" />
            <div class="field">
              <label>{{ t('logo_style_label') }}</label>
              <FbSegmented
                :model-value="trust.logos.style || 'gray'"
                :options="[
                  { label: t('logo_style_gray'), value: 'gray' },
                  { label: t('logo_style_color'), value: 'color' },
                  { label: t('logo_style_light'), value: 'light' },
                ]"
                :aria-label="t('logo_style_label')"
                @update:model-value="(v) => (trust.logos.style = v)"
              />
              <p class="hint">{{ t('logo_style_hint') }}</p>
            </div>
            <FbToggle
              :model-value="trust.logos.slider === true"
              :label="t('logo_slider')"
              :description="t('logo_slider_hint')"
              @update:model-value="(v) => (trust.logos.slider = v)"
            />
          </template>

          <hr />
          <FbToggle
            :model-value="trust.badges.enabled === true"
            :label="t('badges_section')"
            :description="t('badges_hint')"
            @update:model-value="(v) => (trust.badges.enabled = v)"
          />
          <ImageListEditor v-if="trust.badges.enabled === true" :items="trust.badges.items" />
        </template>
        </template>

        <template v-if="activeTab === 'design'">
<template v-if="isPro">
          <p class="hint">{{ t('design_funnel_hint') }}</p>

          <FbColorControl
            :model-value="branding.primary_color || ''"
            :label="t('branding_primary')"
            :contrast-against="effectiveButtonText"
            :fallback="globalBranding.primary_color || '#4f46e5'"
            @update:model-value="(v) => (branding.primary_color = v)"
          />
          <FbColorControl
            :model-value="branding.button_text_color || ''"
            :label="t('brand_button_text')"
            :fallback="globalBranding.button_text_color || '#ffffff'"
            @update:model-value="(v) => (branding.button_text_color = v)"
          />
          <FbColorControl
            :model-value="branding.card_background || ''"
            :label="t('brand_card_bg')"
            :fallback="globalBranding.card_background || '#ffffff'"
            @update:model-value="(v) => (branding.card_background = v)"
          />
          <FbColorControl
            :model-value="branding.text_color || ''"
            :label="t('brand_text_color')"
            :fallback="autoTextColor"
            @update:model-value="(v) => (branding.text_color = v)"
          />
          <p class="hint">{{ t('design_funnel_inherit_hint') }}</p>
          </template>
          <ProTeaser v-else compact :feature="t('tab_design')" :text="t('design_funnel_hint')" />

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

        <ProTeaser v-if="activeTab === 'tracking' && !isPro" :feature="t('tab_tracking')" />
        <template v-else-if="activeTab === 'tracking'">
          <p class="hint">{{ t('funnel_tracking_hint') }}</p>

          <div class="field">
            <label>{{ t('tracking_events_title') }}</label>
            <FbSegmented
              v-model="tracking.events"
              :options="[
                { label: tf('tracking_inherit_std', globalEventsOn ? t('label_on') : t('label_off')), value: 'inherit' },
                { label: t('label_on'), value: 'on' },
                { label: t('label_off'), value: 'off' },
              ]"
              :aria-label="t('tracking_events_title')"
            />
          </div>

          <template v-if="globalMetaBridge">
            <hr />
            <div class="field">
              <label>{{ t('meta_event_label') }}</label>
              <FbSelect
                v-model="tracking.meta_event"
                :options="[
                  { label: 'Lead', value: 'lead' },
                  { label: 'SubmitApplication', value: 'submit_application' },
                  { label: 'Schedule', value: 'schedule' },
                  { label: 'CompleteRegistration', value: 'complete_registration' },
                  { label: 'Contact', value: 'contact' },
                ]"
              />
              <p class="hint">{{ t('meta_event_hint') }}</p>
            </div>
          </template>
        </template>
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
    settings.attention_nudge ??= true
    settings.progress ??= 'count'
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
  },
  { immediate: true }
)

const trust = computed<any>(() => store.current?.settings?.trust_bar ?? null)
const email = computed<any>(() => (store.current?.settings as any)?.email ?? {})
const webhook = computed<any>(() => (store.current?.settings as any)?.webhook ?? {})

const tracking = computed<any>(() => (store.current?.settings as any)?.tracking ?? {})

const globalTracking = (window.wpfbBuilder?.tracking ?? {}) as Record<string, any>
const globalEventsOn = globalTracking.events_enabled !== false
const globalMetaBridge = !!globalTracking.bridge_meta

const spam = computed<any>(() => (store.current?.settings as any)?.spam ?? {})

const branding = computed<any>(() => (store.current?.settings as any)?.branding ?? {})

const settingsRoot = computed<any>(() => (store.current?.settings ?? {}) as Record<string, any>)

const globalBranding = (window.wpfbBuilder?.branding ?? {}) as Record<string, string>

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

const turnstileReady = !!window.wpfbBuilder?.spam?.turnstile_ready
</script>

<style scoped>
.fs-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
</style>
