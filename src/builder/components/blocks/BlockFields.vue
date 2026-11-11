<template>
  <template v-if="block.type === 'heading'">
    <div class="field">
      <label>{{ t('label') }}</label>
      <FbTokenText v-model="block.text" :tokens="tokens" />
    </div>
    <div class="field">
      <label>{{ t('block_level') }}</label>
      <FbSegmented :model-value="block.level || 'h2'" :options="levelOptions" @update:model-value="(v) => (block.level = v)" />
    </div>
  </template>

  <template v-else-if="block.type === 'text'">
    <div class="field">
      <FbTokenText v-model="block.text" :tokens="tokens" multiline />
    </div>
    <div class="field">
      <label>{{ t('block_variant') }}</label>
      <FbSegmented :model-value="block.variant || 'normal'" :options="variantOptions" @update:model-value="(v) => (block.variant = v)" />
    </div>
  </template>

  <template v-else-if="block.type === 'stat'">
    <div class="field">
      <label>{{ t('block_value') }}</label>
      <FbTokenText v-model="block.value" :tokens="tokens" />
      <p class="hint">{{ t('block_value_hint') }}</p>
    </div>
    <div class="field">
      <label>{{ t('block_sublabel') }}</label>
      <FbTokenText v-model="block.label" :tokens="tokens" />
    </div>
    <div class="field">
      <label>{{ t('block_caption') }}</label>
      <FbTokenText v-model="block.caption" :tokens="tokens" />
    </div>
    <div class="field">
      <label>{{ t('block_icon') }}</label>
      <FbIconPicker v-model="block.icon" />
    </div>
  </template>

  <template v-else-if="block.type === 'iconlist'">
    <div class="list-head">
      <span>{{ t('block_iconlist') }}</span>
      <FbButton variant="ghost" size="sm" icon="ti-plus" @click="addRow">{{ t('block_add_row') }}</FbButton>
    </div>
    <VueDraggable
      v-model="items"
      :animation="150"
      handle=".drag-handle--sub"
      :group="`bi-${block.id}`"
      ghost-class="option-ghost"
      class="wpfb-options"
    >
      <div v-for="(item, index) in items" :key="item.id || index" class="option-item">
        <div class="option-main">
          <span class="drag-handle drag-handle--sub" :title="t('drag_to_reorder')">⠿</span>
          <FbTokenText v-model="item.text" :tokens="tokens" />
          <FbButton variant="danger" size="sm" icon="ti-x" :aria-label="t('remove')" @click="removeRow(index)" />
        </div>
        <FbIconPicker v-model="item.icon" />
      </div>
    </VueDraggable>
    <div class="field">
      <label>{{ t('block_columns') }}</label>
      <FbSegmented :model-value="String(block.columns || 1)" :options="columnOptions" @update:model-value="(v) => (block.columns = Number(v))" />
    </div>
  </template>

  <template v-else-if="block.type === 'button'">
    <div class="field">
      <label>{{ t('label') }}</label>
      <FbInput v-model="block.label" :placeholder="t('next')" />
    </div>
    <div class="field">
      <label>{{ t('block_action') }}</label>
      <FbSelect :model-value="block.action || 'next'" :options="actionOptions" @update:model-value="(v) => (block.action = v)" />
      <p v-if="(block.action || 'next') === 'next' && !hasNext" class="hint hint--warn">{{ t('block_needs_edge') }}</p>
    </div>
    <template v-if="block.action === 'url'">
      <div class="field">
        <label>{{ t('block_url') }}</label>
        <FbInput v-model="block.url" placeholder="https://" />
        <p v-if="!String(block.url || '').trim()" class="hint hint--warn">{{ t('block_url_missing') }}</p>
      </div>
      <div class="field">
        <label>{{ t('block_target') }}</label>
        <FbSegmented :model-value="block.target || '_self'" :options="targetOptions" @update:model-value="(v) => (block.target = v)" />
      </div>
    </template>
    <div class="field">
      <label>{{ t('block_style') }}</label>
      <FbSegmented :model-value="block.variant || 'primary'" :options="buttonStyleOptions" @update:model-value="(v) => (block.variant = v)" />
    </div>
    <FbToggle :model-value="block.full_width === true" :label="t('block_full_width')" @update:model-value="(v) => (block.full_width = v)" />
  </template>

  <template v-else-if="block.type === 'quote'">
    <div class="field">
      <FbTokenText v-model="block.text" :tokens="tokens" multiline />
    </div>
    <div class="field">
      <label>{{ t('block_author') }}</label>
      <FbInput v-model="block.author" />
    </div>
    <div class="field">
      <label>{{ t('block_role') }}</label>
      <FbInput v-model="block.role" />
    </div>
    <div class="field">
      <label>{{ t('block_avatar') }}</label>
      <ImagePicker v-model="block.avatar_url" :title="t('block_avatar')" fit="cover" />
    </div>
    <div class="field">
      <FbSlider
        :model-value="rating"
        :min="0"
        :max="5"
        :step="1"
        :label="t('block_rating')"
        unit=" / 5"
        @update:model-value="(v) => (block.rating = v)"
      />
      <p v-if="rating === 0" class="hint">{{ t('block_rating_off') }}</p>
    </div>
  </template>

  <template v-else-if="block.type === 'logos'">
    <div class="field">
      <label>{{ t('block_logo_headline') }}</label>
      <FbInput v-model="block.headline" />
    </div>
    <ImageListEditor :items="items" />
    <div class="field">
      <label>{{ t('block_logo_style') }}</label>
      <FbSegmented :model-value="block.style || 'gray'" :options="logoStyleOptions" @update:model-value="(v) => (block.style = v)" />
    </div>
    <FbToggle :model-value="block.slider === true" :label="t('block_logo_slider')" :description="t('block_logo_slider_hint')" @update:model-value="(v) => (block.slider = v)" />
  </template>

  <template v-else-if="block.type === 'image'">
    <ImagePicker v-model="block.url" :title="t('block_image')" />
    <div class="field">
      <label>{{ t('block_alt') }}</label>
      <FbInput v-model="block.alt" />
      <p class="hint">{{ t('block_alt_hint') }}</p>
    </div>
    <div class="field">
      <label>{{ t('block_caption_field') }}</label>
      <FbTokenText v-model="block.caption" :tokens="tokens" />
    </div>
    <div class="field">
      <label>{{ t('block_image_size') }}</label>
      <FbSegmented :model-value="block.size || 'full'" :options="sizeOptions" @update:model-value="(v) => (block.size = v)" />
    </div>
  </template>

  <template v-else-if="block.type === 'divider'">
    <div class="field">
      <label>{{ t('block_divider_style') }}</label>
      <FbSegmented :model-value="block.style || 'solid'" :options="dividerStyleOptions" @update:model-value="(v) => (block.style = v)" />
    </div>
    <div class="field">
      <label>{{ t('block_divider_width') }}</label>
      <FbSegmented :model-value="block.width || 'full'" :options="dividerWidthOptions" @update:model-value="(v) => (block.width = v)" />
    </div>
  </template>

  <template v-else-if="block.type === 'spacer'">
    <div class="field">
      <label>{{ t('block_spacer_size') }}</label>
      <FbSegmented :model-value="block.size || 'md'" :options="spacerOptions" @update:model-value="(v) => (block.size = v)" />
    </div>
  </template>

  <p v-else class="hint hint--warn">{{ t('block_unknown') }}</p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import FbInput from '../ui/FbInput.vue'
