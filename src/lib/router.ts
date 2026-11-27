import { useSyncExternalStore } from 'react'

/** Tiny hash router — static-host friendly (GitHub Pages) and zero dependencies. */
function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const getHash = () => window.location.hash.replace(/^#/, '') || '/'

export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, getHash, () => '/')
  return hash.split('?')[0].split('/').filter(Boolean)
}

export function go(path: string) {
  const target = path.startsWith('#') ? path : `#${path}`
  if (window.location.hash !== target) window.location.hash = target
}
