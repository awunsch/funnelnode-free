export function contrastRatio(a: string, b: string): number | null {
  const la = luminance(a)
  const lb = luminance(b)
  if (la === null || lb === null) {
    return null
  }
  const [light, dark] = la >= lb ? [la, lb] : [lb, la]
  return (light + 0.05) / (dark + 0.05)
}

export function isDark(hex: string): boolean {
  const lum = luminance(hex)
  return lum !== null && lum < 0.4
}

export function mixHex(a: string, b: string, weightA: number): string {
  const ra = parseHex(a)
  const rb = parseHex(b)
  if (!ra || !rb) {
    return a
  }
  const w = Math.min(1, Math.max(0, weightA))
  const channel = (i: number) => Math.round(ra[i] * w + rb[i] * (1 - w))
  return (
    '#' +
    [channel(0), channel(1), channel(2)].map((v) => v.toString(16).padStart(2, '0')).join('')
  )
}

function luminance(hex: string): number | null {
  const rgb = parseHex(hex)
  if (!rgb) {
    return null
  }
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function parseHex(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) {
    return null
  }
  let h = m[1]
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('')
  }
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}
