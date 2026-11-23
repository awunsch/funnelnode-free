<template>
  <div class="fb-tokentext-wrap">
    <div v-if="rich" class="fb-tokentext-tools" role="toolbar" :aria-label="t('formatting')">
      <button type="button" :class="{ 'is-active': formatState.bold }" :title="`${t('format_bold')} (⌘B)`" @mousedown.prevent @click="format('bold')">
        <i class="ti ti-bold" aria-hidden="true"></i>
      </button>
      <button type="button" :class="{ 'is-active': formatState.italic }" :title="`${t('format_italic')} (⌘I)`" @mousedown.prevent @click="format('italic')">
        <i class="ti ti-italic" aria-hidden="true"></i>
      </button>
      <button type="button" :class="{ 'is-active': formatState.mark }" :title="t('format_highlight')" @mousedown.prevent @click="format('mark')">
        <i class="ti ti-highlight" aria-hidden="true"></i>
      </button>
      <button type="button" :class="{ 'is-active': formatState.link }" :title="t('format_link')" @mousedown.prevent @click="toggleLink">
        <i class="ti ti-link" aria-hidden="true"></i>
      </button>
    </div>
    <div
      ref="root"
      class="fb-tokentext"
      :class="{ 'fb-tokentext--multi': multiline }"
      contenteditable="true"
      role="textbox"
      :aria-multiline="multiline ? 'true' : 'false'"
      @input="onInput"
      @focusin="onFocusIn"
      @keydown="onKeydown"
      @paste="onPaste"
      @click="onClick"
    ></div>

    <div v-if="editing" class="fb-token-edit">
      <label :for="editId">{{ tf('ph_fallback_label', editing.label) }}</label>
      <div class="fb-token-edit__row">
        <input
          :id="editId"
          v-model="editValue"
          type="text"
          class="fb-input"
          :placeholder="t('ph_fallback_placeholder')"
          @keydown.enter.prevent="applyFallback"
          @keydown.esc.prevent="editing = null"
        />
        <button type="button" class="fb-token-edit__btn is-primary" @mousedown.prevent="applyFallback">
          {{ t('apply') }}
        </button>
        <button type="button" class="fb-token-edit__btn" @mousedown.prevent="editing = null">
          {{ t('cancel') }}
        </button>
      </div>
      <p class="hint">{{ editValue.trim() ? tf('ph_fallback_hint', editValue.trim()) : t('ph_fallback_empty_hint') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  setActiveTokenEditor,
  clearActiveTokenEditor,
  hasActiveTokenEditor,
} from '../../composables/useTokenText'
import { t, tf } from '../../i18n'

export interface TokenDef {
  ph: string
  label: string
  optional?: boolean
}

const props = withDefaults(
  defineProps<{
    modelValue: string
    tokens?: TokenDef[]
    multiline?: boolean
    rich?: boolean
  }>(),
  { tokens: () => [], multiline: false, rich: true }
)
const emit = defineEmits<{ 'update:modelValue': [string] }>()

const root = ref<HTMLElement | null>(null)
const PH_RE = /\{([\w.-]+)(?:\|([^}]*))?\}/g

function isChipKey(bare: string): boolean {
  if (__FB_PRO__ && (bare.startsWith('{calc.') || bare.startsWith('{map.'))) {
    return true
  }
  return props.tokens.some((t) => t.ph === bare)
}

let lastEmitted = ''

let savedRange: Range | null = null

const editId = `fb-tok-${Math.random().toString(36).slice(2, 8)}`
const editing = ref<{ chip: HTMLElement; bare: string; label: string } | null>(null)
const editValue = ref('')

function tokenLabel(bare: string): { label: string; orphan: boolean; optional: boolean } {
  const def = props.tokens.find((t) => t.ph === bare)
  return def
    ? { label: def.label, orphan: false, optional: !!def.optional }
    : { label: bare, orphan: true, optional: false }
}

