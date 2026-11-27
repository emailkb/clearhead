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

function useTheme() {
  const theme = useStore((s) => s.settings.theme)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && mq.matches))
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

const ROUTES: Record<string, () => React.ReactElement> = {
  '': Today, in: InBasket, process: Process, next: NextActions, projects: Projects, waiting: Waiting,
  someday: Someday, calendar: Calendar, people: People, meetings: Meetings, communicate: Communicate,
  areas: Areas, reference: Reference, review: Review, find: Find, settings: Settings,
}

export default function App() {
  useTheme()
  const [section = ''] = useRoute()
  const runTicklers = useStore((s) => s.runTicklers)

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
      <Toasts />
    </Shell>
  )
}
