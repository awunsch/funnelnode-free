<template>
  <Teleport to="body">
    <div class="fb-modal__backdrop fb-wizard__backdrop">
      <div class="fb-modal fb-wizard" role="dialog" :aria-label="t('wizard_welcome_title')">
        <template v-if="screen === 0">
          <img class="fb-wizard__logo" :src="brandLogo" alt="FunnelNode" />
          <h3 class="fb-wizard__title">{{ t('wizard_welcome_title') }}</h3>
          <p class="fb-wizard__text">{{ t('wizard_welcome_text') }}</p>
          <div class="fb-modal__actions fb-wizard__actions">
            <FbButton variant="ghost" size="sm" @click="skip">{{ t('wizard_skip') }}</FbButton>
            <FbButton variant="primary" icon="ti-arrow-right" @click="screen = 1">{{ t('wizard_start') }}</FbButton>
          </div>
        </template>

        <template v-else-if="screen === 1">
          <span class="fb-wizard__counter">{{ tf('step_counter', 1, 3) }}</span>
          <h3 class="fb-wizard__title">{{ t('wizard_email_title') }}</h3>
          <p class="fb-wizard__text">{{ t('wizard_email_text') }}</p>

          <div class="field">
            <label>{{ t('default_recipients_label') }}</label>
            <FbInput v-model="recipients" placeholder="lead@example.com, vertrieb@example.com" />
            <p class="hint">{{ t('default_recipients_hint') }}</p>
          </div>
          <div class="fb-wizard__grid">
            <div class="field">
              <label>{{ t('from_name_label') }}</label>
              <FbInput v-model="fromName" placeholder="Funnel Leads" />
            </div>
            <div class="field">
              <label>{{ t('from_email_label') }}</label>
              <FbInput v-model="fromEmail" type="email" placeholder="leads@example.com" />
            </div>
          </div>
          <p class="hint">{{ t('wizard_smtp_hint') }}</p>

          <div class="fb-modal__actions fb-wizard__actions">
            <FbButton variant="ghost" size="sm" @click="skip">{{ t('wizard_skip') }}</FbButton>
            <span class="fb-wizard__spacer"></span>
            <FbButton variant="secondary" size="sm" @click="screen = 0">{{ t('back') }}</FbButton>
            <FbButton variant="primary" size="sm" icon="ti-arrow-right" @click="screen = 2">{{ t('next') }}</FbButton>
          </div>
        </template>

        <template v-else-if="screen === 2">
          <span class="fb-wizard__counter">{{ tf('step_counter', 2, 3) }}</span>
          <h3 class="fb-wizard__title">{{ t('wizard_brand_title') }}</h3>
          <p class="fb-wizard__text">{{ t('wizard_brand_text') }}</p>

          <div class="field">
            <label>{{ t('branding_primary') }}</label>
            <FbColorControl v-model="primaryColor" :contrast-against="'#ffffff'" fallback="#4f46e5" />
          </div>
          <div class="field">
            <label>{{ t('branding_logo') }}</label>
            <ImagePicker v-model="logoUrl" fit="contain" />
          </div>

          <div class="fb-modal__actions fb-wizard__actions">
            <FbButton variant="ghost" size="sm" @click="skip">{{ t('wizard_skip') }}</FbButton>
            <span class="fb-wizard__spacer"></span>
            <FbButton variant="secondary" size="sm" @click="screen = 1">{{ t('back') }}</FbButton>
            <FbButton variant="primary" size="sm" icon="ti-arrow-right" @click="screen = 3">{{ t('next') }}</FbButton>
          </div>
        </template>

        <template v-else-if="screen === 3">
          <span class="fb-wizard__counter">{{ tf('step_counter', 3, 3) }}</span>
          <h3 class="fb-wizard__title">{{ t('wizard_privacy_title') }}</h3>
          <p class="fb-wizard__text">{{ t('wizard_privacy_text') }}</p>

          <ul class="fb-wizard__checklist">
            <li><i class="ti ti-circle-check" aria-hidden="true"></i>{{ t('wizard_privacy_ip') }}</li>
            <li><i class="ti ti-circle-check" aria-hidden="true"></i>{{ t('wizard_privacy_retention') }}</li>
            <li><i class="ti ti-circle-check" aria-hidden="true"></i>{{ t('wizard_privacy_consent') }}</li>
          </ul>
          <p class="hint">{{ t('wizard_privacy_note') }}</p>

          <p v-if="error" class="fb-wizard__error"><i class="ti ti-alert-triangle" aria-hidden="true"></i>{{ error }}</p>

          <div class="fb-modal__actions fb-wizard__actions">
            <FbButton variant="ghost" size="sm" @click="skip">{{ t('wizard_skip') }}</FbButton>
            <span class="fb-wizard__spacer"></span>
            <FbButton variant="secondary" size="sm" :disabled="saving" @click="screen = 2">{{ t('back') }}</FbButton>
            <FbButton variant="primary" size="sm" icon="ti-check" :loading="saving" @click="finish">{{ t('next') }}</FbButton>
          </div>
        </template>

        <template v-else>
          <span class="fb-wizard__done-icon"><i class="ti ti-confetti" aria-hidden="true"></i></span>
          <h3 class="fb-wizard__title">{{ t('wizard_done_title') }}</h3>
          <p class="fb-wizard__text">{{ t('wizard_done_text') }}</p>

          <div class="fb-modal__actions fb-wizard__actions fb-wizard__actions--done">
            <FbButton variant="ghost" size="sm" @click="emit('close')">{{ t('close') }}</FbButton>
            <span class="fb-wizard__spacer"></span>
            <FbButton variant="secondary" size="sm" icon="ti-route" @click="emit('close', 'tour')">
              {{ t('wizard_start_tour') }}
            </FbButton>
            <FbButton variant="primary" size="sm" icon="ti-plus" @click="emit('close', 'create')">
              {{ t('wizard_create_first') }}
            </FbButton>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useApi } from '../composables/useApi'
