const FIRST_DELAY_MS = 3000
const REPEAT_DELAY_MS = 5000
const MAX_PLAYS = 3
const WAVE_STAGGER_MS = 90
const PLAY_MS = 700
const PLAY_CLASS = 'wpfb-nudge'

export function createAttentionNudge(container, store, config) {
  if (config.settings?.attention_nudge === false) {
    return { arm: () => {} }
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return { arm: () => {} }
  }

  const startId = store.currentId
  let plays = 0
  let timer = null
  let stopped = false

  const stop = () => {
    stopped = true
    clearTimeout(timer)
    container.removeEventListener('pointerdown', stop, true)
    container.removeEventListener('keydown', stop, true)
  }

  container.addEventListener('pointerdown', stop, true)
  container.addEventListener('keydown', stop, true)

  const play = () => {
    if (stopped || store.currentId !== startId) {
      stop()
      return
    }

    const targets =
      store.currentStep?.type === 'choice'
        ? [...container.querySelectorAll('.wpfb-choice')]
        : [container.querySelector('.wpfb-btn--primary')].filter(Boolean)

    for (const [i, el] of targets.entries()) {
      el.style.setProperty('--wpfb-nudge-delay', `${i * WAVE_STAGGER_MS}ms`)
      el.classList.add(PLAY_CLASS)
    }
    setTimeout(() => {
      for (const el of targets) {
        el.classList.remove(PLAY_CLASS)
      }
    }, PLAY_MS + targets.length * WAVE_STAGGER_MS)

    plays += 1
    if (plays < MAX_PLAYS) {
      timer = setTimeout(play, REPEAT_DELAY_MS)
    }
  }

  return {
    arm: () => {
      if (!stopped) {
        timer = setTimeout(play, FIRST_DELAY_MS)
      }
    },
  }
}
