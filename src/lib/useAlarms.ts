import { useEffect } from 'react'
import { store, useStore } from './store'
import { dueAlarms } from './extras'
import { fmtTime } from './dates'
import { storageKey } from './preview'

const KEY = storageKey('clearhead:alarms-fired')
const loadFired = (): Set<string> => { try { return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]')) } catch { return new Set() } }
const saveFired = (s: Set<string>) => { try { localStorage.setItem(KEY, JSON.stringify([...s].slice(-300))) } catch { /* storage unavailable */ } }

/** Vibrate only after the user has interacted with the page (browsers block it otherwise and log a warning). */
export function buzz(pattern: number | number[]) {
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
  if (ua && !ua.hasBeenActive) return
  try { navigator.vibrate?.(pattern) } catch { /* unsupported */ }
}

/** A short two-tone chime. Browsers may keep audio muted until the user has interacted with the page. */
export function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    ;[880, 660].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain()
      o.frequency.value = f; o.connect(g); g.connect(ctx.destination)
      const t = ctx.currentTime + i * 0.18
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
      o.start(t); o.stop(t + 0.17)
    })
    setTimeout(() => ctx.close(), 600)
  } catch { /* no audio */ }
}

async function notify(title: string, body: string, tag: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  try {
    // Android Chrome only allows notifications through a service worker registration.
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg) await reg.showNotification(title, { body, tag, icon: './icon.svg' })
    else new Notification(title, { body, tag, icon: './icon.svg' })
  } catch { /* ignore */ }
}

/** Fires while the app is open (tab or installed PWA). There is no server, so no push when it's closed. */
export function useAlarms() {
  const enabled = useStore((s) => s.settings.alarms ?? false)
  const lead = useStore((s) => s.settings.alarmLeadMin ?? 10)
  useEffect(() => {
    if (!enabled) return
    const fired = loadFired()
    const tick = () => {
      const due = dueAlarms(store(), new Date(), lead, fired)
      for (const a of due) {
        fired.add(a.key)
        const body = `${fmtTime(a.time)} — ${a.title}`
        store().toast(`⏰ ${body}`)
        notify('Clearhead', body, a.key)
      }
      if (due.length) { chime(); buzz([200, 100, 200]); saveFired(fired) }
    }
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [enabled, lead])
}
