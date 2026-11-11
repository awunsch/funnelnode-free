<template>
  <div class="list-head">
    <span>{{ t('blocks') }}</span>
    <FbButton ref="addBtn" variant="ghost" size="sm" icon="ti-plus" @click="openPicker">
      {{ t('add') }}
    </FbButton>
  </div>

  <p v-if="!list.length" class="hint">{{ t('block_empty') }}</p>
  <p v-else-if="!hasHeading" class="hint hint--warn">{{ t('block_no_heading') }}</p>

  <VueDraggable
    v-model="list"
    :animation="150"
    handle=".drag-handle"
    group="result-blocks"
    ghost-class="option-ghost"
    class="wpfb-options"
  >
    <div v-for="(block, index) in list" :key="block.id" class="option-item block-card">
      <div class="option-main">
        <span class="drag-handle" :title="t('drag_to_reorder')">⠿</span>
        <i :class="['ti', BLOCK_ICONS[block.type] || 'ti-square', 'block-card__icon']" aria-hidden="true"></i>
        <button
          type="button"
          class="block-card__toggle"
          :aria-expanded="openId === block.id ? 'true' : 'false'"
          @click="toggle(block.id)"
        >
          <span class="block-card__type">{{ BLOCK_LABELS[block.type] || block.type }}</span>
          <span class="block-card__preview">{{ blockSummary(block) }}</span>
        </button>
        <FbButton variant="ghost" size="sm" icon="ti-copy" :aria-label="t('block_duplicate')" @click="duplicate(index)" />
        <FbButton variant="danger" size="sm" icon="ti-x" :aria-label="t('block_remove')" @click="remove(index)" />
      </div>

      <div v-if="openId === block.id" class="block-card__body">
        <ProTeaser
          v-if="!isPro && PRO_BLOCK_TYPES.has(block.type)"
          compact
          :feature="BLOCK_LABELS[block.type] || block.type"
          :text="t('pro_inactive_field')"
        />
        <BlockFields v-else :block="block" :tokens="tokens" :has-next="hasNext" />

        <div v-if="supportsAlign(block.type) || supportsBox(block.type)" class="block-card__common">
          <div v-if="supportsAlign(block.type)" class="field">
            <label>{{ t('block_align') }}</label>
            <FbSegmented
              :model-value="block.align || alignDefault(block.type)"
              :options="alignOptions"
              @update:model-value="(v) => (block.align = v)"
            />
          </div>
          <div v-if="supportsBox(block.type)" class="field">
            <label>{{ t('block_box') }}</label>
            <FbSegmented
              :model-value="block.boxed || 'none'"
              :options="boxOptions"
              @update:model-value="(v) => (block.boxed = v)"
            />
          </div>
        </div>
      </div>
    </div>
  </VueDraggable>

  <BlockPicker v-if="picker" :x="picker.x" :y="picker.y" @select="addBlock" @close="picker = null" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import FbButton from './ui/FbButton.vue'
import FbSegmented from './ui/FbSegmented.vue'
import BlockFields from './blocks/BlockFields.vue'
import ProTeaser from './ProTeaser.vue'
import { isPro } from '../edition'
import BlockPicker from './BlockPicker.vue'
import {
  alignDefault,
  blockSummary,
  defaultBlock,
  reseedBlockIds,
  supportsAlign,
  supportsBox,
} from '../../shared/result-blocks.js'
import { BLOCK_ICONS, BLOCK_LABELS, PRO_BLOCK_TYPES } from '../blockConfig'
import { t } from '../i18n'

const props = defineProps<{
  config: Record<string, any>
  tokens: Array<{ ph: string; label: string; optional?: boolean }>
  hasNext: boolean
}>()

const list = computed({
  get: () => {
    if (!Array.isArray(props.config.blocks)) {
      props.config.blocks = []
    }
    return props.config.blocks
  },
  set: (next: any[]) => {
    props.config.blocks = next
  },
})

const openId = ref<string>('')
const picker = ref<{ x: number; y: number } | null>(null)
const addBtn = ref<any>(null)

const hasHeading = computed(() =>
  list.value.some((block: any) => block?.type === 'heading' && String(block.text ?? '').trim())
)

const alignOptions = computed(() => [
  { label: t('align_start'), value: 'start', icon: 'ti-align-left' },
  { label: t('align_center'), value: 'center', icon: 'ti-align-center' },
  { label: t('align_end'), value: 'end', icon: 'ti-align-right' },
])

const boxOptions = computed(() => [
  { label: t('block_box_none'), value: 'none' },
  { label: t('block_box_outline'), value: 'outline' },
  { label: t('block_box_filled'), value: 'filled' },
])

function toggle(id: string): void {
  openId.value = openId.value === id ? '' : id
}

function openPicker(event: MouseEvent): void {
  const rect = (event.currentTarget as HTMLElement)?.getBoundingClientRect()
  picker.value = rect
    ? { x: Math.round(rect.right - 280), y: Math.round(rect.bottom + 6) }
    : { x: 24, y: 80 }
}

function addBlock(type: string): void {
  const block = defaultBlock(type)
  list.value = [...list.value, block]
  openId.value = block.id
  picker.value = null
}

function duplicate(index: number): void {
  const copy = JSON.parse(JSON.stringify(list.value[index]))
  reseedBlockIds([copy])
  const next = [...list.value]
  next.splice(index + 1, 0, copy)
  list.value = next
  openId.value = copy.id
}

function remove(index: number): void {
  list.value = list.value.filter((_: unknown, i: number) => i !== index)
}
</script>
