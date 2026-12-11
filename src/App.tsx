import { useEffect } from 'react'
import { useStore } from './lib/store'
import { useRoute } from './lib/router'
import { Shell } from './components/Shell'
import { CommandPalette } from './components/CommandPalette'
import { ActionEditorSheet, CaptureSheet, ComposeSheet, FollowUpSheet, Toasts } from './components/GlobalSheets'
import { Today } from './views/Today'
import { InBasket } from './views/InBasket'
import { Process } from './views/Process'
import { NextActions } from './views/NextActions'
import { Projects } from './views/Projects'
import { Waiting } from './views/Waiting'
import { Someday } from './views/Someday'
import { Calendar } from './views/Calendar'
import { People } from './views/People'
import { Meetings } from './views/Meetings'
import { Communicate } from './views/Communicate'
import { Areas } from './views/Areas'
import { Reference } from './views/Reference'
import { Review } from './views/Review'
import { Find } from './views/Find'
import { Settings } from './views/Settings'
import { Empty } from './components/ui'
import { Coaching } from './views/Coaching'
import { Horizons } from './views/Horizons'
import { Engage } from './views/Engage'
import { Commitments } from './views/Commitments'
import { PostIt } from './components/PostIt'
import { useAlarms } from './lib/useAlarms'
import { sharedText } from './lib/extras'
import { store } from './lib/store'
import { go, installLinkInterceptor } from './lib/router'

// Guards so React StrictMode's double effects don't capture twice.
let shareHandled = false
let lastCaptureHash = ''

/** Web Share Target lands on `./?title&text&url` — drop it into the in-basket. */
function useShareTarget() {
  useEffect(() => {
    if (shareHandled || !window.location.search) return
    shareHandled = true
    const text = sharedText(window.location.search)
    if (text) { store().capture(text, 'share'); store().toast('Shared item added to In'); go('/in') }
    history.replaceState(null, '', window.location.pathname + window.location.hash)
  }, [])
}

/** Bookmarklet / deep link: `#/capture?title=…&url=…` (or `text=`). */
function CaptureRoute() {
  useEffect(() => {
    const h = window.location.hash
    const text = sharedText(h.split('?')[1] ?? '')
    if (text && h !== lastCaptureHash) { lastCaptureHash = h; store().capture(text, 'share'); store().toast('Captured to In') }
    go('/in')
  }, [])
  return null
}

/** Theme: explicit app choice → host's data-theme (embedding viewers) → OS preference. */
function useTheme() {
  const theme = useStore((s) => s.settings.theme)
  useEffect(() => {
    const root = document.documentElement
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const host = root.getAttribute('data-theme')
      const dark = theme === 'dark' || (theme === 'system' && (host ? host === 'dark' : mq.matches))
      root.classList.toggle('dark', dark)
    }
    apply()
    mq.addEventListener('change', apply)
    const mo = new MutationObserver(apply)
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => { mq.removeEventListener('change', apply); mo.disconnect() }
  }, [theme])
}

/** Embedded in a frame (e.g. a sandboxed preview): printing is unavailable there, so print controls hide. */
const framed = (() => { try { return window.self !== window.top } catch { return true } })()

let demoSeeded = false
/** Demo builds (VITE_DEMO=1) open on the sample week for first-time visitors, clearly labelled. */
function useDemoSeed() {
  useEffect(() => {
    if (demoSeeded || !import.meta.env.VITE_DEMO) return
    demoSeeded = true
    const s = store()
    if (!s.settings.onboarded && !s.actions.length && !s.inbox.length && !s.projects.length) s.loadSample()
  }, [])
}

const ROUTES: Record<string, () => React.ReactElement | null> = {
  '': Today, in: InBasket, process: Process, next: NextActions, projects: Projects, waiting: Waiting,
  someday: Someday, calendar: Calendar, people: People, meetings: Meetings, communicate: Communicate,
  areas: Areas, reference: Reference, review: Review, find: Find, preferences: Settings, settings: Settings,
  coaching: Coaching, commitments: Commitments, capture: CaptureRoute, horizons: Horizons, engage: Engage,
}

export default function App() {
  useTheme()
  useDemoSeed()
  useEffect(() => { document.documentElement.classList.toggle('framed', framed); return installLinkInterceptor() }, [])
  useAlarms()
  useShareTarget()
  const [section = ''] = useRoute()
  const runTicklers = useStore((s) => s.runTicklers)

  // Ask the browser not to evict our data (Chromium and Safari decide silently; Firefox asks once).
  useEffect(() => { navigator.storage?.persisted?.().then((p) => p || navigator.storage.persist()) }, [])

  // Tickler: drop due items into the in-basket on launch and whenever the tab regains focus.
  useEffect(() => {
    runTicklers()
    const onFocus = () => document.visibilityState === 'visible' && runTicklers()
    document.addEventListener('visibilitychange', onFocus)
    return () => document.removeEventListener('visibilitychange', onFocus)
  }, [runTicklers])

  const View = ROUTES[section]
  return (
    <Shell>
      {View ? <View key={section} /> : <Empty note="lost?" title="That page doesn’t exist." />}
      <CaptureSheet />
      <ActionEditorSheet />
      <FollowUpSheet />
      <ComposeSheet />
      <CommandPalette />
      <PostIt />
      <Toasts />
    </Shell>
  )
}
