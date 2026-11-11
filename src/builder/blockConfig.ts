import { t } from './i18n'

export const PRO_BLOCK_TYPES: ReadonlySet<string> = new Set(['stat', 'quote', 'logos'])

export const BLOCK_LABELS: Record<string, string> = {
  heading: t('block_heading'),
  text: t('block_text'),
  divider: t('block_divider'),
  spacer: t('block_spacer'),
  stat: t('block_stat'),
  iconlist: t('block_iconlist'),
  button: t('block_button'),
  quote: t('block_quote'),
  logos: t('block_logos'),
  image: t('block_image'),
}

export const BLOCK_DESCRIPTIONS: Record<string, string> = {
  heading: t('block_heading_desc'),
  text: t('block_text_desc'),
  divider: t('block_divider_desc'),
  spacer: t('block_spacer_desc'),
  stat: t('block_stat_desc'),
  iconlist: t('block_iconlist_desc'),
  button: t('block_button_desc'),
  quote: t('block_quote_desc'),
  logos: t('block_logos_desc'),
  image: t('block_image_desc'),
}

export const BLOCK_ICONS: Record<string, string> = {
  heading: 'ti-heading',
  text: 'ti-align-left',
  divider: 'ti-minus',
  spacer: 'ti-arrows-vertical',
  stat: 'ti-number-123',
  iconlist: 'ti-list-check',
  button: 'ti-hand-click',
  quote: 'ti-quote',
  logos: 'ti-building-store',
  image: 'ti-photo',
}
