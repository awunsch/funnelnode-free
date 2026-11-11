<template>
  <BaseNode type="link" :title="title" :summary="summary" :selected="selected" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseNode from './BaseNode.vue'
import { t } from '../../i18n'

const props = defineProps<{ id: string; data: Record<string, any>; selected?: boolean }>()

const title = computed(() => props.data?.label || 'Link')

const summary = computed(() => {
  const url = String(props.data?.config?.url ?? '')
  if (!url) {
    return t('no_link_url')
  }
  const target = props.data?.config?.target === '_blank' ? ` · ${t('window_blank')}` : ''
  return url.replace(/^https?:\/\//, '') + target
})
</script>
