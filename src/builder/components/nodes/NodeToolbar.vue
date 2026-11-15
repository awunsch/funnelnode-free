<template>
  <div class="fb-node-toolbar" @mousedown.stop @click.stop>
    <button type="button" :title="t('node_edit')" @click="edit">
      <i class="ti ti-pencil" aria-hidden="true"></i>
    </button>
    <button type="button" :title="t('node_duplicate')" @click="duplicate">
      <i class="ti ti-copy" aria-hidden="true"></i>
    </button>
    <button type="button" class="fb-node-toolbar__danger" :title="t('node_delete')" @click="remove">
      <i class="ti ti-trash" aria-hidden="true"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useNodeActions } from '../../composables/useNodeActions'
import { t } from '../../i18n'
import { isPro } from '../../edition'

const props = defineProps<{ nodeId: string }>()

const { edit, duplicate, remove, ab } = useNodeActions(props.nodeId)
</script>
