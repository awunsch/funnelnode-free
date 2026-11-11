<template>
  <BaseNode type="processing" :title="title" :summary="summary" :selected="selected" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useVueFlow } from '@vue-flow/core'
import BaseNode from './BaseNode.vue'
import { collectTextPlaceholders, humanizePlaceholders } from '../../composables/usePlaceholders'

const props = defineProps<{ id: string; data: Record<string, any>; selected?: boolean }>()

const { getNodes, getEdges } = useVueFlow('wpfb')
const phItems = computed(() => collectTextPlaceholders(getNodes.value, getEdges.value, props.id))

const title = computed(() => props.data?.label || 'Processing')
const summary = computed(() => {
  const cfg = props.data?.config ?? {}
  return humanizePlaceholders(cfg.headline, phItems.value) || `${cfg.animation || 'progress'} · ${cfg.duration ?? 3}s`
})
</script>
