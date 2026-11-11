<template>
  <div class="wpfb-settings">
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
        <LicenseBanner class="gs-license" />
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
          <FbProBadge v-if="tab.pro && !isPro" class="gs-nav__pro" />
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
<template v-if="isPro">
        <FbSegmented
          v-model="settings.email.transport"
          :options="[
            { label: t('transport_wp'), value: 'wp_mail' },
            { label: t('transport_smtp'), value: 'smtp' },
          ]"
          :aria-label="t('transport_label')"
        />
        <p v-if="settings.email.transport === 'wp_mail'" class="hint">{{ t('transport_wp_hint') }}</p>

        <template v-if="settings.email.transport === 'smtp'">
          <div class="field">
            <label>{{ t('smtp_preset') }}</label>
            <FbSelect :model-value="settings.email.smtp.preset || 'custom'" :options="presetOptions" @update:model-value="applyPreset" />
          </div>
          <p v-if="presetHint" class="hint">{{ presetHint }}</p>

          <div class="gs-grid">
            <div class="field gs-span2">
              <label>{{ t('smtp_host') }}</label>
              <FbInput v-model="settings.email.smtp.host" placeholder="smtp.example.com" />
            </div>
            <div class="field">
              <label>{{ t('smtp_port') }}</label>
              <FbNumber v-model="settings.email.smtp.port" :min="1" :max="65535" />
            </div>
            <div class="field">
              <label>{{ t('smtp_encryption') }}</label>
              <FbSelect
                v-model="settings.email.smtp.encryption"
                :options="[
                  { label: 'TLS (STARTTLS)', value: 'tls' },
                  { label: 'SSL', value: 'ssl' },
                  { label: t('enc_none'), value: 'none' },
                ]"
              />
            </div>
            <div class="field">
              <label>{{ t('smtp_username') }}</label>
              <FbInput v-model="settings.email.smtp.username" autocomplete="off" />
            </div>
            <div class="field">
              <label>{{ t('smtp_password') }}</label>
              <FbInput v-model="settings.email.smtp.password" type="password" autocomplete="new-password" />
            </div>
          </div>
          <p class="hint gs-important">{{ t('smtp_sender_hint') }}</p>
        </template>
        </template>
        <ProTeaser v-else compact :feature="t('transport_smtp')" />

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
        <ProTeaser v-if="!isPro" :feature="t('tab_mail_template')" />
        <div v-else class="gs-tpl">
          <div class="gs-tpl__controls">
            <h2>{{ t('tpl_colors') }}</h2>
            <div class="gs-grid">
              <div v-for="color in colorFields" :key="color.key" class="field">
                <label>{{ color.label }}</label>
                <div class="gs-colorrow">
                  <input
                    type="color"
                    class="gs-color"
                    :value="settings.email_template[color.key] || color.fallback"
                    :aria-label="color.label"
                    @input="setTemplateColor(color.key, $event)"
                  />
                  <FbInput v-model="settings.email_template[color.key]" :placeholder="color.fallback" />
                </div>
              </div>
            </div>
            <p class="hint">{{ t('tpl_accent_hint') }}</p>

            <hr />
            <h2>{{ t('tpl_typography') }}</h2>
            <div class="field">
              <label>{{ t('tpl_font') }}</label>
              <FbSelect v-model="settings.email_template.font" :options="fontOptions" />
              <p class="hint">{{ t('tpl_font_hint') }}</p>
            </div>
            <div class="gs-grid">
              <div class="field">
                <label>{{ t('tpl_font_size') }}</label>
                <FbNumber v-model="settings.email_template.font_size" :min="12" :max="20" />
              </div>
              <div class="field">
                <label>{{ t('tpl_heading_size') }}</label>
                <FbNumber v-model="settings.email_template.heading_size" :min="14" :max="32" />
              </div>
            </div>

            <hr />
            <h2>{{ t('tpl_logo_section') }}</h2>
            <div class="gs-grid">
              <div class="field">
                <label>{{ t('tpl_logo_position') }}</label>
                <FbSegmented
                  v-model="settings.email_template.logo_position"
                  :options="[
                    { label: t('pos_left'), value: 'left' },
                    { label: t('pos_center'), value: 'center' },
                  ]"
                  :aria-label="t('tpl_logo_position')"
                />
              </div>
              <div class="field">
                <label>{{ t('tpl_logo_height') }}</label>
                <FbNumber v-model="settings.email_template.logo_height" :min="20" :max="120" />
              </div>
            </div>
            <p class="hint">{{ t('tpl_logo_hint') }}</p>

            <div class="gs-grid">
              <div class="field">
                <label>{{ t('tpl_radius') }}</label>
                <FbNumber v-model="settings.email_template.radius" :min="0" :max="28" />
              </div>
              <div class="field">
                <label>{{ t('tpl_shadow') }}</label>
                <FbSelect
                  v-model="settings.email_template.shadow"
                  :options="[
                    { label: t('shadow_none'), value: 'none' },
                    { label: t('shadow_soft'), value: 'soft' },
                    { label: t('shadow_strong'), value: 'strong' },
                  ]"
                />
              </div>
            </div>
            <p class="hint">{{ t('tpl_shadow_hint') }}</p>

            <hr />
            <h2>{{ t('tpl_footer') }}</h2>
            <div class="field">
              <label>{{ t('tpl_footer_columns') }}</label>
              <FbSegmented
                :model-value="Number(settings.email_template.footer_columns) === 2 ? '2' : '1'"
                :options="[
                  { label: t('tpl_one_column'), value: '1' },
                  { label: t('tpl_two_columns'), value: '2' },
                ]"
                :aria-label="t('tpl_footer_columns')"
                @update:model-value="(v) => (settings.email_template.footer_columns = Number(v))"
              />
            </div>
            <div class="field">
              <label>{{ Number(settings.email_template.footer_columns) === 2 ? t('tpl_footer_left') : t('tpl_footer_content') }}</label>
              <FbTokenText key="tpl-footer-left" v-model="settings.email_template.footer_left" multiline />
            </div>
            <div v-if="Number(settings.email_template.footer_columns) === 2" class="field">
              <label>{{ t('tpl_footer_right') }}</label>
              <FbTokenText key="tpl-footer-right" v-model="settings.email_template.footer_right" multiline />
            </div>
            <p class="hint">{{ t('tpl_footer_hint') }}</p>
          </div>

          <div class="gs-tpl__preview">
            <h2>{{ t('tpl_preview') }}</h2>
            <iframe :srcdoc="previewHtml" class="gs-tpl__frame" :title="t('tpl_preview')"></iframe>
          </div>
        </div>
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
        <ProTeaser v-if="!isPro" compact :feature="t('turnstile_funnel_label')" />
        <div v-if="isPro" class="gs-grid">
          <div class="field">
            <label>{{ t('turnstile_site_label') }}</label>
            <FbInput v-model="settings.spam.turnstile_site_key" autocomplete="off" />
          </div>
          <div class="field">
            <label>{{ t('turnstile_secret_label') }}</label>
            <FbInput v-model="settings.spam.turnstile_secret" type="password" autocomplete="new-password" />
          </div>
        </div>
        <p v-if="isPro" class="hint">{{ t('turnstile_hint') }}</p>
      </section>

      <section v-show="active === 'tracking'" class="gs-section">
        <ProTeaser v-if="!isPro" :feature="t('tab_tracking')" />
        <template v-else>
        <h2>{{ t('tracking_events_title') }}</h2>
        <FbToggle
          v-model="settings.tracking.events_enabled"
          :label="t('tracking_enable_label')"
          :description="t('tracking_enable_hint')"
        />
        <p class="hint">{{ t('tracking_dsgvo_hint') }}</p>

        <template v-if="settings.tracking.events_enabled">
          <hr />
          <h2>{{ t('tracking_bridges_title') }}</h2>
          <p class="hint">{{ t('tracking_bridges_hint') }}</p>
          <FbToggle
            v-model="settings.tracking.bridge_meta"
            :label="t('bridge_meta_label')"
            :description="t('bridge_meta_hint')"
          />
          <FbToggle
            v-if="settings.tracking.bridge_meta"
            v-model="settings.tracking.meta_view_content"
            :label="t('meta_view_content_label')"
            :description="t('meta_view_content_hint')"
          />
          <FbToggle
            v-model="settings.tracking.bridge_ga4"
            :label="t('bridge_ga4_label')"
            :description="t('bridge_ga4_hint')"
          />

          <hr />
          <p class="hint">
            <i class="ti ti-eye" aria-hidden="true"></i>
            {{ t('tracking_debug_hint') }}
          </p>
        </template>
        </template>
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
import LicenseBanner from './components/LicenseBanner.vue'
import ProTeaser from './components/ProTeaser.vue'
import FbProBadge from './components/ui/FbProBadge.vue'
import { isPro } from './edition'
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
  const base = window.wpfbBuilder?.nav?.funnels || '#'
  window.location.href = `${base}&wpfb_wizard=1`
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

