<template>
  <BaseNode type="result" :title="title" :summary="summary" :selected="selected" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useVueFlow } from '@vue-flow/core'
import BaseNode from './BaseNode.vue'
import { collectTextPlaceholders, humanizePlaceholders } from '../../composables/usePlaceholders'
import { resultNodeSummary } from '../../../shared/result-blocks.js'
import { t } from '../../i18n'

const props = defineProps<{ id: string; data: Record<string, any>; selected?: boolean }>()

const { getNodes, getEdges } = useVueFlow('wpfb')
const phItems = computed(() => collectTextPlaceholders(getNodes.value, getEdges.value, props.id))

const title = computed(() => props.data?.label || 'Result')
const summary = computed(
  () => humanizePlaceholders(resultNodeSummary(props.data?.config), phItems.value) || t('no_headline')
)
</script>
