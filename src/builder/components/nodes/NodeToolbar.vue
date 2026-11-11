<template>
  <div class="fb-node-toolbar" @mousedown.stop @click.stop>
    <button type="button" :title="t('node_edit')" @click="edit">
      <i class="ti ti-pencil" aria-hidden="true"></i>
    </button>
    <button type="button" :title="t('node_duplicate')" @click="duplicate">
      <i class="ti ti-copy" aria-hidden="true"></i>
    </button>
    <button v-if="canAbTest" type="button" :title="t('node_abtest')" @click="startAbTest">
      <i class="ti ti-arrows-split-2" aria-hidden="true"></i>
    </button>
    <button v-if="isAbTest" type="button" :title="t('node_dissolve_ab')" @click="dissolveAbTest">
      <i class="ti ti-trophy" aria-hidden="true"></i>
    </button>
    <button type="button" class="fb-node-toolbar__danger" :title="t('node_delete')" @click="remove">
      <i class="ti ti-trash" aria-hidden="true"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useNodeActions } from '../../composables/useNodeActions'
import { t } from '../../i18n'

const props = defineProps<{ nodeId: string }>()

const { edit, duplicate, remove, startAbTest, canAbTest, isAbTest, dissolveAbTest } =
  useNodeActions(props.nodeId)
</script>