const PRESETS: Record<string, { label: string; host: string; port: number; encryption: string; hint: string }> = {
  gmail:    { label: 'Gmail / Google Workspace', host: 'smtp.gmail.com', port: 587, encryption: 'tls', hint: t('hint_gmail') },
  outlook:  { label: 'Outlook / Microsoft 365', host: 'smtp.office365.com', port: 587, encryption: 'tls', hint: t('hint_outlook') },
  sendgrid: { label: 'SendGrid', host: 'smtp.sendgrid.net', port: 587, encryption: 'tls', hint: t('hint_sendgrid') },
  mailgun:  { label: 'Mailgun', host: 'smtp.mailgun.org', port: 587, encryption: 'tls', hint: t('hint_mailgun') },
  brevo:    { label: 'Brevo (Sendinblue)', host: 'smtp-relay.brevo.com', port: 587, encryption: 'tls', hint: t('hint_brevo') },
  postmark: { label: 'Postmark', host: 'smtp.postmarkapp.com', port: 587, encryption: 'tls', hint: t('hint_postmark') },
  ses:      { label: 'Amazon SES', host: 'email-smtp.eu-central-1.amazonaws.com', port: 587, encryption: 'tls', hint: t('hint_ses') },
}

const presetOptions = [
  { label: t('preset_custom'), value: 'custom' },
  ...Object.entries(PRESETS).map(([value, preset]) => ({ label: preset.label, value })),
]

