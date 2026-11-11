import { t } from '../i18n'

export interface MediaSelection {
  id: number
  url: string
  alt: string
}

interface WpMediaFrame {
  on: (event: string, cb: () => void) => void
  open: () => void
  state: () => { get: (key: string) => { first: () => { toJSON: () => Record<string, unknown> } } }
}

interface WpMedia {
  (options: Record<string, unknown>): WpMediaFrame
}

export function openMediaLibrary(
  title = t('select_image'),
  type: 'image' | 'video' = 'image'
): Promise<MediaSelection | null> {
  return new Promise((resolve) => {
    const wp = (window as unknown as { wp?: { media?: WpMedia } }).wp

    if (!wp?.media) {
      window.alert(t('media_unavailable'))
      resolve(null)
      return
    }

    const frame = wp.media({
      title,
      button: { text: t('use_image') },
      multiple: false,
      library: { type },
    })

    let selected = false

    frame.on('select', () => {
      const attachment = frame.state().get('selection').first().toJSON()
      selected = true
      resolve({
        id: Number(attachment.id ?? 0),
        url: String(attachment.url ?? ''),
        alt: String(attachment.alt ?? ''),
      })
    })

    frame.on('close', () => {
      window.setTimeout(() => {
        if (!selected) {
          resolve(null)
        }
      }, 0)
    })

    frame.open()
  })
}
