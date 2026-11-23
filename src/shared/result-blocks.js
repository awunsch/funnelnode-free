export const BLOCK_TYPES = ['heading', 'text', 'iconlist', 'image', 'button', 'divider', 'spacer']

export const BLOCK_ALIGN_DEFAULTS = {
  heading: 'center',
  text: 'start',
  divider: 'center',
  spacer: 'center',
  iconlist: 'start',
  button: 'center',
  image: 'center',
}

export const BOXABLE = ['heading', 'text', 'iconlist', 'image']

const NO_ALIGN = ['spacer']

const EXTRA_DEFAULTS = {}

export function registerBlockType(type, def) {
  if (BLOCK_TYPES.includes(type)) {
    return
  }
  const index = BLOCK_TYPES.indexOf(def.after)
  BLOCK_TYPES.splice(index < 0 ? BLOCK_TYPES.length : index + 1, 0, type)
  BLOCK_ALIGN_DEFAULTS[type] = def.align
  if (def.boxable) {
    BOXABLE.push(type)
  }
  if (def.fullWidth) {
    NO_ALIGN.push(type)
  }
  EXTRA_DEFAULTS[type] = def.defaults
}

export function supportsAlign(type) {
  return !NO_ALIGN.includes(type)
}

export function supportsBox(type) {
  return BOXABLE.includes(type)
}

export function alignDefault(type) {
  return BLOCK_ALIGN_DEFAULTS[type] ?? 'center'
}

export function blockId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function defaultBlock(type) {
  const base = { id: blockId('block'), type, align: alignDefault(type) }
  switch (type) {
    case 'heading':
      return { ...base, text: '', level: 'h2' }
    case 'text':
      return { ...base, text: '', variant: 'normal' }
    case 'divider':
      return { ...base, style: 'solid', width: 'full' }
    case 'spacer':
      return { ...base, size: 'md' }
    case 'iconlist':
      return { ...base, columns: 1, items: [{ id: blockId('bi'), icon: 'ti-check', text: '' }] }
    case 'button':
      return {
        ...base,
        label: '',
        action: 'next',
        url: '',
        target: '_self',
        variant: 'primary',
        full_width: false,
      }
    case 'image':
      return { ...base, url: '', alt: '', caption: '', size: 'full' }
    default:
      return EXTRA_DEFAULTS[type] ? { ...base, ...EXTRA_DEFAULTS[type]() } : base
  }
}

const PARA = /(?:[ \t]*(?:<br\s*\/?>|\n)[ \t]*){2,}/i
const RULE = /^[\s\-–—_=*·•]{3,}$/
const SMALL = /^([\s\S]*?)<small>([\s\S]*?)<\/small>\s*$/i
const BOLD_ONLY = /^<(strong|b)>([\s\S]+)<\/\1>$/i

const HEADING_MAX = 60

function stripTags(value) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .trim()
}

function trimEdges(value) {
  return String(value ?? '')
    .replace(/^(?:\s|<br\s*\/?>)+/i, '')
    .replace(/(?:\s|<br\s*\/?>)+$/i, '')
    .trim()
}

function make(type, extra) {
  return { ...defaultBlock(type), ...extra }
}

export function splitBody(body) {
  const out = []
  for (const raw of String(body ?? '').split(PARA)) {
    const part = trimEdges(raw)
    if (!part) {
      continue
    }

    if (RULE.test(stripTags(part))) {
      out.push(make('divider', {}))
      continue
    }

    const small = part.match(SMALL)
    if (small) {
      const lead = trimEdges(small[1])
      if (lead) {
        out.push(make('text', { text: lead, align: 'start' }))
      }
      const note = trimEdges(small[2])
      if (note) {
        out.push(make('text', { text: note, variant: 'small', align: 'start' }))
      }
      continue
    }

    const bold = part.match(BOLD_ONLY)
    if (bold) {
      const plain = stripTags(bold[2])
      if (plain.length <= HEADING_MAX && !/[.!?:;]$/.test(plain)) {
        out.push(make('heading', { text: bold[2], level: 'h3', align: 'start' }))
        continue
      }
    }

    out.push(make('text', { text: part, align: 'start' }))
  }
  return out
}

export function migrateResultConfig(cfg) {
  if (!cfg || Array.isArray(cfg.blocks)) {
    return false
  }
  const blocks = []
  if (String(cfg.headline ?? '').trim()) {
    blocks.push({ ...defaultBlock('heading'), text: cfg.headline, level: 'h2', align: 'center' })
  }
  blocks.push(...splitBody(String(cfg.body ?? '')))
  cfg.blocks = blocks
  return true
}

export function reseedBlockIds(blocks) {
  if (!Array.isArray(blocks)) {
    return
  }
  for (const entry of blocks) {
    if (!entry || typeof entry !== 'object') {
      continue
    }
    entry.id = blockId('block')
    if (Array.isArray(entry.items)) {
      for (const item of entry.items) {
        if (item && typeof item === 'object') {
          item.id = blockId('bi')
        }
      }
    }
  }
}

export function blockTexts(blocks) {
  if (!Array.isArray(blocks)) {
    return []
  }
  const out = []
  const push = (value) => {
    if (typeof value === 'string' && value) {
      out.push(value)
    }
  }
  for (const b of blocks) {
    const entry = b ?? {}
    push(entry.text)
    push(entry.value)
    push(entry.label)
    push(entry.caption)
    push(entry.author)
    push(entry.role)
    push(entry.headline)
    if (Array.isArray(entry.items)) {
      for (const item of entry.items) {
        push((item ?? {}).text)
      }
    }
  }
  return out
}

export function blockSummary(block) {
  const first = [block?.text, block?.value, block?.label, block?.headline].find(
    (value) => typeof value === 'string' && value.trim()
  )
  if (first) {
    const plain = stripTags(first)
    return plain.length > 48 ? `${plain.slice(0, 48)}…` : plain
  }
  return ''
}

export function resultNodeSummary(cfg) {
  const blocks = Array.isArray(cfg?.blocks) ? cfg.blocks : []
  const heading = blocks.find((b) => b?.type === 'heading' && String(b.text ?? '').trim())
  if (heading) {
    return stripTags(heading.text)
  }
  const lead = blocks.find(
    (b) => (b?.type === 'text' || typeof b?.value === 'string') && String(b.text ?? b.value ?? '').trim()
  )
  if (lead) {
    return stripTags(lead.text ?? lead.value)
  }
  return stripTags(cfg?.headline ?? '')
}
