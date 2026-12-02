import type { StepType } from './types'

import { t } from './i18n'
import { defaultBlock } from '../shared/result-blocks.js'
import { shortId } from './shortId'
import { PRO_STEP_META } from '../pro/builder/stepTypes'

export { shortId }

const EXTRA: Record<string, any> = __FB_PRO__ ? PRO_STEP_META : {}
const extra = (key: string): Record<string, string> =>
  Object.fromEntries(Object.entries(EXTRA).map(([type, meta]) => [type, meta[key]]))

export const STEP_LABELS = {
  welcome: t('step_welcome'),
  choice: t('step_choice'),
  input: t('step_input'),
  form: t('step_form'),
  processing: t('step_processing'),
  ...extra('label'),
  result: t('step_result'),
  link: t('step_link'),
} as Record<StepType, string>

export const STEP_COLORS = {
  welcome: '#0ea5e9',
  choice: '#8b5cf6',
  input: '#6366f1',
  form: '#2563eb',
  processing: '#d97706',
  ...extra('color'),
  result: '#0e9f6e',
  link: '#0891b2',
} as Record<StepType, string>

export const STEP_COLORS_SOFT = {
  welcome: '#e4f4fc',
  choice: '#f1ebfd',
  input: '#ececfd',
  form: '#e8f0fd',
  processing: '#fcf1df',
  ...extra('soft'),
  result: '#e3f5ee',
  link: '#e0f4f8',
} as Record<StepType, string>

export const STEP_ICONS = {
  welcome: 'ti-home',
  choice: 'ti-list-check',
  input: 'ti-input-check',
  form: 'ti-forms',
  processing: 'ti-loader-2',
  ...extra('icon'),
  result: 'ti-flag-check',
  link: 'ti-external-link',
} as Record<StepType, string>

export const STEP_DESCRIPTIONS = {
  welcome: t('desc_welcome'),
  choice: t('desc_choice'),
  input: t('desc_input'),
  form: t('desc_form'),
  processing: t('desc_processing'),
  ...extra('desc'),
  result: t('desc_result'),
  link: t('desc_link'),
} as Record<StepType, string>

export const STEP_TYPES = Object.keys(STEP_LABELS) as StepType[]

export function isProStep(type: StepType | string | undefined): boolean {
  return __FB_PRO__ && !!type && type in EXTRA
}

export function isKnownStep(type: StepType | string | undefined): boolean {
  return !!type && type in STEP_LABELS
}

export function openProUpsell(url: string): void {
  window.open(url, '_blank', 'noopener')
}

export function defaultConfig(type: StepType): Record<string, unknown> {
  switch (type) {
    case 'welcome':
      return {
        headline: '',
        subtext: '',
        button_text: t('default_button_start'),
        image_url: '',
        ...(__FB_PRO__ ? { video: { type: 'none', url: '', poster_url: '' } } : {}),
        trust_enabled: true,
        trust_text: t('default_trust_text'),
        trust_icon: 'ti-shield-check',
        link_type: 'custom',
        link_label: '',
        link_url: '',
      }
    case 'choice':
      return {
        question: '',
        subtext: '',
        required: true,
        multiple: false,
        display: 'text',
        layout: 'list',
        ...(__FB_PRO__ ? { scoring_enabled: false } : {}),
        min_select: 1,
        max_select: 0,
        options: [
          { id: shortId('opt'), label: 'Option 1', description: '', value: '', icon: '', image_url: '', ...(__FB_PRO__ ? { score: 0 } : {}) },
          { id: shortId('opt'), label: 'Option 2', description: '', value: '', icon: '', image_url: '', ...(__FB_PRO__ ? { score: 0 } : {}) },
        ],
      }
    case 'input':
      return {
        question: '',
        subtext: '',
        field_type: 'text',
        placeholder: '',
        required: true,
        ...(__FB_PRO__ ? { use_in_calc: false } : {}),
        validation_regex: '',
        min_length: 0,
        max_length: 0,
        autocomplete: '',
      }
    case 'form':
      return {
        headline: '',
        subtext: '',
        submit_text: t('default_submit'),
        show_back: false,
        trust_enabled: true,
        trust_text: t('default_trust_text'),
        trust_icon: 'ti-shield-check',
        link_type: 'custom',
        link_label: '',
        link_url: '',
        fields: [
          { id: shortId('field'), type: 'text', label: t('default_field_name'), placeholder: '', required: true },
        ],
      }
    case 'processing':
      return { headline: '', subtext: '', animation: 'progress', duration: 3, steps: [] }
    case 'result':
      return {
        headline: '',
        body: '',
        blocks: [defaultBlock('heading'), defaultBlock('text')],
        ...(__FB_PRO__ ? { video: { type: 'none', url: '', poster_url: '' } } : {}),
        show_restart: true,
        intermediate: false,
        ends_without_lead: false,
        next_button_text: '',
        ...(__FB_PRO__ ? { show_booking: false, booking_url: '' } : {}),
        redirect_url: '',
        redirect_delay: 0,
      }
    case 'link':
      return {
        headline: '',
        subtext: '',
        button_text: t('default_link_button'),
        url: '',
        target: '_self',
        auto_redirect: false,
        redirect_delay: 3,
      }
    default:
      return EXTRA[type]?.config() ?? {}
  }
}