import FbSelect from '../ui/FbSelect.vue'
import FbSegmented from '../ui/FbSegmented.vue'
import FbToggle from '../ui/FbToggle.vue'
import FbSlider from '../ui/FbSlider.vue'
import FbButton from '../ui/FbButton.vue'
import FbIconPicker from '../ui/FbIconPicker.vue'
import FbTokenText from '../ui/FbTokenText.vue'
import ImagePicker from '../ImagePicker.vue'
import ImageListEditor from '../ImageListEditor.vue'
import { blockId } from '../../../shared/result-blocks.js'
import { t } from '../../i18n'

const props = defineProps<{
  block: Record<string, any>
  tokens: Array<{ ph: string; label: string; optional?: boolean }>
  hasNext: boolean
}>()

const items = computed({
  get: () => {
    if (!Array.isArray(props.block.items)) {
      props.block.items = []
    }
    return props.block.items
  },
  set: (next: any[]) => {
    props.block.items = next
  },
})

function addRow(): void {
  items.value = [...items.value, { id: blockId('bi'), icon: 'ti-check', text: '' }]
}

const rating = computed(() => Math.max(0, Math.min(5, Number(props.block.rating) || 0)))

function removeRow(index: number): void {
  items.value = items.value.filter((_: unknown, i: number) => i !== index)
}

const levelOptions = computed(() => [
  { label: t('block_level_h2'), value: 'h2' },
  { label: t('block_level_h3'), value: 'h3' },
])
const variantOptions = computed(() => [
  { label: t('block_variant_normal'), value: 'normal' },
  { label: t('block_variant_small'), value: 'small' },
])
const columnOptions = computed(() => [
  { label: t('block_one_column'), value: '1' },
  { label: t('block_two_columns'), value: '2' },
])
const actionOptions = computed(() => [
  { label: t('block_action_next'), value: 'next' },
  { label: t('block_action_url'), value: 'url' },
  { label: t('block_action_restart'), value: 'restart' },
])
const targetOptions = computed(() => [
  { label: t('block_target_self'), value: '_self' },
  { label: t('block_target_blank'), value: '_blank' },
])
const buttonStyleOptions = computed(() => [
  { label: t('block_style_primary'), value: 'primary' },
  { label: t('block_style_secondary'), value: 'secondary' },
])
const logoStyleOptions = computed(() => [
  { label: t('block_logo_gray'), value: 'gray' },
  { label: t('block_logo_color'), value: 'color' },
  { label: t('block_logo_light'), value: 'light' },
])
const sizeOptions = computed(() => [
  { label: t('block_size_full'), value: 'full' },
  { label: t('block_size_medium'), value: 'medium' },
  { label: t('block_size_small'), value: 'small' },
])
const dividerStyleOptions = computed(() => [
  { label: t('block_divider_solid'), value: 'solid' },
  { label: t('block_divider_dashed'), value: 'dashed' },
])
const dividerWidthOptions = computed(() => [
  { label: t('block_divider_full'), value: 'full' },
  { label: t('block_divider_short'), value: 'short' },
])
const spacerOptions = computed(() => [
  { label: 'S', value: 'sm' },
  { label: 'M', value: 'md' },
  { label: 'L', value: 'lg' },
  { label: 'XL', value: 'xl' },
])
</script>
