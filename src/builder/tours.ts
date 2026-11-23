import { t } from './i18n'

export interface TourStep {
  target: string | null
  title: string
  text: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  cta?: string
}

export function listTourSteps(): TourStep[] {
  return [
    {
      target: '[data-tour="new-funnel"]',
      title: t('tour_list_new_title'),
      text: t('tour_list_new_text'),
    },
    {
      target: '[data-tour="rail-submissions"]',
      title: t('tour_list_submissions_title'),
      text: t('tour_list_submissions_text'),
      placement: 'right',
    },
    {
      target: '[data-tour="rail-settings"]',
      title: t('tour_list_settings_title'),
      text: t('tour_list_settings_text'),
      placement: 'right',
    },
    {
      target: '[data-tour="funnel-list"]',
      title: t('tour_list_cards_title'),
      text: t('tour_list_cards_text'),
    },
    {
      target: null,
      title: t('tour_list_done_title'),
      text: t('tour_list_done_text'),
      cta: t('wizard_create_first'),
    },
  ]
}

export function builderTourSteps(): TourStep[] {
  return [
    {
      target: '[data-tour="canvas"]',
      title: t('tour_builder_canvas_title'),
      text: t('tour_builder_canvas_text'),
    },
    {
      target: '[data-tour="add-step"]',
      title: t('tour_builder_add_title'),
      text: t(__FB_PRO__ ? 'tour_builder_add_text_pro' : 'tour_builder_add_text'),
    },
    {
      target: '[data-tour="canvas"] .fb-node',
      title: t('tour_builder_node_title'),
      text: t('tour_builder_node_text'),
      placement: 'right',
    },
    {
      target: '[data-tour="funnel-settings"]',
      title: t('tour_builder_settings_title'),
      text: t(__FB_PRO__ ? 'tour_builder_settings_text_pro' : 'tour_builder_settings_text'),
    },
    {
      target: '[data-tour="preview"]',
      title: t('tour_builder_preview_title'),
      text: t('tour_builder_preview_text'),
    },
    {
      target: '[data-tour="publish"]',
      title: t('tour_builder_publish_title'),
      text: t('tour_builder_publish_text'),
    },
  ]
}
