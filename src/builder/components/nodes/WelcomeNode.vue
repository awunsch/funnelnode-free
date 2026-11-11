<template>
  <BaseNode
    type="welcome"
    :title="title"
    :summary="summary"
    :selected="selected"
    :image="image"
  />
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

const title = computed(() => props.data?.label || 'Welcome')
const summary = computed(() => humanizePlaceholders(props.data?.config?.headline, phItems.value) || t('no_headline'))
const image = computed(() => props.data?.config?.image_url || '')
</script>
