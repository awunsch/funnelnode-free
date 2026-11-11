<template>
  <ul class="wpfb-iconlist" :class="{ 'is-cols-2': Number(block.columns) === 2 }">
    <li v-for="(item, index) in items" :key="item.id || index" class="wpfb-iconlist__item">
      <i :class="['ti', item.icon || 'ti-check', 'wpfb-iconlist__icon']" aria-hidden="true"></i>
      <span class="wpfb-iconlist__text" v-html="textOf(item)"></span>
    </li>
  </ul>
</template>

<script setup>
import { computed, inject } from 'vue'
import { resolveRich } from '../../stores/funnel'

const props = defineProps({ block: { type: Object, required: true } })

const store = inject('wpfbStore')

const items = computed(() =>
  (Array.isArray(props.block.items) ? props.block.items : []).filter((item) => item && item.text)
)

function textOf(item) {
  return resolveRich(item.text || '', store)
}
</script>

<style scoped>
.wpfb-iconlist {
  display: grid;
  gap: var(--wpfb-space-sm);
  margin: 0;
  padding: 0;
  list-style: none;
  width: 100%;
}

@media (min-width: 640px) {
  .wpfb-iconlist.is-cols-2 { grid-template-columns: 1fr 1fr; }
}

.wpfb-iconlist__item {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: start;
  gap: 10px;
  text-align: start;
}

.wpfb-iconlist__icon {
  width: 20px;
  height: 20px;
  margin-top: 2px;
  color: var(--wpfb-color-success);
}

.wpfb-iconlist__text {
  font-size: var(--wpfb-text-base);
  line-height: var(--wpfb-line-height);
  color: var(--wpfb-color-text);
}
</style>
