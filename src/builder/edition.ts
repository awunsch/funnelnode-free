const state = window.funnelnodeBuilder?.edition

export const isProBuild: boolean = __FB_PRO__

export const isPro: boolean = __FB_PRO__ && state?.pro === true

export const manageUrl: string = state?.manageUrl || '#'
export const upgradeUrl: string = state?.upgradeUrl || manageUrl
