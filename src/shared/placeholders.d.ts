export const PLACEHOLDER_RE: RegExp

export function replacePlaceholders(
  text: string,
  lookup: (key: string) => unknown,
  transform?: (value: string) => string
): string

export function emptyGap(lead: string, separator: string, mid: string, trail: string, after: string): string

export function stripPlaceholders(text: string, shouldStrip: (key: string) => boolean): string
