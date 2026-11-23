import { t } from './i18n'
import { PRO_BLOCK_LABELS, PRO_BLOCK_DESCRIPTIONS, PRO_BLOCK_ICONS, PRO_BLOCK_TYPES as PRO_TYPES } from '../pro/builder/blockMeta'

export const PRO_BLOCK_TYPES: ReadonlySet<string> = __FB_PRO__ ? PRO_TYPES : new Set<string>()

export const BLOCK_LABELS: Record<string, string> = {
  heading: t('block_heading'),
  text: t('block_text'),
  divider: t('block_divider'),
  spacer: t('block_spacer'),
  iconlist: t('block_iconlist'),
  button: t('block_button'),
  image: t('block_image'),
  ...(__FB_PRO__ ? PRO_BLOCK_LABELS : {}),
}

export const BLOCK_DESCRIPTIONS: Record<string, string> = {
  heading: t('block_heading_desc'),
  text: t('block_text_desc'),
  divider: t('block_divider_desc'),
  spacer: t('block_spacer_desc'),
  iconlist: t('block_iconlist_desc'),
  button: t('block_button_desc'),
  image: t('block_image_desc'),
  ...(__FB_PRO__ ? PRO_BLOCK_DESCRIPTIONS : {}),
}

export const BLOCK_ICONS: Record<string, string> = {
  heading: 'ti-heading',
  text: 'ti-align-left',
  divider: 'ti-minus',
  spacer: 'ti-arrows-vertical',
  iconlist: 'ti-list-check',
  button: 'ti-hand-click',
  image: 'ti-photo',
  ...(__FB_PRO__ ? PRO_BLOCK_ICONS : {}),
}
