export function withQuery(url, params) {
  const query = new URLSearchParams(params).toString()
  if (!query) {
    return url
  }
  return url + (url.includes('?') ? '&' : '?') + query
}
