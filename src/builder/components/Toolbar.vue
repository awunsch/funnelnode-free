<template>
  <div class="fb-toolbar">
    <FbButton variant="ghost" size="sm" icon="ti-arrow-left" @click="requestClose">{{ t('overview') }}</FbButton>
    <span class="fb-toolbar__divider"></span>
    <button
      v-if="!renaming"
      type="button"
      class="fb-toolbar__title"
      :title="t('rename_funnel')"
      @click="startRename"
    >
      {{ store.current?.title }}
      <i class="ti ti-pencil" aria-hidden="true"></i>
    </button>
    <input
      v-else
      ref="renameInput"
      v-model="renameValue"
      type="text"
      class="fb-toolbar__rename"
      :aria-label="t('funnel_name')"
      @keyup.enter="commitRename"
      @keyup.esc="cancelRename"
      @blur="commitRename"
    />
    <FbBadge
      :label="store.current?.status === 'published' ? t('status_live') : t('status_draft')"
      :kind="store.current?.status === 'published' ? 'success' : 'neutral'"
    />
    <span v-if="store.current?.draft_differs" class="fb-toolbar__draft-hint">{{ t('unpublished_changes') }}</span>

    <span class="fb-toolbar__spacer"></span>

    <span class="fb-toolbar__autosave" :class="{ 'is-error': store.messageIsError }">
      <template v-if="store.saving"><i class="ti ti-loader-2 fb-spin" aria-hidden="true"></i>{{ t('saving') }}</template>
      <template v-else-if="store.message">
        <i :class="['ti', store.messageIsError ? 'ti-alert-triangle' : 'ti-check']" aria-hidden="true"></i>{{ store.message }}
      </template>
    </span>
    <span class="fb-toolbar__divider"></span>

    <FbButton
      variant="ghost"
      size="sm"
      icon="ti-arrow-back-up"
      :disabled="!history.canUndo.value"
      :aria-label="t('undo')"
      :title="`${t('undo')} (⌘Z)`"
      @click="history.undo()"
    />
    <FbButton
      variant="ghost"
      size="sm"
      icon="ti-arrow-forward-up"
      :disabled="!history.canRedo.value"
      :aria-label="t('redo')"
      :title="`${t('redo')} (⇧⌘Z)`"
      @click="history.redo()"
    />
    <span class="fb-toolbar__divider"></span>

    <span class="fb-settings-btn">
      <FbButton
        variant="secondary"
        size="sm"
        icon="ti-adjustments"
        :class="{ 'is-active': ui.settingsOpen }"
        data-tour="funnel-settings"
        @click="ui.toggleSettings()"
      >{{ t('funnel_settings') }}</FbButton>
      <span v-if="needsMailSetup" class="fb-settings-btn__dot" :title="t('mail_setup_dot_hint')"></span>
    </span>

    <div class="fb-add">
      <FbButton
        variant="secondary"
        size="sm"
        icon="ti-plus"
        :aria-label="t('add_step')"
        :title="t('add_step')"
        data-tour="add-step"
        @click="addOpen = !addOpen"
      />
      <template v-if="addOpen">
        <div class="fb-add__backdrop" @click="addOpen = false"></div>
        <div class="fb-add__panel">
          <span class="fb-add__heading">{{ t('choose_step_type') }}</span>
          <button
            v-for="t in stepTypes"
            :key="t"
            class="fb-add__item"
            :class="itemClass(t)"
            @click="proLocked(t) ? openProUpsell(manageUrl) : add(t)"
          >
            <span class="fb-add__icon" :style="{ background: colorsSoft[t], color: colors[t] }">
              <i :class="['ti', icons[t]]" aria-hidden="true"></i>
            </span>
            <span class="fb-add__text">
              <span class="fb-add__label">{{ labels[t] }}</span>
              <span class="fb-add__desc">{{ descriptions[t] }}</span>
            </span>
          </button>
        </div>
      </template>
    </div>

    <FbButton
      variant="secondary"
      size="sm"
      icon="ti-eye"
      :disabled="store.saving"
      :aria-label="t('preview_button')"
      :title="t('preview_button')"
      data-tour="preview"
      @click="openPreview"
    />
    <FbButton
      variant="secondary"
      size="sm"
      icon="ti-device-floppy"
      :disabled="store.saving"
      :aria-label="t('save_draft')"
      :title="t('save_draft')"
      @click="save(false)"
    />
    <FbButton
      v-if="store.current?.status === 'published'"
      variant="secondary"
      size="sm"
      :icon="shortcodeCopied ? 'ti-check' : 'ti-code'"
      :aria-label="t('copy_shortcode')"
      :title="shortcodeCopied ? t('shortcode_copied') : t('copy_shortcode')"
      @click="copyToolbarShortcode"
    />
    <FbButton
      variant="primary"
      size="sm"
      icon="ti-rocket"
      :disabled="store.saving"
      data-tour="publish"
      @click="requestPublish"
    >{{ publishLabel }}</FbButton>
    <FbButton
      v-if="store.current?.status === 'published'"
      variant="ghost"
      size="sm"
      icon="ti-world-off"
      :disabled="store.saving"
      :aria-label="t('unpublish_funnel')"
      :title="t('unpublish_funnel')"
      @click="store.unpublishFunnel(store.current.id)"
    />

    <PreviewModal v-if="previewOpen" :funnel-id="store.current?.id ?? 0" @close="previewOpen = false" />

    <Teleport to="body">
      <div v-if="leaveOpen" class="fb-modal__backdrop" @click.self="leaveOpen = false">
        <div class="fb-modal" role="alertdialog" :aria-label="t('unsaved_title')">
          <h3 class="fb-modal__title">
            <i class="ti ti-alert-triangle" aria-hidden="true"></i>{{ t('unsaved_title') }}
          </h3>
          <p class="fb-modal__line">{{ t('unsaved_text') }}</p>
          <div class="fb-modal__actions">
            <FbButton variant="ghost" size="sm" @click="leaveOpen = false">{{ t('cancel') }}</FbButton>
            <FbButton variant="secondary" size="sm" icon="ti-trash" @click="discardAndClose">
              {{ t('discard_changes') }}
            </FbButton>
            <FbButton variant="primary" size="sm" icon="ti-device-floppy" :disabled="store.saving" @click="saveAndClose">
              {{ t('save_and_leave') }}
            </FbButton>
          </div>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div v-if="preflightOpen" class="fb-modal__backdrop" @click.self="preflightOpen = false">
        <div class="fb-modal" role="alertdialog" :aria-label="t('preflight_title')">
          <h3 class="fb-modal__title">
            <i class="ti ti-rocket" aria-hidden="true"></i>{{ t('preflight_title') }}
          </h3>

          <template v-if="needsMailSetup">
            <p class="fb-modal__warning">
              <i class="ti ti-alert-triangle" aria-hidden="true"></i>
              {{ tf('preflight_fallback_warning', effectiveRecipients) }}
            </p>
            <p class="fb-modal__line">
              <i :class="['ti', confirmationEnabled ? 'ti-circle-check' : 'ti-circle-dashed']" aria-hidden="true"></i>
              {{ confirmationEnabled ? t('preflight_confirmation_on') : t('preflight_confirmation_off') }}
            </p>
          </template>

          <template v-if="orphanTokens.length">
            <p class="fb-modal__warning">
              <i class="ti ti-alert-triangle" aria-hidden="true"></i>
              <span>
                {{ t('preflight_orphan_text') }}
                <br />
                <template v-for="(o, i) in orphanTokens" :key="o.ph + i">
                  <code>{{ o.ph }}</code> ({{ o.step }}){{ i < orphanTokens.length - 1 ? ', ' : '' }}
                </template>
              </span>
            </p>
          </template>

          <div class="fb-modal__actions">
            <FbButton v-if="needsMailSetup" variant="secondary" size="sm" icon="ti-adjustments" @click="openSettingsFromPreflight">
              {{ t('open_settings') }}
            </FbButton>
            <FbButton
              v-if="orphanTokens.length"
              variant="secondary"
              size="sm"
              icon="ti-eraser"
              data-preflight="remove-orphans"
              @click="removeOrphanTokens"
            >
              {{ t('preflight_orphan_remove') }}
            </FbButton>
            <FbButton variant="primary" size="sm" icon="ti-rocket" @click="publishAnyway">
              {{ t('publish_anyway') }}
            </FbButton>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useVueFlow } from '@vue-flow/core'
