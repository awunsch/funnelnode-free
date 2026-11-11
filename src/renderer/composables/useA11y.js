export function createA11y(container) {
  const live = document.createElement('div')
  live.setAttribute('aria-live', 'polite')
  live.className = 'wpfb-visually-hidden'

  return {
    attach() {
      if (!live.isConnected) {
        container.appendChild(live)
      }
    },

    announce(text) {
      live.textContent = ''
      window.setTimeout(() => {
        live.textContent = text
      }, 40)
    },

    focusHeading(scope) {
      const root = scope && typeof scope.querySelector === 'function' ? scope : container
      const heading = root.querySelector('.wpfb-step-heading')
      if (heading) {
        heading.focus({ preventScroll: false })
      }
    },
  }
}
