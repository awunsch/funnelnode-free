<template>
  <div class="dash">
    <button type="button" class="dash__back" @click="store.closeStats()">
      <i class="ti ti-arrow-left" aria-hidden="true"></i>{{ t('stats_back') }}
    </button>

    <div class="dash__head">
      <span class="dash__title">{{ funnel?.title ?? '' }}</span>
      <FbBadge
        v-if="funnel"
        :label="funnel.status === 'published' ? t('status_live') : t('status_draft')"
        :kind="funnel.status === 'published' ? 'success' : 'neutral'"
      />
      <span class="dash__spacer"></span>
      <a class="fb-btn-link" :href="submissionsUrl">
        <i class="ti ti-inbox" aria-hidden="true"></i>{{ t('stats_view_submissions') }}
      </a>
      <a v-if="isPro" class="fb-btn-link" :href="csvUrl">
        <i class="ti ti-download" aria-hidden="true"></i>{{ t('stats_csv') }}
      </a>
      <a v-else class="fb-btn-link" :href="isProBuild ? manageUrl : upgradeUrl" target="_blank" rel="noopener">
        <i class="ti ti-download" aria-hidden="true"></i>{{ t('stats_csv') }} <FbProBadge />
      </a>
      <FbButton variant="primary" size="sm" icon="ti-pencil" @click="openBuilder">
        {{ t('stats_open_builder') }}
      </FbButton>
    </div>

    <div class="dash__range">
      <FbSelect
        v-model="rangePreset"
        :options="presetOptions"
        :aria-label="t('range_label')"
        class="dash__range-select"
      />
      <template v-if="rangePreset === 'custom'">
        <input v-model="customFrom" type="date" class="dash__range-date" :aria-label="t('range_from')" />
        <span class="dash__range-sep">–</span>
        <input v-model="customTo" type="date" class="dash__range-date" :aria-label="t('range_to')" />
      </template>
    </div>

    <p v-if="loading" class="hint">{{ t('loading') }}</p>
    <p v-else-if="error" class="dash__error">{{ error }}</p>

    <template v-else-if="stats">
      <div class="dash__kpis">
        <KpiCard
          :label="t('stats_views')"
          :value="formatNumber(stats.kpis.views.value)"
          :delta="deltaPct(stats.kpis.views)"
          :delta-direction="deltaDir(stats.kpis.views)"
          :trend="sparkline(stats.series.views)"
          :hint="rangeLabel"
        />
        <KpiCard
          :label="t('stats_leads')"
          :value="formatNumber(stats.kpis.leads.value)"
          :delta="deltaPct(stats.kpis.leads)"
          :delta-direction="deltaDir(stats.kpis.leads)"
          :trend="sparkline(stats.series.leads)"
          :hint="rangeLabel"
        />
        <KpiCard
          :label="t('stats_rate')"
          :value="rateValue"
          :delta="rateDelta"
          :delta-direction="rateDir"
          :hint="t('stats_rate_hint')"
        />
        <KpiCard
          :label="t('stats_duration')"
          :value="durationValue"
          :delta="durationDelta"
          :delta-direction="durationDir"
          :hint="t('stats_duration_hint')"
        />
      </div>

      <p v-if="isEmpty" class="fb-funnel-cards__empty">{{ t('stats_empty') }}</p>

      <ProTeaser v-else-if="!isPro" class="dash__pro" :feature="t('stats_dropoff_title')" />

      <template v-else>
        <h3 v-if="stats.distributions.length" class="dash__section">{{ t('stats_answers_title') }}</h3>
        <div v-if="stats.distributions.length" class="dash__grid2">
          <div v-for="dist in stats.distributions" :key="dist.step_id" class="dash__card">
            <span class="dash__card-title">„{{ dist.label }}“</span>
            <div v-for="bar in dist.options" :key="bar.label" class="dash__bar-row">
              <span class="dash__bar-label">{{ bar.label }}</span>
              <div class="dash__bar-track">
                <div class="dash__bar-fill" :style="{ width: bar.pct + '%' }"></div>
              </div>
              <span class="dash__bar-stat">{{ formatNumber(bar.n) }} · {{ bar.pct }} %</span>
            </div>
          </div>
        </div>

        <h3 v-if="stats.abtests.length" class="dash__section">{{ t('stats_abtest_title') }}</h3>
        <div v-if="stats.abtests.length" class="dash__grid2">
          <div v-for="ab in stats.abtests" :key="ab.node_id" class="dash__card">
            <span class="dash__card-title">
              <i class="ti ti-arrows-split-2" aria-hidden="true"></i> „{{ ab.label }}“
            </span>
            <div v-for="v in ab.variants" :key="v.id" class="dash__ab-row">
              <span class="dash__bar-label" :title="v.label">{{ v.label }}</span>
              <div class="dash__bar-track">
                <div
                  class="dash__bar-fill dash__bar-fill--ab"
                  :class="{ 'is-winner': isAbWinner(ab, v) }"
                  :style="{ width: abBarWidth(ab, v) + '%' }"
                ></div>
              </div>
              <span class="dash__bar-stat">
                {{ v.rate.toLocaleString(locale) }} %
                <span class="dash__ab-sub">{{ tf('stats_ab_counts', v.leads, v.completed) }}</span>
              </span>
              <button
                v-if="!adopted[ab.node_id]"
                type="button"
                class="dash__ab-adopt"
                :title="t('ab_adopt_button')"
                :aria-label="t('ab_adopt_button')"
                @click="adoptWinner(ab, v)"
              >
                <i class="ti ti-trophy" aria-hidden="true"></i>
              </button>
            </div>
            <span v-if="adopted[ab.node_id]" class="dash__card-note dash__card-note--adopted">
              <i class="ti ti-circle-check" aria-hidden="true"></i>
              {{ tf('ab_adopted_note', adopted[ab.node_id]) }}
            </span>
            <span class="dash__card-note">{{ t('stats_ab_hint') }}</span>
          </div>
        </div>

        <h3 class="dash__section">{{ t('stats_dropoff_title') }}</h3>
        <div class="dash__card">
          <DropoffFunnel v-if="DropoffFunnel" :steps="stats.dropoff" />
          <span v-if="worstStep" class="dash__card-note">
            {{ tf('stats_dropoff_hint', worstStep.label, worstStep.dropoff) }}
          </span>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useFunnelStore } from '../stores/funnel'
