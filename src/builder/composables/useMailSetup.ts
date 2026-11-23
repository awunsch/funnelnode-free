import { computed } from 'vue'
import { useFunnelStore } from '../stores/funnel'

export function useMailSetup() {
  const store = useFunnelStore()
  const fallback = window.funnelnodeBuilder?.mailFallback

  const funnelRecipients = computed(() =>
    String((store.current?.settings as any)?.email?.admin_email ?? '').trim()
  )

  const globalRecipients = computed(() => String(fallback?.globalRecipients ?? '').trim())

  const needsMailSetup = computed(
    () => funnelRecipients.value === '' && globalRecipients.value === ''
  )

  const effectiveRecipients = computed(
    () => funnelRecipients.value || globalRecipients.value || String(fallback?.adminEmail ?? '')
  )

  const confirmationEnabled = computed(
    () => __FB_PRO__ && (store.current?.settings as any)?.email?.user_confirmation === true
  )

  return { needsMailSetup, effectiveRecipients, confirmationEnabled }
}