const presetHint = computed(() => PRESETS[settings.email?.smtp?.preset]?.hint ?? '')

function applyPreset(preset: string): void {
  const smtp = settings.email.smtp
  smtp.preset = preset === 'custom' ? '' : preset
  const data = PRESETS[preset]
  if (data) {
    smtp.host = data.host
    smtp.port = data.port
    smtp.encryption = data.encryption
  }
}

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

const colorFields = [
  { key: 'bg_color', label: t('tpl_bg'), fallback: '#f4f5fa' },
  { key: 'card_color', label: t('tpl_card'), fallback: '#ffffff' },
  { key: 'accent_color', label: t('tpl_accent'), fallback: '#6366f1' },
  { key: 'text_color', label: t('tpl_text'), fallback: '#374151' },
]

const fontOptions = [
  { label: t('font_sans'), value: 'sans' },
  { label: t('font_geometric'), value: 'geometric' },
  { label: t('font_serif'), value: 'serif' },
  { label: t('font_system'), value: 'system' },
]

const FONT_STACKS: Record<string, string> = {
  sans: 'Helvetica, Arial, sans-serif',
  geometric: 'Verdana, Tahoma, sans-serif',
  serif: "Georgia, 'Times New Roman', serif",
  system: "-apple-system, 'Segoe UI', Roboto, sans-serif",
}

function setTemplateColor(key: string, event: Event): void {
  settings.email_template[key] = (event.target as HTMLInputElement).value
}

const previewHtml = computed(() => {
  const tpl = settings.email_template ?? {}
  const bg = tpl.bg_color || '#f4f5fa'
  const card = tpl.card_color || '#ffffff'
  const text = tpl.text_color || '#374151'
  const accent = tpl.accent_color || branding.primary_color || '#6366f1'
  const font = FONT_STACKS[tpl.font] ?? FONT_STACKS.sans
  const size = Number(tpl.font_size) || 15
  const hsize = Number(tpl.heading_size) || 20
  const radius = Number(tpl.radius ?? 12)
  const align = tpl.logo_position === 'center' ? 'center' : 'left'
  const shadows: Record<string, string> = {
    none: '',
    soft: 'box-shadow:0 4px 16px rgba(15,23,42,0.08);',
    strong: 'box-shadow:0 12px 32px rgba(15,23,42,0.16);',
  }
  const shadow = shadows[tpl.shadow] ?? shadows.soft
  const lheight = Number(tpl.logo_height) || 40
  const site = document.title || 'WordPress'

  const header = branding.logo_url
    ? `<img src="${branding.logo_url}" alt="" style="max-height:${lheight}px;width:auto;" />`
    : `<span style="font-size:16px;font-weight:700;color:#111827;">${site}</span>`

  const linkify = (html: string) =>
    html.replace(/<a /g, `<a style="color:${accent};" `).replace(/\n/g, '<br>')

  const footerStyle = `font-family:${font};font-size:12px;line-height:1.6;color:#9ca3af;vertical-align:top;`
  const left = (tpl.footer_left || '').trim()
  const right = (tpl.footer_right || '').trim()
  let footer = `<span style="${footerStyle}">${site}</span>`
  if (left || right) {
    footer =
      Number(tpl.footer_columns) === 2 && right
        ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
             <td width="50%" style="${footerStyle}padding-right:12px;">${linkify(left)}</td>
             <td width="50%" style="${footerStyle}padding-left:12px;" align="right">${linkify(right)}</td>
           </tr></table>`
        : `<div style="${footerStyle}">${linkify(left)}</div>`
  }

  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background-color:${bg};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${bg};padding:24px 12px;">
    <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
      <tr><td align="${align}" style="padding:0 8px 16px;">${header}</td></tr>
      <tr><td style="background-color:${card};border-radius:${radius}px;padding:32px;font-family:${font};font-size:${size}px;line-height:1.6;color:${text};${shadow}">
        <h1 style="margin:0 0 16px;font-size:${hsize}px;line-height:1.3;color:#111827;">${t('tpl_preview_heading')}</h1>
        ${linkify(t('tpl_preview_body'))}
      </td></tr>
      <tr><td style="padding:16px 8px;">${footer}</td></tr>
    </table></td></tr></table></body></html>`
})
</script>

<style scoped>
.wpfb-settings {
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
