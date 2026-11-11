export function getSessionId(funnelId) {
  const storageKey = `wpfb_session_${funnelId}`
  try {
    let id = window.sessionStorage.getItem(storageKey)
    if (!id) {
      id = `wpfb_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`
      window.sessionStorage.setItem(storageKey, id)
    }
    return id
  } catch (e) {
    return `wpfb_${Math.random().toString(36).slice(2, 12)}`
  }
}
