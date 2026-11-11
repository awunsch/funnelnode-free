export function safeUrl(value) {
  const url = String(value ?? '').trim()
  if (!url) {
    return ''
  }
  if (/^https?:\/\//i.test(url)) {
    return url
  }
  if (url.startsWith('/') && !url.startsWith('//')) {
    return url
  }
  return ''
}
