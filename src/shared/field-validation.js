export const DIGIT_MAX = 20

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function clampDigits(value) {
  const n = Math.trunc(Number(value))
  return Number.isFinite(n) ? Math.max(0, Math.min(DIGIT_MAX, n)) : 0
}

export function digitLimits(field) {
  if (!field || field.type !== 'number') {
    return { min: 0, max: 0 }
  }
  const min = clampDigits(field.min_length)
  let max = clampDigits(field.max_length)
  if (max > 0 && min > max) {
    max = min
  }
  return { min, max }
}

export function isDigitField(field) {
  const { min, max } = digitLimits(field)
  return min > 0 || max > 0
}

export function sanitizeDigits(raw, max) {
  const clean = String(raw ?? '').replace(/\D/g, '')
  const cap = clampDigits(max)
  return cap > 0 ? clean.slice(0, cap) : clean
}

export function isEmptyValue(value) {
  return (
    value == null ||
    value === false ||
    value === '' ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0)
  )
}

export function validateField(field, value, opts = {}) {
  const f = field ?? {}
  const type = f.type || 'text'

  if (type === 'consent') {
    return value ? null : { key: 'consent_error', args: [] }
  }
  if (isEmptyValue(value)) {
    return f.required ? { key: 'required_error', args: [] } : null
  }

  const str = typeof value === 'string' ? value.trim() : String(value)

  if (type === 'email' && !EMAIL_RE.test(str)) {
    return { key: 'invalid_email', args: [] }
  }
  const typeError = typeof opts.typeCheck === 'function' ? opts.typeCheck(type, str) : null
  if (typeError) {
    return { key: typeError, args: [] }
  }

  const { min, max } = digitLimits(f)
  if (min > 0 || max > 0) {
    if (/\D/.test(str)) {
      return { key: 'invalid_format', args: [] }
    }
    const len = str.length
    if (min > 0 && max === min && len !== min) {
      return { key: 'exact_digits', args: [min] }
    }
    if (len < min) {
      return { key: 'min_digits', args: [min] }
    }
    if (max > 0 && len > max) {
      return { key: 'max_digits', args: [max] }
    }
  }

  const pattern = typeof f.validation_regex === 'string' ? f.validation_regex : ''
  if (pattern) {
    try {
      if (!new RegExp(pattern).test(str)) {
        return { key: 'invalid_format', args: [] }
      }
    } catch (e) {
    }
  }
  return null
}

export function errorLabel(err, labels) {
  return err ? labels(err.key, ...err.args) : ''
}