import { useFunnelStore } from '../stores/funnel'
import { useUiStore } from '../stores/ui'
import {
  STEP_TYPES,
  isProStep,
  openProUpsell,
  STEP_LABELS,
  STEP_ICONS,
  STEP_COLORS,
  STEP_COLORS_SOFT,
  STEP_DESCRIPTIONS,
} from '../stepConfig'
import { isPro, isProBuild, manageUrl } from '../edition'
import FbProBadge from '../../pro/builder/components/ui/FbProBadge.vue'
import { buildStepNode } from '../composables/useCreateStep'
import { collectAllPlaceholders } from '../composables/usePlaceholders'
import { blockTexts } from '../../shared/result-blocks.js'
import { stripPlaceholders } from '../../shared/placeholders.js'
import { t, tf } from '../i18n'
import { copyText } from '../composables/useClipboard'
import { useMailSetup } from '../composables/useMailSetup'
import { useHistory } from '../composables/useHistory'
import PreviewModal from './PreviewModal.vue'
import type { StepType } from '../types'

const emit = defineEmits<{ close: [] }>()

const store = useFunnelStore()
const ui = useUiStore()
const { needsMailSetup, effectiveRecipients, confirmationEnabled } = useMailSetup()
const { toObject, addNodes, getNodes, project, vueFlowRef } = useVueFlow('wpfb')

