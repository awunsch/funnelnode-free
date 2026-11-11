export const PLACEHOLDER_RE = /(\s*)([,;:–—-]?)(\s*)\{([\w.-]+)(?:\|([^}]*))?\}(\s*)/g

export function emptyGap(lead, separator, mid, trail, after) {
  const before = lead !== '' || separator !== '' || mid !== ''
  const continues = trail !== '' && after !== '' && !/^[\s.,;:!?)\]}–—-]/.test(after)
  return before && continues ? ' ' : ''
}

export function replacePlaceholders(text, lookup, transform = (v) => v) {
  return text.replace(
    PLACEHOLDER_RE,
    (match, lead, separator, mid, key, fallback, trail, offset, full) => {
      const resolved = String(lookup(key) ?? '')
      const value = resolved !== '' ? resolved : String(fallback ?? '')

      if (value !== '') {
        return lead + separator + mid + transform(value) + trail
      }
      return emptyGap(lead, separator, mid, trail, full.slice(offset + match.length))
    }
  )
}

export function stripPlaceholders(text, shouldStrip) {
  return text.replace(
    PLACEHOLDER_RE,
    (match, lead, separator, mid, key, fallback, trail, offset, full) => {
      if (!shouldStrip(key)) {
        return match
      }
      if (fallback) {
        return lead + separator + mid + fallback + trail
      }
      return emptyGap(lead, separator, mid, trail, full.slice(offset + match.length))
    }
  )
}