import { useApi } from '../composables/useApi'
import { t, tf, locale } from '../i18n'
import type { AbTestStats, AbTestVariantStats, FunnelStats, StatsKpi } from '../types'
import KpiCard from './dashboard/KpiCard.vue'
import { defineAsyncComponent } from 'vue'
import { isPro, isProBuild, upgradeUrl, manageUrl } from '../edition'
import ProTeaser from './ProTeaser.vue'
import FbProBadge from './ui/FbProBadge.vue'

const DropoffFunnel = __FB_PRO__ ? defineAsyncComponent(() => import('../../pro/builder/components/dashboard/DropoffFunnel.vue')) : null

const props = defineProps<{ funnelId: number }>()

const store = useFunnelStore()
const api = useApi()

const stats = ref<FunnelStats | null>(null)
const loading = ref(true)
const error = ref('')

const funnel = computed(() => store.funnels.find((f) => f.id === props.funnelId) ?? null)

const csvUrl = api.exportCsvUrl(props.funnelId)
const submissionsUrl = `${window.wpfbBuilder?.nav?.submissions ?? '#'}&funnel=${props.funnelId}`

const rangePreset = ref('30d')
const customFrom = ref('')
const customTo = ref('')

const presetOptions = computed(() => [
  { label: t('range_7d'), value: '7d' },
  { label: t('range_30d'), value: '30d' },
  { label: t('range_month'), value: 'month' },
  { label: t('range_last_month'), value: 'lastmonth' },
  { label: t('range_year'), value: 'year' },
  { label: t('range_custom'), value: 'custom' },
])

function isoDay(y: number, m: number, d: number): string {
  return new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10)
}

const range = computed<{ from: string; to: string } | null>(() => {
  const now = new Date()
  const y = now.getUTCFullYear()
  const m = now.getUTCMonth()
  const d = now.getUTCDate()
  const today = isoDay(y, m, d)

  switch (rangePreset.value) {
    case '7d':
      return { from: isoDay(y, m, d - 6), to: today }
    case '30d':
      return { from: isoDay(y, m, d - 29), to: today }
    case 'month':
      return { from: isoDay(y, m, 1), to: today }
    case 'lastmonth':
      return { from: isoDay(y, m - 1, 1), to: isoDay(y, m, 0) }
    case 'year':
      return { from: isoDay(y, 0, 1), to: today }
    case 'custom':
      return customFrom.value && customTo.value
        ? { from: customFrom.value, to: customTo.value }
        : null
    default:
      return null
  }
})

