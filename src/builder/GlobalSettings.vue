<template>
  <div class="funnelnode-settings">
    <div class="gs-shell">
      <RailNav active="settings" />
      <div class="gs-main">
      <header class="fb-toolbar gs-toolbar">
        <span class="gs-toolbar__icon"><i class="ti ti-adjustments" aria-hidden="true"></i></span>
        <span class="gs-toolbar__title">{{ t('settings_page_title') }}</span>

        <span class="gs-toolbar__spacer"></span>

        <span v-if="message" class="gs-message" :class="{ 'gs-error': messageIsError }">
          <i :class="['ti', messageIsError ? 'ti-alert-triangle' : 'ti-check']" aria-hidden="true"></i>{{ message }}
        </span>
        <span class="fb-toolbar__divider"></span>
        <FbButton variant="primary" size="sm" icon="ti-device-floppy" :disabled="saving || !loaded" @click="save">
          {{ t('save_settings') }}
        </FbButton>
      </header>

      <div class="gs-body">
        <div v-if="!loaded" class="gs-loading">{{ t('loading') }}</div>

        <div v-else class="gs-layout">
      <nav class="gs-nav" role="tablist" :aria-label="t('funnel_settings')">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          class="gs-nav__item"
          :class="{ 'is-active': active === tab.id }"
          :aria-selected="active === tab.id"
          @click="active = tab.id"
        >
          <span class="gs-nav__icon"><i :class="['ti', tab.icon]" aria-hidden="true"></i></span>
          {{ tab.label }}
          <FbProBadge v-if="tab.pro" class="gs-nav__pro" />
        </button>
      </nav>

      <div class="gs-panel">
      <section v-show="active === 'email'" class="gs-section">
        <h2>{{ t('sender_section') }}</h2>
        <div class="gs-grid">
          <div class="field">
            <label>{{ t('from_name_label') }}</label>
            <FbInput v-model="settings.email.from_name" placeholder="Funnel Leads" />
          </div>
          <div class="field">
            <label>{{ t('from_email_label') }}</label>
            <FbInput v-model="settings.email.from_email" type="email" placeholder="leads@example.com" />
          </div>
        </div>
        <p class="hint">{{ t('sender_hint') }}</p>

        <hr />
        <h2>{{ t('transport_label') }}</h2>
        <ProTeaser compact :feature="t('transport_smtp')" />

        <div class="gs-testrow">
          <FbInput v-model="testRecipient" type="email" :placeholder="t('test_recipient_placeholder')" class="gs-testinput" />
          <FbButton variant="secondary" size="sm" icon="ti-send" :disabled="testing" @click="sendTest">
            {{ t('send_test') }}
          </FbButton>
          <span v-if="testResult" class="hint" :class="{ 'gs-error': !testResult.ok }">
            {{ testResult.ok ? tf('test_sent_to', testResult.recipient) : tf('test_failed', testResult.error || '?') }}
          </span>
        </div>
        <pre v-if="testResult && !testResult.ok && testResult.transcript?.length" class="gs-transcript">{{ testResult.transcript.join('\n') }}</pre>
        <p class="hint">{{ t('test_save_hint') }}</p>

        <hr />
        <h2>{{ t('mail_log_title') }}</h2>
        <p v-if="!mailLog.length" class="hint">{{ t('mail_log_empty') }}</p>
        <table v-else class="gs-log">
          <thead>
            <tr>
              <th>{{ t('log_date') }}</th>
              <th>{{ t('log_recipient') }}</th>
              <th>{{ t('log_subject') }}</th>
              <th>{{ t('log_status') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in mailLog" :key="row.id">
              <td>{{ formatDate(row.created_at) }}</td>
              <td>{{ row.recipient }}</td>
              <td>{{ row.subject }}</td>
              <td>
                <span v-if="row.status === 'sent'" class="gs-ok">{{ t('log_sent') }}</span>
                <span v-else class="gs-error" :title="row.error || ''">{{ t('log_failed') }}<template v-if="row.error"> — {{ row.error }}</template></span>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section v-show="active === 'mail_template'" class="gs-section">
        <ProTeaser :feature="t('tab_mail_template')" />
      </section>

      <section v-show="active === 'recipients'" class="gs-section">
        <h2>{{ t('recipients_section') }}</h2>
        <div class="field">
          <label>{{ t('default_recipients_label') }}</label>
          <FbInput v-model="settings.email.default_recipients" placeholder="lead@example.com, vertrieb@example.com" />
        </div>
        <p class="hint">{{ t('default_recipients_hint') }}</p>
      </section>

      <section v-show="active === 'privacy'" class="gs-section">
        <h2>{{ t('privacy_section') }}</h2>
        <div class="field">
          <label>{{ t('retention_label') }}</label>
          <FbNumber v-model="settings.privacy.retention_days" :min="0" />
          <p class="hint">{{ t('retention_hint') }}</p>
        </div>
        <FbToggle v-model="settings.privacy.anonymize_ip" :label="t('anonymize_ip_label')" />
        <FbToggle v-model="settings.privacy.store_user_agent" :label="t('store_ua_label')" />
        <div class="field">
          <label>{{ t('consent_default_label') }}</label>
          <FbTextarea
            v-model="settings.privacy.consent_text"
            :rows="2"
            :placeholder="t('default_consent_text')"
          />
          <p class="hint">{{ t('consent_default_hint') }}</p>
        </div>

        <hr />
        <h2>{{ t('spam_section') }}</h2>
        <FbToggle v-model="settings.spam.honeypot" :label="t('honeypot_label')" />
        <div class="field">
          <label>{{ t('min_seconds_label') }}</label>
          <FbNumber v-model="settings.spam.min_completion_seconds" :min="0" />
        </div>
        <ProTeaser compact :feature="t('turnstile_funnel_label')" />
      </section>

      <section v-show="active === 'tracking'" class="gs-section">
        <ProTeaser :feature="t('tab_tracking')" />
      </section>

      <section v-show="active === 'branding'" class="gs-section">
        <div class="gs-brand">
          <div class="gs-brand__controls">
            <h2>{{ t('brand_colors_title') }}</h2>
            <FbColorControl
              v-model="branding.primary_color"
              :label="t('branding_primary')"
              :contrast-against="effectiveButtonText"
              fallback="#4f46e5"
            />
            <FbColorControl v-model="branding.button_text_color" :label="t('brand_button_text')" fallback="#ffffff" />
            <FbColorControl v-model="branding.card_background" :label="t('brand_card_bg')" fallback="#ffffff" />
            <FbColorControl v-model="branding.text_color" :label="t('brand_text_color')" :fallback="autoTextColor" />
            <p class="hint">{{ t('brand_text_hint') }}</p>

            <hr />
            <h2>{{ t('a11y_title') }}</h2>
            <div class="gs-a11y">
              <p class="gs-a11y__intro">{{ t('a11y_intro') }}</p>
              <div v-for="check in a11yChecks" :key="check.label" class="gs-a11y__row" :class="{ 'is-fail': !check.ok }">
                <i class="ti" :class="check.ok ? 'ti-circle-check' : 'ti-alert-triangle'" aria-hidden="true"></i>
                <span class="gs-a11y__label">{{ check.label }}</span>
                <span class="gs-a11y__ratio">{{ (Math.floor(check.ratio * 10) / 10).toFixed(1).replace('.', ',') }}:1</span>
                <span class="gs-a11y__verdict">{{ check.ok ? t('a11y_pass') : t('a11y_fail') }}</span>
              </div>
            </div>

            <hr />
            <h2>{{ t('brand_buttons_title') }}</h2>
            <FbSlider v-model="brandingRadius" :min="0" :max="24" unit="px" :label="t('branding_radius')" />
            <FbToggle v-model="branding.button_uppercase" :label="t('brand_uppercase')" />
            <div class="field">
              <label>{{ t('tpl_shadow') }}</label>
              <FbSegmented
                v-model="branding.card_shadow"
                :options="[
                  { label: t('shadow_none'), value: 'none' },
                  { label: t('shadow_soft'), value: 'soft' },
                  { label: t('shadow_strong'), value: 'strong' },
                ]"
                :aria-label="t('tpl_shadow')"
              />
            </div>
            <div class="field">
              <label>{{ t('brand_progress_style') }}</label>
              <FbSegmented
                v-model="branding.progress_style"
                :options="[
                  { label: t('progress_bar'), value: 'bar' },
                  { label: t('progress_dots'), value: 'dots' },
                ]"
                :aria-label="t('brand_progress_style')"
              />
            </div>

            <hr />
            <h2>{{ t('brand_fonts_title') }}</h2>
            <FbSegmented
              v-model="branding.font_source"
              :options="[
                { label: t('brand_font_system'), value: 'system' },
                { label: t('brand_font_theme'), value: 'theme' },
              ]"
              :aria-label="t('brand_fonts_title')"
            />
            <p class="hint">{{ t('brand_font_hint') }}</p>

            <hr />
            <h2>{{ t('brand_fsizes_title') }}</h2>
            <p class="hint">{{ t('brand_fsizes_hint') }}</p>
            <div class="gs-fsizes">
              <div class="gs-fsizes__head">
                <span></span>
                <span>{{ t('fsize_min') }}</span>
                <span></span>
                <span>{{ t('fsize_max') }}</span>
              </div>
              <div v-for="row in fontSizeRows" :key="row.key" class="gs-fsizes__row">
                <span class="gs-fsizes__label">{{ row.label }}</span>
                <FbNumber
                  :model-value="branding.font_sizes[row.key].min"
                  :min="8"
                  :max="120"
                  zero-empty
                  :placeholder="row.def"
                  :aria-label="`${row.label} — ${t('fsize_min')}`"
                  @update:model-value="(v) => (branding.font_sizes[row.key].min = v)"
                />
                <span class="gs-fsizes__sep">–</span>
                <FbNumber
                  :model-value="branding.font_sizes[row.key].max"
                  :min="8"
                  :max="120"
                  zero-empty
                  :placeholder="row.def"
                  :aria-label="`${row.label} — ${t('fsize_max')}`"
                  @update:model-value="(v) => (branding.font_sizes[row.key].max = v)"
                />
              </div>
            </div>

            <hr />
            <h2>{{ t('branding_logo') }}</h2>
            <ImagePicker v-model="branding.logo_url" fit="contain" />
            <p class="hint">{{ t('brand_logo_hint') }}</p>
            <p v-if="logoIsSvg" class="hint hint--warn">
              <i class="ti ti-alert-triangle" aria-hidden="true"></i>{{ t('brand_logo_svg_warning') }}
            </p>
          </div>

          <aside class="gs-brand__preview">
            <span class="gs-brand__preview-title">{{ t('brand_preview_title') }}</span>
            <div class="gs-brand-sample" :style="sampleVars">
              <div v-if="branding.progress_style === 'dots'" class="sample-dots">
                <span v-for="i in 5" :key="i" class="sample-dot" :class="{ 'is-done': i <= 2 }"></span>
              </div>
              <div v-else class="sample-track"><span class="sample-fill"></span></div>
              <div class="sample-heading">{{ t('brand_sample_heading') }}</div>
              <div class="sample-text">{{ t('brand_sample_text') }}</div>
              <div class="sample-choice is-selected">
                <span>{{ t('brand_sample_opt1') }}</span>
                <span class="sample-choice__radio is-checked"></span>
              </div>
              <div class="sample-choice">
                <span>{{ t('brand_sample_opt2') }}</span>
                <span class="sample-choice__radio"></span>
              </div>
              <div class="sample-actions">
                <span class="sample-back">← {{ t('back') }}</span>
                <button type="button" class="sample-btn">{{ t('next') }}</button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section v-show="active === 'advanced'" class="gs-section">
        <h2>{{ t('advanced_section') }}</h2>
        <FbToggle
          v-model="settings.advanced.delete_on_uninstall"
          :label="t('delete_uninstall_label')"
          :description="t('delete_uninstall_hint')"
        />

        <hr />
        <h2>{{ t('onboarding_section') }}</h2>
        <div class="gs-onboarding-actions">
          <FbButton variant="secondary" size="sm" icon="ti-sparkles" @click="rerunWizard">
            {{ t('rerun_wizard') }}
          </FbButton>
          <FbButton variant="secondary" size="sm" icon="ti-route" :loading="resettingTours" @click="rerunTours">
            {{ t('rerun_tours') }}
          </FbButton>
        </div>
        <p v-if="toursReset" class="hint">{{ t('rerun_tours_done') }}</p>
      </section>
        </div>
        </div>
      </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useApi } from './composables/useApi'
