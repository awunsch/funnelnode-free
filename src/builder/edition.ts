const state = __FB_PRO__ ? window.funnelnodeBuilder?.edition : undefined

export const isProBuild: boolean = __FB_PRO__

export const isPro: boolean = __FB_PRO__ && state?.pro === true

export const manageUrl: string = (__FB_PRO__ && state?.manageUrl) || '#'
