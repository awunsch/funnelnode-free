const config = window.funnelnodeBuilder ?? ({} as FunnelNodeBuilderConfig)
const dict: Record<string, string> = config.i18n ?? {}

export function t(key: string): string {
  return dict[key] ?? key
}

export function tf(key: string, ...args: Array<string | number>): string {
  let out = t(key)
  args.forEach((arg, index) => {
    out = out.split(`%${index + 1}$s`).join(String(arg))
  })
  for (const arg of args) {
    out = out.replace('%s', String(arg))
  }
  return out
}

export const locale: string = config.locale || 'en-US'