import { t, tf } from '../i18n'
import FbButton from './ui/FbButton.vue'
import FbInput from './ui/FbInput.vue'
import FbColorControl from './ui/FbColorControl.vue'
import ImagePicker from './ImagePicker.vue'

const emit = defineEmits<{ close: [action?: 'tour' | 'create'] }>()

const api = useApi()
const brandLogo = window.funnelnodeBuilder?.brandLogo || ''

const screen = ref(0)
const saving = ref(false)
const error = ref('')

const fromName = ref('')
const fromEmail = ref('')
const recipients = ref('')
const primaryColor = ref('')
const logoUrl = ref('')

onMounted(async () => {
  try {
    const [settings, branding] = await Promise.all([api.getSettings(), api.getBranding()])
    fromName.value = String(settings?.email?.from_name ?? '')
    fromEmail.value = String(settings?.email?.from_email ?? '')
    recipients.value = String(settings?.email?.default_recipients ?? '')
    primaryColor.value = String(branding?.primary_color ?? '')
    logoUrl.value = String(branding?.logo_url ?? '')
  } catch {
  }
})

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    void skip()
  }
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

async function skip(): Promise<void> {
  try {
    await api.completeOnboarding('wizard')
  } catch {
  }
  emit('close')
}

async function finish(): Promise<void> {
  saving.value = true
  error.value = ''
  try {
    await Promise.all([
      api.saveSettings({
        email: {
          from_name: fromName.value,
          from_email: fromEmail.value,
          default_recipients: recipients.value,
        },
      }),
      api.saveBranding({ primary_color: primaryColor.value, logo_url: logoUrl.value }),
    ])
    await api.completeOnboarding('wizard')
    screen.value = 4
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    saving.value = false
  }
}
</script>
