import { useSyncExternalStore } from 'react'

/**
 * Tiny hash router. Routes are plain names — `#next`, `#projects-<id>`, `#calendar-2026-03-15` —
 * because some hosts (e.g. sandboxed viewers) only pass `#name` hashes through. Legacy `#/a/b?x`
 * links still parse, so old bookmarks and the bookmarklet keep working. Home is `#today` (or empty).
 */
function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const getHash = () => window.location.hash

export function parseHash(raw: string): string[] {
  const h = raw.replace(/^#/, '')
  if (h.startsWith('/')) return h.split('?')[0].split('/').filter(Boolean)
  if (!h || h === 'today') return []
  const i = h.indexOf('-')
  return i < 0 ? [h] : [h.slice(0, i), h.slice(i + 1)]
}

/** `/projects/abc` → `#projects-abc`; `/` → `#today`. Query strings are dropped. */
export function toHash(path: string): string {
  const [section, ...rest] = path.replace(/^#/, '').split('?')[0].split('/').filter(Boolean)
  if (!section) return '#today'
  return `#${section}${rest.length ? '-' + rest.join('-') : ''}`
}

export function useRoute(): string[] {
  return parseHash(useSyncExternalStore(subscribe, getHash, () => ''))
}

export function go(path: string) {
  const target = toHash(path)
  if (window.location.hash !== target) window.location.hash = target
}

/** Route clicks on legacy-style `href="#/…"` anchors through `go`, so the address stays a plain `#name`. */
export function installLinkInterceptor() {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element | null)?.closest?.('a[href^="#/"]')
    if (!a) return
    e.preventDefault()
    go(a.getAttribute('href')!)
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
