<template>
  <div class="wpfb-step">
    <StepHeading :title="rTitle" :sub="rSub" />

    <template v-for="field in visibleFields" :key="field.id">

      <InputField
        v-if="isInputType(field.type)"
        :id="`${node.id}-${field.id}`"
        :type="field.type"
        :label="field.label"
        :placeholder="field.placeholder || ''"
        :model-value="values[field.id] ?? ''"
        :required="!!field.required"
        :error="errors[field.id] || ''"
        :show-optional="true"
        :min-length="Number(field.min_length) || 0"
        :max-length="Number(field.max_length) || 0"
        :autocomplete="field.autocomplete || ''"
        @update:model-value="setValue(field.id, $event)"
      />

      <SelectField
        :placeholder="field.placeholder || ''"
        v-else-if="field.type === 'select'"
        :id="`${node.id}-${field.id}`"
        :label="field.label"
        :options="field.options || []"
        :model-value="values[field.id] ?? ''"
        :required="!!field.required"
        :error="errors[field.id] || ''"
        :show-optional="true"
        @update:model-value="setValue(field.id, $event)"
      />

      <CheckboxField
        v-else-if="field.type === 'checkbox'"
        :id="`${node.id}-${field.id}`"
        :label="field.label"
        :model-value="!!values[field.id]"
        :required="!!field.required"
        :error="errors[field.id] || ''"
        @update:model-value="setValue(field.id, $event)"
      />

      <ConsentField
        v-else-if="field.type === 'consent'"
        :id="`${node.id}-${field.id}`"
        :model-value="!!values[field.id]"
        :text="field.consent_text || config.settings?.privacy?.consent_text || ''"
        :privacy-url="consentLinkUrl(field)"
        :link-label="field.link_label"
        :error="errors[field.id] || ''"
        @update:model-value="setValue(field.id, $event)"
      />

    </template>

    <input
      v-if="config.settings?.spam?.honeypot !== false"
      v-model="store.honeypot"
      type="text"
      name="funnelnode_website"
      class="wpfb-hp"
      tabindex="-1"
      autocomplete="off"
      aria-hidden="true"
    />

    <div class="wpfb-step__nav" :class="{ 'wpfb-step__nav--center': cfg.show_back === false }">
      <FunnelButton variant="primary" @click="submit">{{ cfg.submit_text || labels('submit') }}</FunnelButton>
      <template v-if="cfg.show_back !== false">
        <FunnelButton v-if="store.canGoBack" variant="back" @click="store.back()">{{ labels('back') }}</FunnelButton>
        <span v-else></span>
      </template>
    </div>

    <TrustBadge
      v-if="cfg.trust_enabled === true"
      :privacy-url="trustLinkUrl"
      :text="cfg.trust_text || ''"
      :icon="cfg.trust_icon"
      :link-label="cfg.link_label"
    />
  </div>
</template>

<script setup>
import { computed, inject, onMounted, reactive, ref } from 'vue'
import StepHeading from '../StepHeading.vue'
import FunnelButton from '../FunnelButton.vue'
import InputField from '../fields/InputField.vue'
import PhoneFieldPro from '../../../pro/renderer/components/fields/PhoneField.vue'
import SelectField from '../fields/SelectField.vue'
import CheckboxField from '../fields/CheckboxField.vue'
import ConsentField from '../fields/ConsentField.vue'
import FileFieldPro from '../../../pro/renderer/components/fields/FileField.vue'
import TrustBadge from '../TrustBadge.vue'
import { resolveRich } from '../../stores/funnel'
import { proTypeCheck } from '../../../pro/renderer/fieldChecks'
import { proActive } from '../../edition'
import { errorLabel, validateField } from '../../../shared/field-validation.js'

const props = defineProps({
  node: { type: Object, required: true },
})

const store = inject('wpfbStore')
const labels = inject('wpfbLabels')
const config = inject('wpfbConfig')

const cfg = computed(() => props.node.data?.config ?? {})
const rTitle = computed(() => resolveRich(cfg.value.headline || '', store))
const rSub = computed(() => resolveRich(cfg.value.subtext || '', store))
const PhoneField = __FB_PRO__ ? PhoneFieldPro : null
const FileField = __FB_PRO__ ? FileFieldPro : null
const typeCheck = __FB_PRO__ ? proTypeCheck : undefined
const isPro = proActive(config)

const KNOWN_FIELDS = ['text', 'email', 'number', 'textarea', 'date', 'select', 'checkbox', 'consent', 'hidden']

const fields = computed(() => {
  const all = cfg.value.fields ?? []
  if (__FB_PRO__ && isPro) {
    return all
  }
  const shown = __FB_PRO__
    ? all
        .map((f) => (f.type === 'phone' ? { ...f, type: 'text', autocomplete: f.autocomplete || 'tel' } : f))
        .map((f) => (f.show_if ? { ...f, show_if: undefined, required: false } : f))
    : all
  return shown.filter((f) => KNOWN_FIELDS.includes(f.type))
})

const values = reactive({ ...(store.answers[props.node.id] ?? {}) })
const errors = reactive({})
const tried = ref(false)

const INPUT_TYPES = ['text', 'email', 'number', 'textarea', 'date']

function isInputType(type) {
  return INPUT_TYPES.includes(type)
}

function isVisible(field) {
  if (!__FB_PRO__) {
    return true
  }
  const rule = field.show_if
  if (!rule || !rule.field_id) {
    return true
  }
  const other = values[rule.field_id]
  const otherStr = String(other ?? '')
  switch (rule.operator) {
    case 'equals':
      return otherStr === String(rule.value ?? '')
    case 'not_equals':
      return otherStr !== String(rule.value ?? '')
    case 'filled':
      return otherStr.trim() !== '' && other !== false && other != null
    case 'empty':
      return otherStr.trim() === '' || other == null || other === false
    default:
      return true
  }
}

const visibleFields = computed(() => fields.value.filter((f) => f.type !== 'hidden' && isVisible(f)))

const trustLinkUrl = computed(() => {
  const c = cfg.value
  if (c.link_type === 'custom') {
    return c.link_url || ''
  }
  return config.settings?.privacy?.privacy_url || ''
})

function consentLinkUrl(field) {
  if (field.link_type === 'custom') {
    return field.link_url || ''
  }
  return field.privacy_url || config.settings?.privacy?.privacy_url || ''
}

function setValue(fieldId, value) {
  values[fieldId] = value
  store.setAnswer(props.node.id, { ...values })
  if (tried.value) {
    validate()
  }
}

onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  for (const field of fields.value) {
    if (field.type !== 'hidden' || values[field.id] !== undefined) {
      continue
    }
    const raw = String(field.hidden_value ?? '')
    const value = raw.replace(/\{([\w-]+)\}/g, (m, key) => params.get(key) ?? '')
    values[field.id] = value
  }
  store.setAnswer(props.node.id, { ...values })
})

function validate() {
  let firstError = null
  for (const field of fields.value) {
    delete errors[field.id]
    if (field.type === 'hidden' || !isVisible(field)) {
      continue
    }
    const err = validateField({ ...field, required: !!field.required }, values[field.id], { typeCheck })
    if (err) {
      errors[field.id] = errorLabel(err, labels)
      if (!firstError) {
        firstError = field.id
      }
    }
  }
  return firstError
}

function submit() {
  tried.value = true
  const firstError = validate()
  if (firstError) {
    const el = document.getElementById(`${props.node.id}-${firstError}`)
    if (el) {
      el.focus()
    }
    return
  }
  store.setAnswer(props.node.id, { ...values })
  store.next(props.node.id)
}
</script>
