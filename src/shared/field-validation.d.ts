export interface FieldLike {
  type?: string
  required?: boolean
  min_length?: unknown
  max_length?: unknown
  validation_regex?: string
}

export interface FieldError {
  key: string
  args: Array<string | number>
}

export const DIGIT_MAX: number
export const EMAIL_RE: RegExp

export function digitLimits(field: FieldLike | null | undefined): { min: number; max: number }
export function isDigitField(field: FieldLike | null | undefined): boolean
export function sanitizeDigits(raw: unknown, max: unknown): string
export function isEmptyValue(value: unknown): boolean
export function validateField(
  field: FieldLike | null | undefined,
  value: unknown,
  opts?: { typeCheck?: (type: string, value: string) => string | null }
): FieldError | null
export function errorLabel(
  err: FieldError | null,
  labels: (key: string, ...args: Array<string | number>) => string
): string
