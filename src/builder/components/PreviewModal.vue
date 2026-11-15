<template>
  <Teleport to="body">
    <div class="fb-preview" role="dialog" :aria-label="t('preview_title')">
      <div class="fb-preview__bar">
        <i class="ti ti-eye" aria-hidden="true"></i>
        <span>{{ t('preview_title') }}</span>
        <span class="fb-preview__chip">{{ t('preview_draft_hint') }}</span>
        <span class="fb-preview__spacer"></span>

        <div class="fb-preview__devices" role="group" :aria-label="t('preview_device')">
          <button
            type="button"
            class="fb-preview__btn"
            :class="{ 'is-active': device === 'desktop' }"
            :title="t('preview_desktop')"
            @click="device = 'desktop'"
          >
            <i class="ti ti-device-desktop" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            class="fb-preview__btn"
            :class="{ 'is-active': device === 'mobile' }"
            :title="t('preview_mobile')"
            @click="device = 'mobile'"
          >
            <i class="ti ti-device-mobile" aria-hidden="true"></i>
          </button>
        </div>

        <button type="button" class="fb-preview__btn" :title="t('preview_reload')" @click="reloadKey++">
          <i class="ti ti-refresh" aria-hidden="true"></i>
        </button>
        <button type="button" class="fb-preview__btn fb-preview__btn--close" @click="$emit('close')">
          <i class="ti ti-x" aria-hidden="true"></i>{{ t('close') }}
        </button>
      </div>

      <div class="fb-preview__stage" @click.self="$emit('close')">
        <iframe
          :key="reloadKey"
          class="fb-preview__frame"
          :class="{ 'is-mobile': device === 'mobile' }"
          :src="src"
          :title="t('preview_title')"
        ></iframe>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '../i18n'

const props = defineProps<{ funnelId: number }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const device = ref<'desktop' | 'mobile'>('desktop')
const reloadKey = ref(0)

const src = computed(() => `${window.funnelnodeBuilder?.previewUrl ?? ''}${props.funnelId}`)

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    emit('close')
  }
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.fb-preview {
  position: fixed;
  inset: 0;
  z-index: 100000;
  background: rgba(22, 24, 45, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  flex-direction: column;
  animation: fb-preview-in 200ms var(--fb-ease-out);
}

@keyframes fb-preview-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .fb-preview { animation: none; }
}

.fb-preview__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  color: #fff;
  font-size: var(--fb-text-sm);
  flex: none;
  background: #16182d;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.fb-preview__bar > .ti { font-size: 17px; }

.fb-preview__chip {
  font-size: var(--fb-text-xs);
  background: rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  padding: 3px 10px;
}

.fb-preview__spacer { flex: 1; }

.fb-preview__devices {
  display: flex;
  gap: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 3px;
}

.fb-preview__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.14);
  border: none;
  color: #fff;
  border-radius: 8px;
  padding: 7px 12px;
  cursor: pointer;
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-sm);
  transition: background var(--fb-dur-fast) var(--fb-ease);
}

.fb-preview__devices .fb-preview__btn {
  background: transparent;
  padding: 5px 10px;
}

.fb-preview__btn:hover { background: rgba(255, 255, 255, 0.24); }

.fb-preview__devices .fb-preview__btn.is-active {
  background: rgba(255, 255, 255, 0.28);
}

.fb-preview__btn:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 1px;
}

.fb-preview__stage {
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
  padding: 18px;
}

.fb-preview__frame {
  width: min(1060px, 100%);
  height: 100%;
  border: none;
  border-radius: 12px;
  background: #f4f6fa;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
  transition: width var(--fb-dur-med, 200ms) var(--fb-ease-out);
}

.fb-preview__frame.is-mobile {
  width: 390px;
}

@media (prefers-reduced-motion: reduce) {
  .fb-preview__frame { transition: none; }
}
</style>
