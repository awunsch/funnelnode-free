import { DIGIT_MAX } from '../shared/field-validation.js'
import { t } from './i18n'

export { DIGIT_MAX }

export const PRO_FIELD_TYPES: ReadonlySet<string> = new Set(['phone', 'file'])

export const AUTOFILL_TYPES = ['text', 'email', 'number', 'textarea', 'date']

interface AutofillOption {
  value: string
  labelKey: string
  only?: string[]
}

export const AUTOFILL_OPTIONS: AutofillOption[] = [
  { value: '', labelKey: 'autofill_auto' },
  { value: 'off', labelKey: 'autofill_off' },
  { value: 'name', labelKey: 'autofill_name' },
  { value: 'given-name', labelKey: 'autofill_given_name' },
  { value: 'family-name', labelKey: 'autofill_family_name' },
  { value: 'email', labelKey: 'autofill_email' },
  { value: 'tel', labelKey: 'autofill_tel', only: ['text'] },
  { value: 'street-address', labelKey: 'autofill_street_address' },
  { value: 'address-line1', labelKey: 'autofill_address_line1' },
  { value: 'postal-code', labelKey: 'autofill_postal_code' },
  { value: 'address-level2', labelKey: 'autofill_address_level2' },
  { value: 'country-name', labelKey: 'autofill_country_name' },
  { value: 'organization', labelKey: 'autofill_organization' },
  { value: 'organization-title', labelKey: 'autofill_organization_title' },
  { value: 'bday', labelKey: 'autofill_bday' },
  { value: 'url', labelKey: 'autofill_url' },
]

export function autofillOptionsFor(type: string): Array<{ label: string; value: string }> {
  return AUTOFILL_OPTIONS.filter((o) => !o.only || o.only.includes(type)).map((o) => ({
    label: t(o.labelKey),
    value: o.value,
  }))
}
