const ALLOWED_TAGS = {
  STRONG: 'strong',
  B: 'strong',
  EM: 'em',
  I: 'em',
  MARK: 'mark',
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function richToHtml(text) {
  if (!text) {
    return ''
  }
  const doc = new DOMParser().parseFromString(String(text), 'text/html')

  const walk = (node) => {
    let out = ''
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        out += escapeHtml(child.textContent ?? '').replace(/\n/g, '<br>')
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        if (child.tagName === 'BR') {
          out += '<br>'
        } else if (child.tagName === 'A') {
          const href = (child.getAttribute('href') ?? '').trim()
          const inner = walk(child)
          out += /^https?:\/\//i.test(href)
            ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${inner}</a>`
            : inner
        } else {
          const tag = ALLOWED_TAGS[child.tagName]
          const inner = walk(child)
          out += tag ? `<${tag}>${inner}</${tag}>` : inner
        }
      }
    })
    return out
  }

  return walk(doc.body)
}

export function richToPlain(text) {
  if (!text) {
    return ''
  }
  return new DOMParser().parseFromString(String(text), 'text/html').body.textContent ?? ''
}
