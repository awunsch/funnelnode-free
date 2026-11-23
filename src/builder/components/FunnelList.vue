<template>
  <div class="wpfb-list">
    <div class="list-head">
      <h2>{{ t('your_funnels') }}</h2>
      <FbButton
        variant="primary"
        icon="ti-plus"
        :loading="store.loading"
        data-tour="new-funnel"
        @click="modalOpen = true"
      >
        {{ t('new_funnel') }}
      </FbButton>
    </div>

    <NewFunnelModal v-if="modalOpen" @close="modalOpen = false" />

    <p v-if="store.loading" class="hint">{{ t('loading') }}</p>

    <div v-else class="fb-funnel-cards" data-tour="funnel-list">
      <article
        v-for="f in store.funnels"
        :key="f.id"
        class="fb-funnel-card"
        @click="store.openFunnel(f.id)"
      >
        <div class="fb-funnel-card__icon"><i class="ti ti-filter" aria-hidden="true"></i></div>

        <div class="fb-funnel-card__body">
          <div class="fb-funnel-card__title">
            <span class="fb-funnel-card__name">{{ f.title }}</span>
            <FbBadge
              :label="f.status === 'published' ? t('status_live') : t('status_draft')"
              :kind="f.status === 'published' ? 'success' : 'neutral'"
            />
            <FbBadge
              v-if="f.status === 'published' && f.draft_differs"
              :label="t('unpublished_changes')"
              kind="warning"
            />
            <FbBadge
              v-if="f.lead_count > 0"
              :label="f.lead_count === 1 ? tf('badge_lead_one', 1) : tf('badge_leads', f.lead_count)"
              kind="success"
            />
          </div>
          <div class="fb-funnel-card__meta">
            {{ metaLine(f) }}
          </div>
          <div class="fb-funnel-card__checks">
            <span
              v-for="c in checklist(f)"
              :key="c.key"
              class="fb-chk"
              :class="c.cls"
              :title="c.hint"
            >
              <i class="ti" :class="c.icon" aria-hidden="true"></i>{{ c.label }}
            </span>
          </div>
        </div>

        <div class="fb-funnel-card__actions" @click.stop>
          <FbButton
            variant="secondary"
            size="sm"
            icon="ti-chart-bar"
            @click="store.openStats(f.id)"
          >
            {{ t('stats_button') }}
          </FbButton>
          <FbButton variant="primary" size="sm" icon="ti-pencil" @click="store.openFunnel(f.id)">
            {{ t('node_edit') }}
          </FbButton>
          <FbButton
            variant="secondary"
            size="sm"
            icon="ti-copy"
            :aria-label="t('duplicate_funnel')"
            :title="t('duplicate_funnel')"
            @click="store.duplicateFunnel(f.id)"
          />
          <FbButton
            variant="secondary"
            size="sm"
            icon="ti-file-export"
            :aria-label="t('export_funnel')"
            :title="t('export_funnel')"
            @click="exportFunnel(f.id)"
          />
          <FbButton
            variant="secondary"
            size="sm"
            :icon="copiedId === f.id ? 'ti-check' : 'ti-code'"
            :aria-label="t('copy_shortcode')"
            :title="copiedId === f.id ? t('shortcode_copied') : t('copy_shortcode')"
            @click="copyShortcode(f.id)"
          />
          <FbButton
            v-if="f.status === 'published'"
            variant="secondary"
            size="sm"
            icon="ti-world-off"
            :aria-label="t('unpublish_funnel')"
            :title="t('unpublish_funnel')"
            @click="store.unpublishFunnel(f.id)"
          />
          <FbButton
            variant="danger"
            size="sm"
            icon="ti-trash"
            :aria-label="t('delete_funnel')"
            @click="store.deleteFunnel(f.id)"
          />
        </div>
      </article>

      <p v-if="!store.funnels.length" class="fb-funnel-cards__empty">{{ t('no_funnels_yet') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useFunnelStore } from '../stores/funnel'
import { useApi } from '../composables/useApi'
import { copyText } from '../composables/useClipboard'
import { t, tf } from '../i18n'
import type { FunnelListItem } from '../types'
import NewFunnelModal from './NewFunnelModal.vue'

const store = useFunnelStore()
const api = useApi()

const modalOpen = ref(false)

watch(
  () => store.newFunnelRequested,
  () => {
    modalOpen.value = true
  }
)

function exportFunnel(id: number): void {
  window.location.href = api.exportFunnelUrl(id)
}

const copiedId = ref<number | null>(null)

async function copyShortcode(id: number): Promise<void> {
  await copyText(`[funnelnode id=${id}]`)
  copiedId.value = id
  window.setTimeout(() => {
    if (copiedId.value === id) {
      copiedId.value = null
    }
  }, 1500)
}

const locale = window.funnelnodeBuilder?.locale || 'de-DE'

function metaLine(f: FunnelListItem): string {
  const parts = [
    f.step_count === 1 ? tf('meta_step_one', 1) : tf('meta_steps', f.step_count),
    f.submission_count === 1 ? tf('meta_lead_one', 1) : tf('meta_leads', f.submission_count),
  ]

  const date = formatDate(f.modified)
  if (date) parts.push(tf('meta_modified', date))

  return parts.join(' · ')
}

function formatDate(gmt: string): string {
  if (!gmt || gmt.startsWith('0000')) return ''
  const d = new Date(gmt.replace(' ', 'T') + 'Z')
  if (Number.isNaN(d.getTime()) || d.getFullYear() < 1971) return ''
  return d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
}

interface CheckChip {
  key: string
  label: string
  icon: string
  cls: string
  hint: string
}

function checklist(f: FunnelListItem): CheckChip[] {
  const chip = (key: string, label: string, done: boolean, warnWhenOff: boolean): CheckChip => ({
    key,
    label,
    icon: done ? 'ti-circle-check' : warnWhenOff ? 'ti-alert-circle' : 'ti-circle-dashed',
    cls: done ? 'is-done' : warnWhenOff ? 'is-warn' : 'is-off',
    hint: done ? t('checklist_done') : t('checklist_off'),
  })

  return [
    chip('recipients', t('checklist_recipients'), f.checklist.recipients, true),
    ...(__FB_PRO__
      ? [
          chip('confirmation', t('checklist_confirmation'), !!f.checklist.confirmation, false),
          chip('webhook', t('checklist_webhook'), !!f.checklist.webhook, false),
        ]
      : []),
  ]
}
</script>