const history = useHistory()

function onHistoryKeydown(event: KeyboardEvent): void {
  const target = event.target as HTMLElement | null
  if (
    target &&
    (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
  ) {
    return
  }
  if (!(event.metaKey || event.ctrlKey)) {
    return
  }
  const key = event.key.toLowerCase()
  if (key === 'z' && !event.shiftKey) {
    event.preventDefault()
    history.undo()
  } else if ((key === 'z' && event.shiftKey) || key === 'y') {
    event.preventDefault()
    history.redo()
  }
}

const stepTypes = STEP_TYPES.filter((type) => __FB_PRO__ || !isProStep(type))
const itemClass = (type: StepType): string => (__FB_PRO__ && proLocked(type) ? 'is-pro-only' : '')
const proLocked = (type: StepType): boolean => __FB_PRO__ && !isPro && isProStep(type)
const labels = STEP_LABELS
const icons = STEP_ICONS
const colors = STEP_COLORS
const colorsSoft = STEP_COLORS_SOFT
const descriptions = STEP_DESCRIPTIONS

const addOpen = ref(false)
let counter = 0

const shortcodeCopied = ref(false)

async function copyToolbarShortcode(): Promise<void> {
  if (!store.current) {
    return
  }
  await copyText(`[funnelnode id=${store.current.id}]`)
  shortcodeCopied.value = true
  window.setTimeout(() => (shortcodeCopied.value = false), 1500)
}

const publishLabel = computed(() =>
  store.current?.status === 'published' && store.current?.draft_differs
    ? t('publish_changes')
    : t('publish')
)

const renaming = ref(false)
const renameValue = ref('')
const renameInput = ref<HTMLInputElement | null>(null)

async function startRename(): Promise<void> {
  renameValue.value = store.current?.title ?? ''
  renaming.value = true
  await nextTick()
  renameInput.value?.focus()
  renameInput.value?.select()
}

function cancelRename(): void {
  renaming.value = false
}

async function commitRename(): Promise<void> {
  if (!renaming.value) {
    return
  }
  renaming.value = false

  const title = renameValue.value.trim()
  if (!title || title === store.current?.title) {
    return
  }
  await store.rename(title)
}

const NEW_W = 234

function add(type: StepType): void {
  counter += 1
  const rect = vueFlowRef.value?.getBoundingClientRect()
  const center = project({ x: (rect?.width ?? 800) / 2, y: (rect?.height ?? 500) / 2.5 })
  const cascade = (counter % 5) * 28
  const node = buildStepNode(
    type,
    { x: center.x - NEW_W / 2 + cascade, y: center.y + cascade },
    getNodes.value as any[]
  )
  addNodes([node])
  ui.select(node.id)
  addOpen.value = false
}

async function save(publish: boolean): Promise<void> {
  const obj = toObject()
  const saved = JSON.stringify({
    nodes: obj.nodes,
    edges: obj.edges,
    settings: store.current?.settings ?? {},
  })
  await store.save(obj.nodes, obj.edges, publish)
  baseline = saved
}

const AUTOSAVE_MS = 30000
let baseline: string | null = null
let autosaveTimer: number | null = null

function snapshot(): string {
  const obj = toObject()
  return JSON.stringify({
    nodes: obj.nodes,
    edges: obj.edges,
    settings: store.current?.settings ?? {},
  })
}

async function autosaveTick(): Promise<void> {
  if (!store.current || store.saving || preflightOpen.value) {
    return
  }
  const current = snapshot()
  if (baseline === null) {
    baseline = current
    return
  }
  if (current !== baseline) {
    await save(false)
  }
}

function isDirty(): boolean {
  return baseline !== null && snapshot() !== baseline
}

const previewOpen = ref(false)

async function openPreview(): Promise<void> {
  if (isDirty()) {
    await save(false)
  }
  previewOpen.value = true
}

function onBeforeUnload(event: BeforeUnloadEvent): void {
  if (isDirty()) {
    event.preventDefault()
    event.returnValue = ''
  }
}

const leaveOpen = ref(false)

function requestClose(): void {
  if (isDirty()) {
    leaveOpen.value = true
    return
  }
  emit('close')
}

async function saveAndClose(): Promise<void> {
  await save(false)
  leaveOpen.value = false
  emit('close')
}

function discardAndClose(): void {
  leaveOpen.value = false
  emit('close')
}

watch(
  () => store.current?.id,
  () => {
    baseline = null
    window.setTimeout(() => {
      if (store.current && baseline === null) {
        baseline = snapshot()
      }
    }, 1000)
  },
  { immediate: true }
)

onMounted(() => {
  autosaveTimer = window.setInterval(autosaveTick, AUTOSAVE_MS)
  window.addEventListener('beforeunload', onBeforeUnload)
  window.addEventListener('keydown', onHistoryKeydown)
})

onBeforeUnmount(() => {
  if (autosaveTimer) {
    window.clearInterval(autosaveTimer)
  }
  window.removeEventListener('beforeunload', onBeforeUnload)
  window.removeEventListener('keydown', onHistoryKeydown)
})

const preflightOpen = ref(false)

const TEXT_KEYS = ['headline', 'subtext', 'body', 'question', 'button_text'] as const
const BLOCK_TEXT_KEYS = ['text', 'value', 'label', 'caption', 'author', 'role', 'headline'] as const

function knownPlaceholders(nodes: any[]): Set<string> {
  const known = new Set(collectAllPlaceholders(nodes, t('funnel_title_token')).map((i) => i.ph))
  known.add('{date}')
  known.add('{time}')
  return known
}

const orphanTokens = computed<Array<{ ph: string; step: string }>>(() => {
  const nodes = getNodes.value as any[]
  const known = knownPlaceholders(nodes)

  const found: Array<{ ph: string; step: string }> = []
  const seen = new Set<string>()

  for (const node of nodes) {
    const cfg = node.data?.config ?? {}
    const texts = [
      cfg.headline,
      cfg.subtext,
      cfg.body,
      cfg.question,
      cfg.button_text,
      ...blockTexts(cfg.blocks),
    ]
    for (const text of texts) {
      for (const match of String(text ?? '').matchAll(/\{([\w.-]+)(?:\|[^}]*)?\}/g)) {
        const bare = `{${match[1]}}`
        const key = `${node.id}|${bare}`
        if (known.has(bare) || seen.has(key)) {
          continue
        }
        seen.add(key)
        found.push({ ph: bare, step: node.data?.label || node.id })
      }
    }
  }
  return found
})