function makeChip(full: string, bare: string, fallback: string): HTMLElement {
  const info = tokenLabel(bare)
  const needsFallback = info.optional && '' === fallback

  const chip = document.createElement('span')
  chip.className = [
    'fb-token',
    info.orphan ? 'fb-token--orphan' : '',
    needsFallback ? 'fb-token--nofallback' : '',
  ].filter(Boolean).join(' ')
  chip.contentEditable = 'false'
  chip.dataset.ph = full
  chip.dataset.bare = bare
  chip.title = needsFallback ? t('ph_optional_warn') : full
  chip.textContent = fallback ? `${info.label} · ${t('ph_chip_fallback')} ${fallback}` : info.label
  return chip
}

const INLINE_TAGS: Record<string, string> = { STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', MARK: 'mark' }

function appendChipified(parent: Node, text: string): void {
  let last = 0
  let match: RegExpExecArray | null
  PH_RE.lastIndex = 0
  while ((match = PH_RE.exec(text))) {
    const bare = `{${match[1]}}`
    if (!isChipKey(bare)) {
      continue
    }
    if (match.index > last) {
      parent.appendChild(document.createTextNode(text.slice(last, match.index)))
    }
    parent.appendChild(makeChip(match[0], bare, match[2] ?? ''))
    last = match.index + match[0].length
  }
  if (last < text.length) {
    parent.appendChild(document.createTextNode(text.slice(last)))
  }
}

function safeHref(raw: string): string {
  const url = raw.trim()
  return /^https?:\/\//i.test(url) ? url : ''
}

function appendRich(parent: Node, node: Node): void {
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      appendChipified(parent, child.textContent ?? '')
    } else if (child instanceof HTMLElement) {
      if (child.tagName === 'BR') {
        parent.appendChild(document.createTextNode('\n'))
      } else if (child.tagName === 'A' && safeHref(child.getAttribute('href') ?? '')) {
        const anchor = document.createElement('a')
        anchor.setAttribute('href', safeHref(child.getAttribute('href') ?? ''))
        appendRich(anchor, child)
        parent.appendChild(anchor)
      } else if (INLINE_TAGS[child.tagName]) {
        const el = document.createElement(INLINE_TAGS[child.tagName])
        appendRich(el, child)
        parent.appendChild(el)
      } else {
        appendRich(parent, child)
      }
    }
  })
}

function buildFragment(value: string): DocumentFragment {
  const fragment = document.createDocumentFragment()
  const doc = new DOMParser().parseFromString(value ?? '', 'text/html')
  appendRich(fragment, doc.body)
  return fragment
}

function renderFromValue(value: string): void {
  const el = root.value
  if (!el) {
    return
  }
  el.textContent = ''
  el.appendChild(buildFragment(value ?? ''))
}

function escText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function serializeNode(parent: Node): string {
  let out = ''
  parent.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      out += props.rich ? escText(child.textContent ?? '') : (child.textContent ?? '')
    } else if (child instanceof HTMLElement) {
      if (child.dataset.ph) {
        out += child.dataset.ph
      } else if (child.tagName === 'BR') {
        out += '\n'
      } else if (props.rich && child.tagName === 'A' && safeHref(child.getAttribute('href') ?? '')) {
        const inner = serializeNode(child)
        if (inner) {
          out += `<a href="${escText(safeHref(child.getAttribute('href') ?? ''))}">${inner}</a>`
        }
      } else if (props.rich && INLINE_TAGS[child.tagName]) {
        const tag = INLINE_TAGS[child.tagName]
        const inner = serializeNode(child)
        if (inner) {
          out += `<${tag}>${inner}</${tag}>`
        }
      } else {
        if (out && !out.endsWith('\n')) {
          out += '\n'
        }
        out += serializeNode(child)
      }
    }
  })
  return out
}

function serialize(): string {
  const el = root.value
  return el ? serializeNode(el) : ''
}

function onInput(): void {
  lastEmitted = serialize()
  emit('update:modelValue', lastEmitted)
}

function insertNodesAtCaret(nodes: Node[]): boolean {
  const el = root.value
  const selection = window.getSelection()
  if (!el || !selection || !selection.rangeCount) {
    return false
  }
  const range = selection.getRangeAt(0)
  if (!el.contains(range.commonAncestorContainer)) {
    return false
  }
  range.deleteContents()
  let lastNode: Node | null = null
  for (const node of nodes) {
    range.insertNode(node)
    range.setStartAfter(node)
    range.collapse(true)
    lastNode = node
  }
  if (lastNode) {
    selection.removeAllRanges()
    selection.addRange(range)
  }
  return true
}