import { contrastRatio, isDark, mixHex } from './composables/useContrast'
import { t, tf } from './i18n'
import ImagePicker from './components/ImagePicker.vue'
import LicenseBanner from '../pro/builder/components/LicenseBanner.vue'
import ProTeaser from './components/ProTeaser.vue'
import FbProBadge from './components/ui/FbProBadge.vue'
import { isPro, isProBuild } from './edition'
import { useMailSettings } from '../pro/builder/settings/useMailSettings'
import RailNav from './components/RailNav.vue'
import FbColorControl from './components/ui/FbColorControl.vue'
import FbSlider from './components/ui/FbSlider.vue'
import FbTokenText from './components/ui/FbTokenText.vue'

const api = useApi()

const active = ref('email')
const loaded = ref(false)
const saving = ref(false)
const testing = ref(false)
const message = ref('')
const messageIsError = ref(false)
const testRecipient = ref('')
const testResult = ref<{ ok: boolean; recipient: string; error: string; transcript?: string[] } | null>(null)
const mailLog = ref<Array<Record<string, any>>>([])

const settings = reactive<Record<string, any>>({})
const branding = reactive<Record<string, any>>({
  primary_color: '',
  button_text_color: '',
  card_background: '',
  text_color: '',
  logo_url: '',
  button_radius: '',
  button_uppercase: false,
  card_shadow: 'soft',
  progress_style: 'bar',
  font_source: 'system',
  font_sizes: {
    heading: { min: 0, max: 0 },
    body: { min: 0, max: 0 },
    button: { min: 0, max: 0 },
    checkbox: { min: 0, max: 0 },
  },
})

