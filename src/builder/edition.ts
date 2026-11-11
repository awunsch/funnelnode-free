const state = window.wpfbBuilder?.edition

export const isProBuild: boolean = __FB_PRO__

export const isPro: boolean = __FB_PRO__ && state?.pro === true

export const inGrace: boolean = state?.grace === true
export const graceDaysLeft: number = state?.graceDaysLeft ?? 0
export const manageUrl: string = state?.manageUrl || '#'
export const upgradeUrl: string = state?.upgradeUrl || manageUrl