const rangeLabel = computed(() => {
  if (rangePreset.value === 'custom' && stats.value) {
    return `${formatDay(stats.value.from)} – ${formatDay(stats.value.to)}`
  }
  return presetOptions.value.find((o) => o.value === rangePreset.value)?.label ?? ''
})

function formatDay(day: string): string {
  const d = new Date(day + 'T00:00:00Z')
  if (Number.isNaN(d.getTime())) return day
  return d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function sparkline(series: number[]): number[] {
  if (series.length <= 60) return series
  const out: number[] = []
  for (let i = 0; i < series.length; i += 7) {
    out.push(series.slice(i, i + 7).reduce((sum, n) => sum + n, 0))
  }
  return out
}

async function load(): Promise<void> {
  const r = range.value
  if (!r) return
  loading.value = true
  error.value = ''
  try {
    stats.value = await api.getStats(props.funnelId, r.from, r.to)
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}

watch(range, () => void load())

onMounted(() => void load())

function openBuilder(): void {
  store.closeStats()
  void store.openFunnel(props.funnelId)
}

function formatNumber(n: number): string {
  return n.toLocaleString(locale)
}

function deltaPct(kpi: StatsKpi): string {
  if (kpi.prev <= 0) return ''
  const pct = Math.round(((kpi.value - kpi.prev) / kpi.prev) * 100)
  if (pct === 0) return ''
  return `${pct > 0 ? '+' : '−'}${Math.abs(pct)} %`
}

function deltaDir(kpi: StatsKpi): 'up' | 'down' | '' {
  if (kpi.prev <= 0 || kpi.value === kpi.prev) return ''
  return kpi.value > kpi.prev ? 'up' : 'down'
}

const rateUnreliable = computed(
  () => !stats.value || stats.value.kpis.views.value === 0 || stats.value.kpis.rate.value > 100
)

const rateValue = computed(() => {
  if (!stats.value || rateUnreliable.value) return '—'
  return `${stats.value.kpis.rate.value.toLocaleString(locale)} %`
})

const rateDelta = computed(() => {
  if (!stats.value || rateUnreliable.value || stats.value.kpis.rate.prev <= 0) return ''
  const diff = Math.round((stats.value.kpis.rate.value - stats.value.kpis.rate.prev) * 10) / 10
  if (diff === 0) return ''
  return `${diff > 0 ? '+' : '−'}${Math.abs(diff).toLocaleString(locale)} pp`
})

const rateDir = computed<'up' | 'down' | ''>(() => {
  if (!stats.value || rateUnreliable.value || stats.value.kpis.rate.prev <= 0) return ''
  const diff = stats.value.kpis.rate.value - stats.value.kpis.rate.prev
  return diff === 0 ? '' : diff > 0 ? 'up' : 'down'
})

function formatDuration(seconds: number): string {
  if (seconds <= 0) return '—'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')} min`
}

const durationValue = computed(() => formatDuration(stats.value?.kpis.duration.value ?? 0))

const durationDelta = computed(() => {
  const kpi = stats.value?.kpis.duration
  if (!kpi || kpi.prev <= 0 || kpi.value <= 0 || kpi.value === kpi.prev) return ''
  const diff = kpi.value - kpi.prev
  return `${diff > 0 ? '+' : '−'}${Math.abs(diff)} s`
})

const durationDir = computed<'up' | 'down' | ''>(() => {
  const kpi = stats.value?.kpis.duration
  if (!kpi || kpi.prev <= 0 || kpi.value <= 0 || kpi.value === kpi.prev) return ''
  return kpi.value < kpi.prev ? 'up' : 'down'
})

const isEmpty = computed(
  () => !!stats.value && stats.value.kpis.leads.value === 0 && stats.value.kpis.views.value === 0
)

const worstStep = computed(() => {
  if (!stats.value) return null
  const candidates = stats.value.dropoff.filter((s) => s.dropoff > 0 && !s.id.startsWith('__'))
  if (!candidates.length) return null
  return candidates.reduce((a, b) => (b.dropoff > a.dropoff ? b : a))
})

function abBarWidth(ab: AbTestStats, v: AbTestVariantStats): number {
  const maxRate = Math.max(...ab.variants.map((x) => x.rate), 1)
  return (v.rate / maxRate) * 100
}

function isAbWinner(ab: AbTestStats, v: AbTestVariantStats): boolean {
  const best = Math.max(...ab.variants.map((x) => x.rate))
  return v.completed > 0 && v.rate === best
}

const adopted = ref<Record<string, string>>({})

async function adoptWinner(ab: AbTestStats, v: AbTestVariantStats): Promise<void> {
  if (!__FB_PRO__) {
    return
  }
  let message = tf('ab_adopt_confirm', v.label)
  if (ab.variants.some((x) => x.leads < 30)) {
    message += '\n\n' + t('ab_adopt_low_sample')
  }
  if (!window.confirm(message)) {
    return
  }
  try {
    await api.adoptWinner(props.funnelId, ab.node_id, v.id)
    adopted.value[ab.node_id] = v.label
    await store.fetchFunnels()
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<style scoped>
.dash__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--fb-ink-3);
  font-size: var(--fb-text-sm);
  font-family: var(--fb-font-ui);
  cursor: pointer;
  padding: 0;
  margin-bottom: 14px;
}

.dash__back:hover { color: var(--fb-primary); }

.dash__head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 22px;
  min-width: 0;
}

.dash__title {
  font-size: var(--fb-text-xl);
  font-weight: var(--fb-weight-bold);
  white-space: nowrap;
}

.dash__spacer { flex: 1; }

.dash__error {
  color: var(--fb-error);
  font-size: var(--fb-text-sm);
}

.dash__kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 16px;
}

