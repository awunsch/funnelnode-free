<template>
  <Transition :name="`wpfb-slide-${store.direction}`" mode="out-in" @after-enter="onAfterEnter">
    <component :is="componentFor(step)" v-if="step" :key="step.id" :node="step" />
  </Transition>
</template>

<script setup>
import { computed, inject, watch } from 'vue'
import WelcomeStep from './steps/WelcomeStep.vue'
import ChoiceStep from './steps/ChoiceStep.vue'
import InputStep from './steps/InputStep.vue'
import FormStep from './steps/FormStep.vue'
import ProcessingStep from './steps/ProcessingStep.vue'
import ResultStep from './steps/ResultStep.vue'
import LinkStep from './steps/LinkStep.vue'

const store = inject('wpfbStore')
const a11y = inject('wpfbA11y')
const labels = inject('wpfbLabels')

const MAP = {
  welcome: WelcomeStep,
  choice: ChoiceStep,
  input: InputStep,
  form: FormStep,
  processing: ProcessingStep,
  result: ResultStep,
  link: LinkStep,
}

const step = computed(() => store.currentStep)

function componentFor(node) {
  return MAP[node?.type] ?? WelcomeStep
}

watch(
  () => store.currentId,
  () => {
    if (store.progressVisible) {
      a11y.announce(labels('step_of', store.stepIndex, store.stepTotal))
    }
  }
)

function onAfterEnter(el) {
  a11y.focusHeading(el)
}
</script>
