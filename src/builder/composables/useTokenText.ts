type TokenInserter = (ph: string) => void

let active: TokenInserter | null = null

export function setActiveTokenEditor(inserter: TokenInserter): void {
  active = inserter
}

export function hasActiveTokenEditor(): boolean {
  return active !== null
}

export function clearActiveTokenEditor(inserter: TokenInserter): void {
  if (active === inserter) {
    active = null
  }
}

export function insertActiveToken(ph: string): boolean {
  if (active) {
    active(ph)
    return true
  }
  return false
}