@media (max-width: 1100px) {
  .dash__kpis { grid-template-columns: repeat(2, 1fr); }
}

.dash__range {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 14px;
}

.dash__range-select {
  width: 190px;
}

.dash__range-date {
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--fb-line-strong);
  border-radius: var(--fb-radius-md);
  background: var(--fb-surface);
  color: var(--fb-ink);
  font-family: var(--fb-font-ui);
  font-size: var(--fb-text-sm);
}

.dash__range-date:focus {
  border-color: var(--fb-primary);
  box-shadow: 0 0 0 3px var(--fb-primary-soft);
  outline: none;
}

.dash__range-sep {
  color: var(--fb-ink-3);
}

.dash__section {
  font-size: var(--fb-text-md);
  font-weight: 600;
  margin: 22px 0 10px;
}

.dash__grid2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  align-items: start;
}

@media (max-width: 1100px) {
  .dash__grid2 { grid-template-columns: 1fr; }
}

.dash__card {
  background: var(--fb-surface);
  border: 1px solid var(--fb-line);
  border-radius: var(--fb-radius-lg);
  box-shadow: var(--fb-shadow-sm);
  padding: 20px;
  display: grid;
  gap: 14px;
  align-content: start;
}

.dash__card-title {
  font-size: var(--fb-text-sm);
  font-weight: 600;
}

.dash__card-note {
  font-size: var(--fb-text-xs);
  color: var(--fb-ink-3);
  line-height: 1.5;
  border-top: 1px solid var(--fb-line);
  padding-top: 10px;
}

.dash__bar-row {
  display: grid;
  grid-template-columns: 110px 1fr 80px;
  gap: 10px;
  align-items: center;
}

.dash__bar-label {
  font-size: var(--fb-text-sm);
  color: var(--fb-ink-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dash__bar-track {
  height: 18px;
  background: var(--fb-bg);
  border-radius: 5px;
  overflow: hidden;
}

.dash__bar-fill {
  height: 100%;
  background: var(--fb-node-choice, var(--fb-primary));
  border-radius: 5px;
  opacity: 0.85;
}

.dash__bar-stat {
  font-size: var(--fb-text-sm);
  font-family: var(--fb-font-mono);
  color: var(--fb-ink-3);
  text-align: end;
}

.dash__ab-row {
  display: grid;
  grid-template-columns: 110px 1fr 120px auto;
  gap: 10px;
  align-items: center;
}

.dash__ab-adopt {
  display: inline-grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 1px solid var(--fb-border);
  border-radius: 8px;
  background: var(--fb-surface, #fff);
  color: var(--fb-text-muted);
  cursor: pointer;
  transition: color var(--fb-dur-fast, 120ms), border-color var(--fb-dur-fast, 120ms);
}

.dash__ab-adopt:hover {
  color: var(--fb-primary);
  border-color: var(--fb-primary);
}

.dash__card-note--adopted {
  color: var(--fb-success, #16a34a);
}

.dash__bar-fill--ab {
  background: var(--fb-node-abtest, #db2777);
  opacity: 0.55;
}

.dash__bar-fill--ab.is-winner { opacity: 0.95; }

.dash__ab-sub {
  display: block;
  font-size: var(--fb-text-xs);
  color: var(--fb-ink-3);
}
.dash__pro { margin-top: 24px; }
</style>
