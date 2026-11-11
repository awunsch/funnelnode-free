<template>
  <div class="wpfb-step">
    <StepHeading :title="rTitle" :sub="rSub" />

    <fieldset class="wpfb-choice-group">
      <legend class="wpfb-visually-hidden">{{ cfg.question || '' }}</legend>
      <div
        class="wpfb-choice-group__list"
        :class="{ 'is-grid': isGrid, 'is-grid--text': isGrid && cfg.display !== 'image' }"
      >
        <ChoiceCard
          v-for="opt in options"
          :key="opt.id"
          :label="opt.label"
          :description="opt.description || ''"
          :icon="cfg.display === 'icon' ? opt.icon : ''"
          :image="cfg.display === 'image' ? opt.image_url : ''"
          :image-alt="opt.label"
          :selected="selected.includes(opt.id)"
          :multi="!!cfg.multiple"
          @click="toggle(opt.id)"
        />
      </div>
    </fieldset>

    <div class="wpfb-step__nav">
      <FunnelButton v-if="showNext" variant="primary" :disabled="!canContinue" @click="proceed">{{ labels('next') }}</FunnelButton>
      <span v-else></span>
      <FunnelButton v-if="store.canGoBack" variant="back" @click="store.back()">{{ labels('back') }}</FunnelButton>
      <span v-else></span>
    </div>
  </div>
</template>

<script setup>
import { computed, inject, onBeforeUnmount } from 'vue'
import StepHeading from '../StepHeading.vue'
import FunnelButton from '../FunnelButton.vue'
import ChoiceCard from '../ChoiceCard.vue'
import { resolveRich } from '../../stores/funnel'

const props = defineProps({
  node: { type: Object, required: true },
})

const store = inject('wpfbStore')
const labels = inject('wpfbLabels')

const cfg = computed(() => props.node.data?.config ?? {})
const rTitle = computed(() => resolveRich(cfg.value.question || '', store))
const rSub = computed(() => resolveRich(cfg.value.subtext || '', store))
const options = computed(() => cfg.value.options ?? [])
const selected = computed(() => store.answers[props.node.id]?.selected ?? [])

const isGrid = computed(() => cfg.value.display === 'image' || cfg.value.layout === 'grid')

const minSelect = computed(() => Math.max(1, Number(cfg.value.min_select) || 1))
const maxSelect = computed(() => Number(cfg.value.max_select) || 0)
const required = computed(() => cfg.value.required !== false)

const canContinue = computed(() => {
  if (!required.value && selected.value.length === 0) {
    return true
  }
  if (cfg.value.multiple) {
    return selected.value.length >= minSelect.value
  }
  return selected.value.length === 1
})

const showNext = computed(() => !!cfg.value.multiple || !required.value)

const AUTO_ADVANCE_MS = 300
let autoTimer = 0

function toggle(optionId) {
  let next
  if (cfg.value.multiple) {
    next = selected.value.includes(optionId)
      ? selected.value.filter((id) => id !== optionId)
      : [...selected.value, optionId]
    if (maxSelect.value > 0 && next.length > maxSelect.value) {
      return
    }
  } else {
    next = [optionId]
  }
  store.setAnswer(props.node.id, { selected: next })

  if (!cfg.value.multiple) {
    window.clearTimeout(autoTimer)
    autoTimer = window.setTimeout(() => {
      if (canContinue.value) {
        store.next(props.node.id)
      }
    }, AUTO_ADVANCE_MS)
  }
}

onBeforeUnmount(() => window.clearTimeout(autoTimer))

function proceed() {
  if (canContinue.value) {
    store.next(props.node.id)
  }
}
</script>

<style scoped>
.wpfb-choice-group {
  border: 0;
  margin: 0;
  padding: 0;
}

.wpfb-choice-group__list {
  display: grid;
  gap: 10px;
}

.wpfb-choice-group__list.is-grid {
  grid-template-columns: repeat(4, 1fr);
}

.wpfb-choice-group__list.is-grid--text {
  grid-template-columns: repeat(2, 1fr);
}

@media (max-width: 860px) {
  .wpfb-choice-group__list.is-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .wpfb-choice-group__list.is-grid--text {
    grid-template-columns: 1fr;
  }
}
</style>
