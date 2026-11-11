<template>
  <BaseNode type="form" :title="title" :summary="summary" :selected="selected" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useVueFlow } from '@vue-flow/core'
import BaseNode from './BaseNode.vue'
import { collectTextPlaceholders, humanizePlaceholders } from '../../composables/usePlaceholders'
import { t } from '../../i18n'

const props = defineProps<{ id: string; data: Record<string, any>; selected?: boolean }>()

const { getNodes, getEdges } = useVueFlow('wpfb')
const phItems = computed(() => collectTextPlaceholders(getNodes.value, getEdges.value, props.id))

const title = computed(() => props.data?.label || 'Form')
const summary = computed(() => {
  const cfg = props.data?.config ?? {}
  const fields = Array.isArray(cfg.fields) ? cfg.fields : []
  const optional = fields.filter((f: Record<string, unknown>) => f.type !== 'consent' && !f.required).length
  const stats = `${fields.length} ${fields.length === 1 ? t('field_one') : t('field_other')}${optional ? ` · ${optional} ${t('optional_label')}` : ''}`
  const headline = humanizePlaceholders(cfg.headline, phItems.value)
  return headline ? `${headline} — ${stats}` : stats
})
</script>
