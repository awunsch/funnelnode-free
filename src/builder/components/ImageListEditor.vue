<template>
  <div class="fs-images">
    <VueDraggable v-model="list" handle=".fs-images__grip" :animation="150" class="fs-images__list">
      <div v-for="(item, i) in list" :key="item.id" class="fs-images__row">
        <span class="fs-images__grip" :title="t('drag_to_reorder')">
          <i class="ti ti-grip-vertical" aria-hidden="true"></i>
        </span>
        <img v-if="item.image_url" :src="item.image_url" class="fs-images__thumb" alt="" />
        <span v-else class="fs-images__thumb fs-images__thumb--empty">
          <i class="ti ti-photo" aria-hidden="true"></i>
        </span>
        <div class="fs-images__fields">
          <FbButton variant="secondary" size="sm" :icon="item.image_url ? 'ti-pencil' : 'ti-photo'" @click="choose(i)">
            {{ item.image_url ? t('change_image') : t('select_image') }}
          </FbButton>
          <FbInput :model-value="item.alt || ''" :placeholder="t('alt_text')" @update:model-value="(v) => (item.alt = v)" />
        </div>
        <FbButton variant="ghost" size="sm" icon="ti-trash" :aria-label="t('remove')" @click="remove(i)" />
      </div>
    </VueDraggable>

    <FbButton variant="secondary" size="sm" icon="ti-plus" @click="add">{{ t('add_image') }}</FbButton>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import { openMediaLibrary } from '../composables/useMedia'
import { shortId } from '../stepConfig'
import { t } from '../i18n'
import FbButton from './ui/FbButton.vue'
import FbInput from './ui/FbInput.vue'

const props = defineProps<{ items: Array<Record<string, any>> }>()

const list = computed({
  get: () => props.items,
  set: (next) => props.items.splice(0, props.items.length, ...next),
})

async function choose(index: number): Promise<void> {
  const selection = await openMediaLibrary(t('select_image'))
  if (selection) {
    props.items[index].image_url = selection.url
    if (!props.items[index].alt && selection.alt) {
      props.items[index].alt = selection.alt
    }
  }
}

function add(): void {
  props.items.push({ id: shortId('img'), image_url: '', alt: '' })
}

function remove(index: number): void {
  props.items.splice(index, 1)
}
</script>

<style scoped>
.fs-images {
  display: grid;
  gap: 10px;
}

.fs-images__list {
  display: grid;
  gap: 8px;
}

.fs-images__row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: 1px solid var(--fb-border);
  border-radius: var(--fb-radius-md, 8px);
  background: var(--fb-surface);
}

.fs-images__grip {
  cursor: grab;
  color: var(--fb-text-muted);
  display: inline-flex;
}

.fs-images__thumb {
  width: 44px;
  height: 44px;
  object-fit: contain;
  border-radius: 6px;
  background: var(--fb-surface-muted, #f5f5f5);
  flex: none;
}

.fs-images__thumb--empty {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--fb-text-muted);
}

.fs-images__fields {
  display: grid;
  gap: 6px;
  flex: 1;
  min-width: 0;
}
</style>
