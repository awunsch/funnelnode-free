<template>
  <div class="image-picker">
    <img
      v-if="modelValue"
      :src="modelValue"
      class="image-picker__preview"
      :class="{ 'image-picker__preview--contain': fit === 'contain' }"
      alt=""
    />
    <div class="image-picker__actions">
      <FbButton variant="secondary" size="sm" :icon="modelValue ? 'ti-pencil' : 'ti-photo'" @click="choose">
        {{ modelValue ? t('change_image') : t('select_image') }}
      </FbButton>
      <FbButton v-if="modelValue" variant="danger" size="sm" icon="ti-x" :aria-label="t('remove')" @click="clear" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { openMediaLibrary } from '../composables/useMedia'
import { t } from '../i18n'

const props = defineProps<{ modelValue: string; title?: string; fit?: 'cover' | 'contain' }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()

async function choose(): Promise<void> {
  const selection = await openMediaLibrary(props.title ?? t('select_image'))
  if (selection) {
    emit('update:modelValue', selection.url)
  }
}

function clear(): void {
  emit('update:modelValue', '')
}
</script>