function requestPublish(): void {
  if (needsMailSetup.value || orphanTokens.value.length) {
    preflightOpen.value = true
    return
  }
  void save(true)
}

function publishAnyway(): void {
  preflightOpen.value = false
  void save(true)
}

function removeOrphanTokens(): void {
  const nodes = getNodes.value as any[]
  const known = knownPlaceholders(nodes)
  const isOrphan = (key: string): boolean => !known.has(`{${key}}`)
  const strip = (holder: Record<string, any>, keys: readonly string[]): void => {
    for (const key of keys) {
      if (typeof holder[key] === 'string' && holder[key].includes('{')) {
        holder[key] = stripPlaceholders(holder[key], isOrphan)
      }
    }
  }
  for (const node of nodes) {
    const cfg = node.data?.config
    if (!cfg) {
      continue
    }
    strip(cfg, TEXT_KEYS)
    for (const block of Array.isArray(cfg.blocks) ? cfg.blocks : []) {
      if (!block) {
        continue
      }
      strip(block, BLOCK_TEXT_KEYS)
      for (const item of Array.isArray(block.items) ? block.items : []) {
        if (item) {
          strip(item, ['text'])
        }
      }
    }
  }
  if (!needsMailSetup.value) {
    publishAnyway()
  }
}

function openSettingsFromPreflight(): void {
  preflightOpen.value = false
  if (!ui.settingsOpen) {
    ui.toggleSettings()
  }
}
</script>