function insertToken(full: string): void {
  const el = root.value
  if (!el) {
    return
  }
  el.focus()

  if (savedRange && el.contains(savedRange.commonAncestorContainer)) {
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(savedRange)
  }

  const parsed = /^\{([\w.-]+)(?:\|([^}]*))?\}$/.exec(full)
  const chip = makeChip(full, parsed ? `{${parsed[1]}}` : full, parsed?.[2] ?? '')
  if (!insertNodesAtCaret([chip])) {
    el.appendChild(chip)
  }
  onInput()
}

const TOGGLE_MATCH: Record<string, string[]> = {
  strong: ['STRONG', 'B'],
  em: ['EM', 'I'],
  mark: ['MARK'],
}

function toggleInline(tag: 'strong' | 'em' | 'mark'): void {
  const el = root.value
  const selection = window.getSelection()
  if (!el || !selection || !selection.rangeCount) {
    return
  }
  const range = selection.getRangeAt(0)
  if (!el.contains(range.commonAncestorContainer)) {
    return
  }

  let ancestor: Node | null = range.commonAncestorContainer
  while (ancestor && ancestor !== el) {
    if (ancestor instanceof HTMLElement && TOGGLE_MATCH[tag].includes(ancestor.tagName)) {
      const parent = ancestor.parentNode as Node
      while (ancestor.firstChild) {
        parent.insertBefore(ancestor.firstChild, ancestor)
      }
      parent.removeChild(ancestor)
      return
    }
    ancestor = ancestor.parentNode
  }

  if (range.collapsed) {
    return
  }
  const wrapper = document.createElement(tag)
  wrapper.appendChild(range.extractContents())
  wrapper.querySelectorAll(TOGGLE_MATCH[tag].join(',')).forEach((nested) => {
    while (nested.firstChild) {
      nested.parentNode?.insertBefore(nested.firstChild, nested)
    }
    nested.remove()
  })
  range.insertNode(wrapper)
  const restored = document.createRange()
  restored.selectNodeContents(wrapper)
  selection.removeAllRanges()
  selection.addRange(restored)
}