const fontSizeRows = [
  { key: 'heading', label: t('fsize_heading'), def: '25' },
  { key: 'body', label: t('fsize_body'), def: '16' },
  { key: 'button', label: t('fsize_button'), def: '16' },
  { key: 'checkbox', label: t('fsize_checkbox'), def: '16' },
]

function previewSize(key: string, fallback: number): string {
  const row = (branding.font_sizes ?? {})[key] ?? {}
  const size = Number(row.max) || Number(row.min) || fallback
  return `${size}px`
}

const isHex = (v: unknown): boolean => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(v ?? '').trim())

const effectiveButtonText = computed(() =>
  isHex(branding.button_text_color) ? String(branding.button_text_color).trim() : '#ffffff'
)

const effectiveCardBg = computed(() =>
  isHex(branding.card_background) ? String(branding.card_background).trim() : '#ffffff'
)

const autoTextColor = computed(() => (isDark(effectiveCardBg.value) ? '#f9fafb' : '#111827'))

const logoIsSvg = computed(() => /\.svg$/i.test((branding.logo_url || '').split(/[?#]/)[0]))

const effectiveText = computed(() =>
  isHex(branding.text_color) ? String(branding.text_color).trim() : autoTextColor.value
)

const effectiveMuted = computed(() => {
  if (isHex(branding.text_color)) {
    return effectiveText.value
  }
  if (isDark(effectiveCardBg.value)) {
    return mixHex('#f9fafb', effectiveCardBg.value, 0.62)
  }
  return '#6b7280'
})

const effectivePrimary = computed(() =>
  isHex(branding.primary_color) ? String(branding.primary_color).trim() : '#4f46e5'
)

const a11yChecks = computed(() => {
  const check = (label: string, a: string, b: string) => {
    const ratio = contrastRatio(a, b) ?? 0
    return { label, ratio, ok: ratio >= 4.5 }
  }
  return [
    check(t('a11y_check_button'), effectivePrimary.value, effectiveButtonText.value),
    check(t('a11y_check_text'), effectiveText.value, effectiveCardBg.value),
    check(t('a11y_check_muted'), effectiveMuted.value, effectiveCardBg.value),
  ]
})

const brandingRadius = computed<number>({
  get: () => {
    const n = parseInt(String(branding.button_radius), 10)
    return Number.isNaN(n) ? 12 : n
  },
  set: (v) => {
    branding.button_radius = String(v)
  },
})

const sampleVars = computed(() => {
  const dark = isDark(effectiveCardBg.value)
  return {
    '--sp': effectivePrimary.value,
    '--sbt': effectiveButtonText.value,
    '--sbg': effectiveCardBg.value,
    '--stx': effectiveText.value,
    '--stm': effectiveMuted.value,
    '--sbd': dark ? 'rgba(255, 255, 255, 0.18)' : '#e5e7eb',
    '--sr': `${brandingRadius.value}px`,
    '--st': branding.button_uppercase ? 'uppercase' : 'none',
    '--sls': branding.button_uppercase ? '0.04em' : 'normal',
    '--ssh':
      branding.card_shadow === 'none'
        ? 'none'
        : branding.card_shadow === 'strong'
          ? '0 12px 40px rgba(17, 24, 39, 0.16)'
          : '0 4px 24px rgba(17, 24, 39, 0.08)',
    '--sfh': previewSize('heading', 25),
    '--sfb': previewSize('body', 16),
    '--sfbtn': previewSize('button', Number(branding.font_sizes?.body?.max) || 16),
    fontFamily:
      branding.font_source === 'theme'
        ? 'inherit'
        : 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  }
})

const resettingTours = ref(false)
const toursReset = ref(false)

function rerunWizard(): void {
  const base = window.funnelnodeBuilder?.nav?.funnels || '#'
  window.location.href = `${base}&funnelnode_wizard=1`
}

async function rerunTours(): Promise<void> {
  resettingTours.value = true
  try {
    await api.resetTours()
    toursReset.value = true
  } catch (error) {
    message.value = error instanceof Error ? error.message : String(error)
    messageIsError.value = true
  } finally {
    resettingTours.value = false
  }
}

const tabs = [
  { id: 'email', label: t('tab_email'), icon: 'ti-mail', pro: false },
  { id: 'mail_template', label: t('tab_mail_template'), icon: 'ti-template', pro: true },
  { id: 'recipients', label: t('tab_recipients'), icon: 'ti-users', pro: false },
  { id: 'privacy', label: t('tab_privacy'), icon: 'ti-shield-lock', pro: false },
  { id: 'tracking', label: t('tab_tracking'), icon: 'ti-chart-line', pro: true },
  { id: 'branding', label: t('tab_branding'), icon: 'ti-palette', pro: false },
  { id: 'advanced', label: t('tab_advanced'), icon: 'ti-settings', pro: false },
]

const mailPro = (__FB_PRO__ ? useMailSettings(settings, branding) : null)!

onMounted(async () => {
  const [loadedSettings, loadedBranding, log] = await Promise.all([
    api.getSettings(),
    api.getBranding(),
    api.getMailLog(),
  ])
  Object.assign(settings, loadedSettings)
  Object.assign(branding, loadedBranding)
  mailLog.value = log
  loaded.value = true
})

async function save(): Promise<void> {
  saving.value = true
  message.value = ''
  messageIsError.value = false
  try {
    const savedSettings = await api.saveSettings(settings)
    Object.assign(settings, savedSettings)
    Object.assign(branding, await api.saveBranding(branding))
    message.value = t('settings_saved')
    window.setTimeout(() => (message.value = ''), 3000)
  } catch (error) {
    message.value = error instanceof Error ? error.message : String(error)
    messageIsError.value = true
  } finally {
    saving.value = false
  }
}

async function sendTest(): Promise<void> {
  testing.value = true
  testResult.value = null
  try {
    testResult.value = await api.sendTestMail(testRecipient.value)
    mailLog.value = await api.getMailLog()
  } catch (error) {
    testResult.value = {
      ok: false,
      recipient: '',
      error: error instanceof Error ? error.message : String(error),
    }
  } finally {
    testing.value = false
  }
}

function formatDate(value: string): string {
  const date = new Date(`${value}Z`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

</script>

<style scoped>
.funnelnode-settings {
  font-family: var(--fb-font-ui);
  color: var(--fb-ink);
}

.gs-shell {
  display: flex;
  align-items: stretch;
  background: var(--fb-bg, #f4f5fa);
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-lg, 12px);
  overflow: hidden;
  height: calc(100vh - var(--wp-admin--admin-bar--height, 32px) - 44px);
}

.gs-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.gs-main .gs-body {
  flex: 1;
  overflow: auto;
}

.gs-toolbar {
  border-radius: 0;
}

.gs-toolbar__icon {
  width: 28px;
  height: 28px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--fb-radius-sm);
  background: var(--fb-primary-soft);
  color: var(--fb-primary);
  font-size: 16px;
}

.gs-toolbar__title {
  font-size: var(--fb-text-base);
  font-weight: 600;
  color: var(--fb-ink);
}

.gs-toolbar__spacer { flex: 1; }

.gs-body {
  padding: 20px;
}

.gs-layout {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.gs-nav {
  flex: none;
  width: 232px;
  display: grid;
  gap: 2px;
  background: var(--fb-surface);
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-lg, 12px);
  padding: 8px;
  position: sticky;
  top: 0;
}

.gs-nav__pro { margin-inline-start: auto; }

.gs-nav__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 9px 10px;
  border-radius: var(--fb-radius-md);
  font-family: inherit;
  font-size: var(--fb-text-base);
  color: var(--fb-ink-muted, var(--fb-ink));
  text-align: start;
  cursor: pointer;
  transition: background var(--fb-dur-fast) var(--fb-ease), color var(--fb-dur-fast) var(--fb-ease);
}

.gs-nav__icon {
  width: 26px;
  height: 26px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--fb-radius-sm);
  font-size: 15px;
}

.gs-nav__item:hover { background: var(--fb-primary-soft); color: var(--fb-primary); }

.gs-nav__item.is-active {
  background: var(--fb-primary-soft);
  color: var(--fb-primary);
  font-weight: 600;
}

.gs-nav__item.is-active .gs-nav__icon {
  background: var(--fb-primary);
  color: #fff;
}

@media (max-width: 782px) {
  .gs-layout { flex-direction: column; }
  .gs-nav {
    position: static;
    width: 100%;
    display: flex;
    flex-wrap: wrap;
  }
}

.gs-message {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--fb-text-sm);
  color: var(--fb-success, #0e9f6e);
}

.gs-panel {
  flex: 1;
  min-width: 0;
  background: var(--fb-surface);
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-lg, 12px);
  padding: 24px;
}

.gs-section { display: grid; gap: 14px; }

.gs-section h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.gs-section hr {
  border: 0;
  border-top: 1px solid var(--fb-line, #e5e7eb);
  margin: 8px 0;
  width: 100%;
}

.gs-section .field { display: flex; flex-direction: column; gap: 6px; }

.gs-section .field > label { font-size: var(--fb-text-sm); font-weight: 500; }

.gs-section .hint {
  margin: 0;
  font-size: var(--fb-text-sm);
  color: var(--fb-ink-muted, #6b7280);
}
.gs-section .hint--warn {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 6px;
  color: var(--fb-warning);
}
.gs-section .hint--warn .ti { flex: none; margin-top: 1px; }

.gs-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.gs-span2 { grid-column: span 2; }

.gs-testrow { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }

.gs-transcript {
  margin: 0;
  padding: 10px 12px;
  border-radius: var(--fb-radius-md);
  background: #1e1e2e;
  color: #cdd6f4;
  font-family: var(--fb-font-mono, monospace);
  font-size: 12px;
  line-height: 1.6;
  overflow-x: auto;
  white-space: pre-wrap;
}

.gs-log {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--fb-text-sm);
}

.gs-log th, .gs-log td {
  text-align: left;
  padding: 8px 10px;
  border-bottom: 1px solid var(--fb-line, #e5e7eb);
  vertical-align: top;
}

.gs-ok { color: var(--fb-success, #0e9f6e); font-weight: 600; }
.gs-error { color: var(--fb-danger, #dc2626); }

.gs-important {
  padding: 8px 12px;
  border-radius: var(--fb-radius-md);
  background: color-mix(in srgb, #d97706 10%, var(--fb-surface));
  color: #92400e;
}

.gs-colorrow { display: flex; gap: 10px; align-items: center; }

.gs-color {
  width: 44px;
  height: 36px;
  padding: 2px;
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-md);
  background: var(--fb-surface);
  cursor: pointer;
}

.gs-loading { padding: 40px 0; color: var(--fb-ink-muted, #6b7280); }

.gs-tpl {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.gs-tpl__controls {
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 14px;
}

.gs-tpl__preview {
  flex: none;
  width: 46%;
  position: sticky;
  top: 0;
  display: grid;
  gap: 10px;
}

.gs-tpl__preview h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.gs-tpl__frame {
  width: 100%;
  height: 540px;
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-lg, 12px);
  background: #fff;
  pointer-events: none;
}

@media (max-width: 1100px) {
  .gs-tpl { flex-direction: column; }
  .gs-tpl__preview { width: 100%; position: static; }
}

.gs-a11y {
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-md);
  background: var(--fb-surface-2);
  padding: 14px 16px;
  display: grid;
  gap: 10px;
}

.gs-a11y__intro {
  font-size: var(--fb-text-xs);
  color: var(--fb-ink-3);
  line-height: 1.5;
  margin: 0;
}

.gs-a11y__row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: var(--fb-text-sm);
}

.gs-a11y__row .ti {
  color: var(--fb-success);
  flex: none;
  position: relative;
  top: 2px;
}

.gs-a11y__row.is-fail .ti { color: var(--fb-warning); }

.gs-a11y__label {
  color: var(--fb-ink);
  font-weight: 500;
}

.gs-a11y__ratio {
  font-family: var(--fb-font-mono);
  font-size: var(--fb-text-xs);
  color: var(--fb-ink-3);
  flex: none;
}

.gs-a11y__verdict {
  font-size: var(--fb-text-xs);
  color: var(--fb-ink-3);
}

.gs-a11y__row.is-fail .gs-a11y__verdict {
  color: var(--fb-warning);
  font-weight: 600;
}

.gs-brand {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.gs-brand__controls {
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 14px;
}

.gs-brand__preview {
  width: 400px;
  flex: none;
  position: sticky;
  top: 0;
  display: grid;
  gap: 8px;
}

.gs-brand__preview-title {
  font-size: var(--fb-text-xs);
  font-weight: 600;
  color: var(--fb-ink-3);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.gs-brand-sample {
  background: var(--sbg, #ffffff);
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-lg);
  box-shadow: var(--ssh, var(--fb-shadow-sm));
  padding: 22px 20px;
  display: grid;
  gap: 12px;
}

.sample-track {
  height: 6px;
  border-radius: 999px;
  background: var(--sbd, #e5e7eb);
  overflow: hidden;
}

.sample-fill {
  display: block;
  width: 40%;
  height: 100%;
  border-radius: 999px;
  background: var(--sp);
}

.sample-dots {
  display: flex;
  gap: 8px;
}

.sample-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--sbd, #e5e7eb);
}

.sample-dot.is-done { background: var(--sp); }

.gs-fsizes {
  display: grid;
  gap: 8px;
}

.gs-fsizes__head,
.gs-fsizes__row {
  display: grid;
  grid-template-columns: 110px 1fr 12px 1fr;
  gap: 8px;
  align-items: center;
}

.gs-fsizes__head {
  font-size: var(--fb-text-xs);
  color: var(--fb-ink-2);
}

.gs-fsizes__label {
  font-size: var(--fb-text-sm);
  font-weight: 500;
  color: var(--fb-ink-2);
}

.gs-fsizes__sep {
  text-align: center;
  color: var(--fb-ink-2);
}

.sample-heading {
  font-size: calc(var(--sfh, 25px) * 0.76);
  font-weight: 700;
  color: var(--stx, #111827);
}

.sample-text {
  font-size: calc(var(--sfb, 16px) * 0.875);
  color: var(--stm, #6b7280);
  line-height: 1.5;
}

.sample-choice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--sbg, #ffffff);
  border: 1px solid color-mix(in srgb, var(--sp) 30%, var(--sbd, #e5e7eb));
  border-radius: 10px;
  padding: 12px 14px;
  font-size: 14px;
  font-weight: 600;
  color: var(--stx, #111827);
}

.sample-choice.is-selected {
  border-color: var(--sp);
  background: color-mix(in srgb, var(--sp) 6%, var(--sbg, #ffffff));
  box-shadow: 0 0 0 1px var(--sp);
}

.sample-choice__radio {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid var(--sbd, #e5e7eb);
  flex: none;
  box-sizing: border-box;
}

.sample-choice__radio.is-checked {
  border-color: var(--sp);
  background: radial-gradient(circle, var(--sp) 0 45%, transparent 50%);
}

.sample-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
}

.sample-back {
  font-size: 14px;
  color: var(--stm, #6b7280);
}

.sample-btn {
  font: inherit;
  font-size: calc(var(--sfbtn, 16px) * 0.875);
  font-weight: 600;
  color: var(--sbt, #fff);
  background: var(--sp);
  border: none;
  border-radius: var(--sr);
  text-transform: var(--st);
  letter-spacing: var(--sls);
  padding: 12px 24px;
  cursor: default;
}

@media (max-width: 1100px) {
  .gs-brand { flex-direction: column; }
  .gs-brand__preview { width: 100%; position: static; }
}
</style>
