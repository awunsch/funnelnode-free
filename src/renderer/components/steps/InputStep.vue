<template>
  <form class="wpfb-step" novalidate @submit.prevent="proceed">
    <StepHeading :title="rTitle" :sub="rSub" />

    <PhoneField
      v-if="fieldType === 'phone'"
      :id="`${node.id}-input`"
      :placeholder="cfg.placeholder || ''"
      :model-value="value"
      :required="cfg.required !== false"
      :error="error"
      :default-country="cfg.default_country || ''"
      @update:model-value="onInput"
    />

    <InputField
      v-else
      :id="`${node.id}-input`"
      :type="fieldType"
      :placeholder="cfg.placeholder || ''"
      :model-value="value"
      :required="cfg.required !== false"
      :error="error"
      :min-length="Number(cfg.min_length) || 0"
      :max-length="Number(cfg.max_length) || 0"
      :autocomplete="cfg.autocomplete || (cfg.field_type === 'phone' ? 'tel' : '')"
      @update:model-value="onInput"
    />

    <div class="wpfb-step__nav">
      <FunnelButton variant="primary" type="submit" :disabled="disabled">{{ labels('next') }}</FunnelButton>
      <FunnelButton v-if="store.canGoBack" variant="back" @click="store.back()">{{ labels('back') }}</FunnelButton>
      <span v-else></span>
    </div>
  </form>
</template>

<script setup>
import { computed, inject, ref } from 'vue'
import StepHeading from '../StepHeading.vue'
import FunnelButton from '../FunnelButton.vue'
import InputField from '../fields/InputField.vue'
import PhoneFieldPro from '../../../pro/renderer/components/fields/PhoneField.vue'
import { resolveRich } from '../../stores/funnel'
import { isValidPhone as isValidPhonePro } from '../../../pro/renderer/data/phone-countries'
import { proActive } from '../../edition'
import { errorLabel, validateField } from '../../../shared/field-validation.js'

const props = defineProps({
  node: { type: Object, required: true },
})

const store = inject('wpfbStore')
const labels = inject('wpfbLabels')
const config = inject('wpfbConfig')

const PhoneField = __FB_PRO__ ? PhoneFieldPro : null
const isValidPhone = __FB_PRO__ ? isValidPhonePro : undefined
const pro = proActive(config)

const cfg = computed(() => props.node.data?.config ?? {})
const fieldType = computed(() => {
  const type = cfg.value.field_type || 'text'
  return type === 'phone' && !pro ? 'text' : type
})
const rTitle = computed(() => resolveRich(cfg.value.question || '', store))
const rSub = computed(() => resolveRich(cfg.value.subtext || '', store))
const value = computed(() => store.answers[props.node.id]?.value ?? '')
const tried = ref(false)

const validationError = computed(() =>
  errorLabel(
    validateField(
      {
        type: fieldType.value,
        required: cfg.value.required !== false,
        min_length: cfg.value.min_length,
        max_length: cfg.value.max_length,
        validation_regex: cfg.value.validation_regex,
      },
      value.value,
      { isValidPhone }
    ),
    labels
  )
)

const error = computed(() => (tried.value ? validationError.value : ''))
const disabled = computed(() => cfg.value.required !== false && !String(value.value ?? '').trim())

function onInput(val) {
  store.setAnswer(props.node.id, { value: val })
}

function proceed() {
  tried.value = true
  if (!validationError.value) {
    store.next(props.node.id)
  }
}
</script>