function toggleLink(): void {
  const el = root.value
  const selection = window.getSelection()
  if (!el || !selection || !selection.rangeCount) {
    return
  }
  el.focus()
  const range = selection.getRangeAt(0)
  if (!el.contains(range.commonAncestorContainer)) {
    return
  }

  let ancestor: Node | null = range.commonAncestorContainer
  while (ancestor && ancestor !== el) {
    if (ancestor instanceof HTMLElement && ancestor.tagName === 'A') {
      const parent = ancestor.parentNode as Node
      while (ancestor.firstChild) {
        parent.insertBefore(ancestor.firstChild, ancestor)
      }
      parent.removeChild(ancestor)
      onInput()
      refreshChipSelection()
      return
    }
    ancestor = ancestor.parentNode
  }

  if (range.collapsed) {
    return
  }

  let url = (window.prompt(t('link_prompt')) ?? '').trim()
  if (!url) {
    return
  }
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`
  }

  const anchor = document.createElement('a')
  anchor.setAttribute('href', url)
  anchor.appendChild(range.extractContents())
  anchor.querySelectorAll('a').forEach((nested) => {
    while (nested.firstChild) {
      nested.parentNode?.insertBefore(nested.firstChild, nested)
    }
    nested.remove()
  })
  range.insertNode(anchor)
  const restored = document.createRange()
  restored.selectNodeContents(anchor)
  selection.removeAllRanges()
  selection.addRange(restored)
  onInput()
  refreshChipSelection()
}

const COMMAND_TAG = { bold: 'strong', italic: 'em', mark: 'mark' } as const

function format(command: 'bold' | 'italic' | 'mark'): void {
  const el = root.value
  if (!el) {
    return
  }
  el.focus()
  toggleInline(COMMAND_TAG[command])
  onInput()
  refreshChipSelection()
}

function onFocusIn(): void {
  setActiveTokenEditor(insertToken)
}

function onClick(event: MouseEvent): void {
  const target = event.target as HTMLElement | null
  const chip = target?.closest?.('.fb-token') as HTMLElement | null
  if (!chip || !root.value?.contains(chip)) {
    return
  }
  const selection = window.getSelection()
  if (!selection) {
    return
  }
  const range = document.createRange()
  range.selectNode(chip)
  selection.removeAllRanges()
  selection.addRange(range)
  refreshChipSelection()

  const bare = chip.dataset.bare ?? chip.dataset.ph ?? ''
  const def = props.tokens.find((tk) => tk.ph === bare)
  if (!def?.optional) {
    return
  }
  const parsed = /^\{[\w.-]+(?:\|([^}]*))?\}$/.exec(chip.dataset.ph ?? '')
  editing.value = { chip, bare, label: def.label }
  editValue.value = parsed?.[1] ?? ''
  nextTick(() => document.getElementById(editId)?.focus())
}

function applyFallback(): void {
  const target = editing.value
  if (!target) {
    return
  }
  const clean = editValue.value.trim().replace(/[{}|]/g, '')
  const full = clean ? `${target.bare.slice(0, -1)}|${clean}}` : target.bare
  const fresh = makeChip(full, target.bare, clean)
  target.chip.replaceWith(fresh)
  editing.value = null
  onInput()
}

const formatState = reactive({ bold: false, italic: false, mark: false, link: false })

function refreshChipSelection(): void {
  const el = root.value
  if (!el) {
    return
  }
  const selection = window.getSelection()
  const range = selection && selection.rangeCount ? selection.getRangeAt(0) : null
  const inEditor = !!range && el.contains(range.commonAncestorContainer)
  const active = inEditor && !!range && !range.collapsed

  if (inEditor && range) {
    savedRange = range.cloneRange()
  }

  el.querySelectorAll('.fb-token').forEach((chip) => {
    chip.classList.toggle('is-selected', active && !!range && range.intersectsNode(chip))
  })

  formatState.bold = false
  formatState.italic = false
  formatState.mark = false
  formatState.link = false
  if (inEditor && range) {
    let node: Node | null = range.commonAncestorContainer
    while (node && node !== el) {
      if (node instanceof HTMLElement) {
        const tag = node.tagName
        if (tag === 'STRONG' || tag === 'B') formatState.bold = true
        if (tag === 'EM' || tag === 'I') formatState.italic = true
        if (tag === 'MARK') formatState.mark = true
        if (tag === 'A') formatState.link = true
      }
      node = node.parentNode
    }
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.metaKey || event.ctrlKey) {
    const key = event.key.toLowerCase()
    if (key === 'b' || key === 'i') {
      event.preventDefault()
      if (props.rich) {
        format(key === 'b' ? 'bold' : 'italic')
      }
      return
    }
  }
  if (event.key !== 'Enter') {
    return
  }
  event.preventDefault()
  if (props.multiline) {
    insertNodesAtCaret([document.createTextNode('\n')])
    onInput()
  }
}

function onPaste(event: ClipboardEvent): void {
  event.preventDefault()
  const text = event.clipboardData?.getData('text/plain') ?? ''
  if (!text) {
    return
  }
  const nodes = Array.from(buildFragment(props.multiline ? text : text.replace(/\n+/g, ' ')).childNodes)
  insertNodesAtCaret(nodes)
  onInput()
}

onMounted(() => {
  document.addEventListener('selectionchange', refreshChipSelection)
  renderFromValue(props.modelValue ?? '')
  lastEmitted = props.modelValue ?? ''
  window.setTimeout(() => {
    if (!hasActiveTokenEditor()) {
      setActiveTokenEditor(insertToken)
    }
  }, 0)
})

watch(
  () => props.modelValue,
  (value) => {
    if ((value ?? '') !== lastEmitted) {
      renderFromValue(value ?? '')
      lastEmitted = value ?? ''
    }
  }
)

watch(
  () => props.tokens,
  () => {
    if (document.activeElement !== root.value) {
      renderFromValue(lastEmitted)
    }
  },
  { deep: true }
)

onBeforeUnmount(() => {
  document.removeEventListener('selectionchange', refreshChipSelection)
  clearActiveTokenEditor(insertToken)
})
</script>
