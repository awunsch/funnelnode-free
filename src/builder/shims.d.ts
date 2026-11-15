declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

interface FunnelNodeBuilderConfig {
  nonce: string
  apiBase: string
  restRoot: string
  funnelId: number
  adminUrl: string
  locale: string
  version?: string
  i18n: Record<string, string>
  mailFallback?: {
    globalRecipients: string
    adminEmail: string
  }
  brandLogo?: string
  previewUrl?: string
  tracking?: {
    events_enabled: boolean
    bridge_meta: boolean
  }
  nav?: {
    funnels: string
    submissions: string
    settings: string
    docs?: string
  }
  branding?: {
    primary_color: string
    button_text_color: string
    button_radius: string
  }
  spam?: {
    turnstile_ready: boolean
  }
  privacy?: {
    consent_text: string
  }
  uploads?: {
    groups: Record<string, string[]>
    maxMb: number
  }
  edition?: {
    pro: boolean
    proBuild: boolean
    licenseActive?: boolean
    grace?: boolean
    graceDaysLeft?: number
    manageUrl: string
    upgradeUrl: string
  }
  onboarding?: {
    wizardDone: boolean
    tourListDone: boolean
    tourBuilderDone: boolean
    canManage: boolean
    forceWizard: boolean
  }
}

interface Window {
  funnelnodeBuilder: FunnelNodeBuilderConfig
}

declare const __FB_PRO__: boolean
