<template>
  <Teleport to="body">
    <div class="fb-modal__backdrop" @click.self="$emit('close')">
      <div class="fb-modal fb-newfunnel" role="dialog" :aria-label="t('new_funnel')">
        <h3 class="fb-modal__title">
          <i class="ti ti-plus" aria-hidden="true"></i>{{ t('new_funnel') }}
        </h3>

        <div class="field">
          <label>{{ t('funnel_name') }}</label>
          <FbInput
            ref="nameInput"
            v-model="name"
            :placeholder="t('funnel_name_placeholder')"
            @keyup.enter="create"
          />
        </div>

        <label class="fb-newfunnel__label">{{ t('start_with') }}</label>
        <div class="fb-newfunnel__grid">
          <button
            type="button"
            class="fb-newfunnel__card"
            :class="{ 'is-selected': selected === 'blank' }"
            @click="selected = 'blank'"
          >
            <span class="fb-newfunnel__icon"><i class="ti ti-file-plus" aria-hidden="true"></i></span>
            <span class="fb-newfunnel__name">{{ t('blank_funnel') }}</span>
            <span class="fb-newfunnel__desc">{{ t('blank_funnel_desc') }}</span>
          </button>

          <button
            v-for="tpl in templates"
            :key="tpl.id"
            type="button"
            class="fb-newfunnel__card"
            :class="{ 'is-selected': selected === tpl.id }"
            @click="selected = tpl.id"
          >
            <span class="fb-newfunnel__icon"><i :class="['ti', tpl.icon]" aria-hidden="true"></i></span>
            <span class="fb-newfunnel__name">{{ tpl.title }}</span>
            <span class="fb-newfunnel__desc">{{ tpl.description }}</span>
            <span class="fb-newfunnel__meta">
              {{ tf('template_steps', tpl.step_count) }}
              <span v-if="tpl.locale" class="fb-newfunnel__lang">{{ tpl.locale.slice(0, 2).toUpperCase() }}</span>
            </span>
          </button>
        </div>
        <p v-if="loadingTemplates" class="hint">{{ t('loading') }}</p>

        <div class="fb-modal__actions fb-newfunnel__actions">
          <FbButton variant="ghost" size="sm" icon="ti-file-import" :disabled="creating" @click="pickImport">
            {{ t('import_funnel') }}
          </FbButton>
          <input ref="importInput" type="file" accept=".json,application/json" class="fb-newfunnel__file" @change="onImportFile" />
          <span class="fb-newfunnel__spacer"></span>
          <FbButton variant="ghost" size="sm" @click="$emit('close')">{{ t('cancel') }}</FbButton>
          <FbButton variant="primary" size="sm" icon="ti-plus" :disabled="creating" @click="create">
            {{ t('create_funnel') }}
          </FbButton>
        </div>
        <p v-if="error" class="fb-newfunnel__error">{{ error }}</p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useFunnelStore } from '../stores/funnel'
import { useApi } from '../composables/useApi'
import { t, tf } from '../i18n'
import type { TemplateItem } from '../types'
import FbButton from './ui/FbButton.vue'
import FbInput from './ui/FbInput.vue'

const emit = defineEmits<{ (e: 'close'): void }>()

const store = useFunnelStore()
const api = useApi()

const name = ref('')
const selected = ref('blank')
const templates = ref<TemplateItem[]>([])
const loadingTemplates = ref(true)
const creating = ref(false)
const error = ref('')
const nameInput = ref<InstanceType<typeof FbInput> | null>(null)
const importInput = ref<HTMLInputElement | null>(null)

onMounted(async () => {
  document.addEventListener('keydown', onKeydown)
  await nextTick()
  ;(nameInput.value?.$el as HTMLElement | undefined)?.querySelector?.('input')?.focus()
  try {
    templates.value = await api.getTemplates()
  } catch {
    templates.value = []
  } finally {
    loadingTemplates.value = false
  }
})

onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    emit('close')
  }
}

async function create(): Promise<void> {
  if (creating.value) {
    return
  }
  creating.value = true
  error.value = ''
  try {
    if (selected.value === 'blank') {
      await store.createFunnel(name.value.trim())
    } else {
      await store.createFromTemplate(selected.value, name.value.trim())
    }
    emit('close')
  } catch (e) {
    error.value = String(e)
  } finally {
    creating.value = false
  }
}

function pickImport(): void {
  importInput.value?.click()
}

async function onImportFile(event: Event): Promise<void> {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) {
    return
  }
  creating.value = true
  error.value = ''
  try {
    const parsed = JSON.parse(await file.text()) as Record<string, unknown>
    await store.importFunnel(parsed, name.value.trim())
    emit('close')
  } catch (e) {
    error.value = String(e)
  } finally {
    creating.value = false
    if (importInput.value) {
      importInput.value.value = ''
    }
  }
}
</script>

<style scoped>
.fb-newfunnel {
  width: min(680px, 94vw);
}

.fb-newfunnel__label {
  display: block;
  font-size: var(--fb-text-sm);
  font-weight: 500;
  color: var(--fb-ink-2);
  margin: 14px 0 8px;
}

.fb-newfunnel__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  max-height: 320px;
  overflow-y: auto;
}

.fb-newfunnel__card {
  display: grid;
  gap: 4px;
  justify-items: start;
  text-align: start;
  font-family: var(--fb-font-ui);
  background: var(--fb-surface);
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-md);
  padding: 14px;
  cursor: pointer;
  transition: border-color var(--fb-dur-fast) var(--fb-ease), background var(--fb-dur-fast) var(--fb-ease);
}

.fb-newfunnel__card:hover { border-color: var(--fb-line-strong); }

.fb-newfunnel__card.is-selected {
  border-color: var(--fb-primary);
  background: var(--fb-primary-soft);
  box-shadow: inset 0 0 0 1px var(--fb-primary);
}

.fb-newfunnel__icon {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: var(--fb-primary-soft);
  color: var(--fb-primary);
  font-size: 17px;
  margin-bottom: 10px;
}

.fb-newfunnel__card.is-selected .fb-newfunnel__icon {
  background: var(--fb-primary);
  color: #fff;
}

.fb-newfunnel__name {
  font-size: var(--fb-text-sm);
  font-weight: 600;
  color: var(--fb-ink);
}

.fb-newfunnel__desc {
  font-size: var(--fb-text-xs);
  color: var(--fb-ink-3);
  line-height: 1.45;
}

.fb-newfunnel__lang {
  margin-inline-start: 6px;
  padding: 0 6px;
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-full);
  font-size: 10px;
  font-weight: var(--fb-weight-semibold);
  letter-spacing: 0.04em;
}

.fb-newfunnel__meta {
  font-size: var(--fb-text-xs);
  font-family: var(--fb-font-mono);
  color: var(--fb-ink-3);
}

.fb-newfunnel__actions {
  align-items: center;
}

.fb-newfunnel__spacer { flex: 1; }

.fb-newfunnel__file { display: none; }

.fb-newfunnel__error {
  color: var(--fb-error);
  font-size: var(--fb-text-xs);
  margin: 8px 0 0;
  overflow-wrap: anywhere;
}
</style>
