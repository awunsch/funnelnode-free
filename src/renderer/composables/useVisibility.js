const VISIBLE_RATIO = 0.5
const DWELL_MS = 1000

const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20)

export function onceVisible(element, callback) {
  if (typeof IntersectionObserver === 'undefined' || !element) {
    callback()
    return () => {}
  }

  let timer = 0
  let enough = false
  let done = false

  const finish = () => {
    if (done) {
      return
    }
    done = true
    cleanup()
    callback()
  }

  const start = () => {
    if (timer || done || !enough || document.hidden) {
      return
    }
    timer = window.setTimeout(finish, DWELL_MS)
  }

  const stop = () => {
    window.clearTimeout(timer)
    timer = 0
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const onScreen = entry.intersectionRect.height
      const reachable = Math.min(
        entry.boundingClientRect.height,
        entry.rootBounds?.height || window.innerHeight || 0
      )
      enough = reachable > 0 && onScreen >= reachable * VISIBLE_RATIO
    }
    enough ? start() : stop()
  }, { threshold: THRESHOLDS })

  const onVisibilityChange = () => (document.hidden ? stop() : start())

  function cleanup() {
    stop()
    observer.disconnect()
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }

  observer.observe(element)
  document.addEventListener('visibilitychange', onVisibilityChange)

  return cleanup
}
