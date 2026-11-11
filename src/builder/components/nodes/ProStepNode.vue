<template>
  <BaseNode :type="type" :title="title" :summary="t('pro_inactive_node')" :selected="selected" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseNode from './BaseNode.vue'
import { STEP_LABELS } from '../../stepConfig'
import { t } from '../../i18n'
import type { StepType } from '../../types'

const props = defineProps<{ id: string; type: StepType; data: Record<string, any>; selected?: boolean }>()

const title = computed(() => props.data?.label || STEP_LABELS[props.type])
</script>
