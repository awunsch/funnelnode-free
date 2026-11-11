import type { StepType } from './types'

import { t } from './i18n'
import { defaultBlock } from '../shared/result-blocks.js'

export const STEP_LABELS: Record<StepType, string> = {
  welcome: t('step_welcome'),
  choice: t('step_choice'),
  input: t('step_input'),
  form: t('step_form'),
  processing: t('step_processing'),
  calculation: t('step_calculation'),
  mapping: t('step_mapping'),
  abtest: t('step_abtest'),
  result: t('step_result'),
  link: t('step_link'),
}

export const STEP_COLORS: Record<StepType, string> = {
  welcome: '#0ea5e9',
  choice: '#8b5cf6',
  input: '#6366f1',
  form: '#2563eb',
  processing: '#d97706',
  calculation: '#475569',
  mapping: '#0d9488',
  abtest: '#db2777',
  result: '#0e9f6e',
  link: '#0891b2',
}

export const STEP_COLORS_SOFT: Record<StepType, string> = {
  welcome: '#e4f4fc',
  choice: '#f1ebfd',
  input: '#ececfd',
  form: '#e8f0fd',
  processing: '#fcf1df',
  calculation: '#eef1f5',
  mapping: '#dcf3f0',
  abtest: '#fdeaf3',
  result: '#e3f5ee',
  link: '#e0f4f8',
}

export const STEP_ICONS: Record<StepType, string> = {
  welcome: 'ti-home',
  choice: 'ti-list-check',
  input: 'ti-input-check',
  form: 'ti-forms',
  processing: 'ti-loader-2',
  calculation: 'ti-math-function',
  mapping: 'ti-transform',
  abtest: 'ti-arrows-split-2',
  result: 'ti-flag-check',
  link: 'ti-external-link',
}

export const STEP_DESCRIPTIONS: Record<StepType, string> = {
  welcome: t('desc_welcome'),
  choice: t('desc_choice'),
  input: t('desc_input'),
  form: t('desc_form'),
  processing: t('desc_processing'),
  calculation: t('desc_calculation'),
  mapping: t('desc_mapping'),
  abtest: t('desc_abtest'),
  result: t('desc_result'),
  link: t('desc_link'),
}

export const STEP_TYPES: StepType[] = [
  'welcome',
  'choice',
  'input',
  'form',
  'processing',
  'calculation',
  'mapping',
  'abtest',
  'result',
  'link',
]

export const PRO_STEP_TYPES: ReadonlySet<StepType> = new Set<StepType>(['calculation', 'mapping', 'abtest'])

export function isProStep(type: StepType | string | undefined): boolean {
  return PRO_STEP_TYPES.has(type as StepType)
}

export function openProUpsell(url: string): void {
  window.open(url, '_blank', 'noopener')
}

export function shortId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function defaultConfig(type: StepType): Record<string, unknown> {
  switch (type) {
    case 'welcome':
      return {
        headline: '',
        subtext: '',
        button_text: t('default_button_start'),
        image_url: '',
        video: { type: 'none', url: '', poster_url: '' },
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
        scoring_enabled: false,
        min_select: 1,
        max_select: 0,
        options: [
          { id: shortId('opt'), label: 'Option 1', description: '', value: '', icon: '', image_url: '', score: 0 },
          { id: shortId('opt'), label: 'Option 2', description: '', value: '', icon: '', image_url: '', score: 0 },
        ],
      }
    case 'input':
      return {
        question: '',
        subtext: '',
        field_type: 'text',
        placeholder: '',
        required: true,
        use_in_calc: false,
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
    case 'calculation':
      return { variables: [], formula: '', formula_tokens: [], result_key: shortId('result').slice(0, 14), output: [] }
    case 'mapping':
      return { result_key: shortId('mapping').slice(0, 14), rules: [], fallback: '' }
    case 'abtest':
      return {
        variants: [
          { id: shortId('var'), label: `${t('abtest_variant')} A`, weight: 50 },
          { id: shortId('var'), label: `${t('abtest_variant')} B`, weight: 50 },
        ],
      }
    case 'result':
      return {
        headline: '',
        body: '',
        blocks: [defaultBlock('heading'), defaultBlock('text')],
        video: { type: 'none', url: '', poster_url: '' },
        show_restart: true,
        intermediate: false,
        next_button_text: '',
        show_booking: false,
        booking_url: '',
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
      return {}
  }
}
