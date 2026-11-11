<template>
  <CheckboxField
    :id="id"
    :model-value="modelValue"
    :required="true"
    :error="error"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    {{ consentText }}
    <template v-if="safeHref && linkText">
      <a :href="safeHref" target="_blank" rel="noopener" class="wpfb-consent__link" @click.stop>{{ linkText }}</a>
    </template>
  </CheckboxField>
</template>

<script setup>
import { computed, inject } from 'vue'
import CheckboxField from './CheckboxField.vue'
import { safeUrl } from '../../url'

const props = defineProps({
  id: { type: String, required: true },
  modelValue: { type: Boolean, default: false },
  text: { type: String, default: '' },
  privacyUrl: { type: String, default: '' },
  error: { type: String, default: '' },
  linkLabel: { type: String, default: undefined },
})

defineEmits(['update:modelValue'])

const labels = inject('wpfbLabels')
const consentText = computed(() => props.text || labels('consent_default'))
const linkText = computed(() => (props.linkLabel === '' ? '' : props.linkLabel || labels('privacy')))
const safeHref = computed(() => safeUrl(props.privacyUrl))
</script>

<style scoped>
.wpfb-consent__link {
  color: var(--wpfb-color-primary);
  margin-inline-start: 4px;
}
</style>
