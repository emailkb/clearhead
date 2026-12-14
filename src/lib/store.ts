import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Action, Area, Communication, Context, Data, DateStr, Goal, Horizons, ID, InItem, Meeting, Person, Project,
  RefList, Rule, Settings, SomedayItem, Tickler, WaitingFor,
} from './types'
import { addDays, addUnit, today, toDateStr } from './dates'
import { emptyHabits, type Habits } from '../habits/model'

export const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

export const now = () => new Date().toISOString()

export const DEFAULT_CONTEXTS: Context[] = [
  { id: 'ctx-calls', name: 'Calls', emoji: '📞' },
  { id: 'ctx-computer', name: 'Computer', emoji: '💻' },
  { id: 'ctx-errands', name: 'Errands', emoji: '🛒' },
  { id: 'ctx-office', name: 'Office', emoji: '🏢' },
  { id: 'ctx-home', name: 'Home', emoji: '🏡' },
  { id: 'ctx-agendas', name: 'Agendas', emoji: '🗣️' },
  { id: 'ctx-read', name: 'Read / Review', emoji: '📖' },
  { id: 'ctx-anywhere', name: 'Anywhere', emoji: '🌍' },
]

export const AREA_COLORS = ['#1b7285', '#e45f19', '#7ea311', '#c58a12', '#8e4a7a', '#4f8fb0', '#64707a']

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  reviewDay: 5,
  twoMinuteSeconds: 120,
  actionSort: 'context',
  scopeFilter: 'all',
  onboarded: false,
}

export function emptyData(): Data {
  return {
    inbox: [], actions: [], waiting: [], projects: [], someday: [], people: [], meetings: [],
    comms: [], ticklers: [], areas: [], contexts: DEFAULT_CONTEXTS.map((c) => ({ ...c })),
    lists: [], rules: [], goals: [], horizons: {}, dayNotes: {}, dayThemes: {}, settings: { ...DEFAULT_SETTINGS }, review: { done: {} }, habits: emptyHabits(),
  }
}

type Coll = 'inbox' | 'actions' | 'waiting' | 'projects' | 'someday' | 'people' | 'meetings' |
  'comms' | 'ticklers' | 'areas' | 'contexts' | 'lists' | 'rules' | 'goals'
type ItemOf<K extends Coll> = Data[K][number]

export interface Toast {
  id: string
  message: string
  undo?: boolean
}

interface Store extends Data {
  // generic CRUD
  add: <K extends Coll>(k: K, item: ItemOf<K>) => void
  patch: <K extends Coll>(k: K, id: ID, p: Partial<ItemOf<K>>) => void
  remove: <K extends Coll>(k: K, id: ID, label?: string) => void

  // domain operations
  capture: (text: string, source?: InItem['source']) => void
  newAction: (a: Partial<Action> & { title: string }) => Action
  toggleAction: (id: ID) => void
  newProject: (p: Partial<Project> & { title: string }) => Project
  newGoal: (title: string, p?: Partial<Goal>) => Goal
  setHorizons: (p: Partial<Horizons>) => void
  newWaiting: (w: Partial<WaitingFor> & { title: string }) => WaitingFor
  newSomeday: (s: Partial<SomedayItem> & { title: string }) => SomedayItem
  newPerson: (name: string) => Person
  newMeeting: (m: Partial<Meeting> & { title: string }) => Meeting
  newComm: (c: Partial<Communication> & { subject: string }) => Communication
  newTickler: (t: Partial<Tickler> & { title: string; date: DateStr }) => Tickler
  newArea: (title: string) => Area
  newList: (title: string, kind: RefList['kind']) => RefList
  newRule: (r: Omit<Rule, 'id' | 'enabled'>) => Rule
  setDayNote: (d: DateStr, text: string) => void
  setDayTheme: (d: DateStr, text: string) => void
  setSettings: (p: Partial<Settings>) => void
  setReviewStep: (key: string, done: boolean) => void
  setHabits: (p: Partial<Habits>) => void
  finishReview: () => void
  runTicklers: () => number
  importData: (d: Data) => void
  resetAll: () => void
  loadSample: () => void

  // undo + toasts (not persisted)
  _snapshot?: Data
  toasts: Toast[]
  toast: (message: string, undo?: boolean) => void
  dismissToast: (id: string) => void
  undo: () => void
}

const DATA_KEYS: (keyof Data)[] = [
  'inbox', 'actions', 'waiting', 'projects', 'someday', 'people', 'meetings', 'comms', 'ticklers',
  'areas', 'contexts', 'lists', 'rules', 'goals', 'horizons', 'dayNotes', 'dayThemes', 'settings', 'review', 'habits',
]

export function pickData(s: Data): Data {
  const out = {} as Record<keyof Data, unknown>
  for (const k of DATA_KEYS) out[k] = s[k]
  return structuredClone(out) as Data
}

/** Apply user rules to a newly created dated action → extra actions. */
export function rulesFor(a: Action, rules: Rule[]): Action[] {
  if (!a.date || a.dateKind === 'asap' || a.ruleId) return []
  const t = a.title.toLowerCase()
  return rules
    .filter((r) => r.enabled && r.match.trim() && t.includes(r.match.trim().toLowerCase()))
    .map((r) => ({
      id: uid(),
      title: `${r.createTitle} (re: ${a.title})`,
      dateKind: r.dateKind,
      date: addDays(a.date!, r.offsetDays),
      contextId: r.contextId,
      projectId: a.projectId,
      areaId: a.areaId,
      personIds: [],
      createdAt: now(),
      ruleId: r.id,
    }))
}

/** The next instance of a repeating action, or null. Dated actions move their date; undated ones get a defer date. */
export function nextRepeat(a: Action, ref: DateStr): Action | null {
  if (!a.repeat || a.repeat.n <= 0) return null
  const base = a.repeat.from === 'schedule' && a.date ? a.date : ref
  let next = addUnit(base, a.repeat)
  // Schedule-based repeats skip cycles that are already past, so missed ones don't pile up.
  let guard = 0
  while (a.repeat.from === 'schedule' && next <= ref && guard++ < 1000) next = addUnit(next, a.repeat)
  const copy: Action = { ...a, id: uid(), createdAt: now(), doneAt: undefined, spawnedId: undefined }
  if (a.dateKind !== 'asap' && a.date) copy.date = next
  else copy.deferUntil = next
  return copy
}

/** Advance tickler occurrences and decide which drop into the in-basket today. */
export function evaluateTickler(t: Tickler, ref: DateStr): { date: DateStr; surface: boolean } {
  let occ = t.date
  if (t.recur && t.recur.n > 0) {
    // Jump to the latest occurrence on/before today (missed ones collapse into one notice)…
    let guard = 0
    while (addUnit(occ, t.recur) <= ref && guard++ < 5000) occ = addUnit(occ, t.recur)
    // …and if that past occurrence was already surfaced, move on to the next one.
    if (occ < ref && t.surfacedFor === occ) occ = addUnit(occ, t.recur)
  }
  const notifyOn = t.notifyAhead && t.notifyAhead.n > 0 ? addUnit(occ, t.notifyAhead, -1) : occ
  return { date: occ, surface: ref >= notifyOn && t.surfacedFor !== occ }
}

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const snap = () => set({ _snapshot: pickData(get()) })
      return {
        ...emptyData(),
        toasts: [],

        add: (k, item) => set((s) => ({ [k]: [...(s[k] as unknown[]), item] }) as Partial<Store>),
        patch: (k, id, p) =>
          set((s) => ({
            [k]: (s[k] as { id: ID }[]).map((x) => (x.id === id ? { ...x, ...p } : x)),
          }) as Partial<Store>),
        remove: (k, id, label) => {
          snap()
          set((s) => ({ [k]: (s[k] as { id: ID }[]).filter((x) => x.id !== id) }) as Partial<Store>)
          get().toast(label ? `Deleted “${label}”` : 'Deleted', true)
        },

        capture: (text, source = 'capture') => {
          const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
          const items = lines.map((l) => ({ id: uid(), text: l, createdAt: now(), source }))
          set((s) => ({ inbox: [...s.inbox, ...items] }))
        },

        newAction: (a) => {
          const action: Action = { id: uid(), dateKind: 'asap', personIds: [], createdAt: now(), ...a }
          const extra = rulesFor(action, get().rules)
          set((s) => ({ actions: [...s.actions, action, ...extra] }))
          if (extra.length) get().toast(`Rule added ${extra.length} follow-up action${extra.length > 1 ? 's' : ''}`)
          return action
        },
        toggleAction: (id) => {
          snap()
          const a = get().actions.find((x) => x.id === id)
          if (!a) return
          if (a.doneAt) {
            // Un-complete: drop the repeat copy it spawned, if that copy is still untouched.
            set((s) => ({ actions: s.actions.filter((x) => !(x.id === a.spawnedId && !x.doneAt)).map((x) => (x.id === id ? { ...x, doneAt: undefined, spawnedId: undefined } : x)) }))
            return
          }
          const next = nextRepeat(a, today())
          set((s) => ({
            actions: [...s.actions.map((x) => (x.id === id ? { ...x, doneAt: now(), spawnedId: next?.id } : x)), ...(next ? [next] : [])],
          }))
          if (next) get().toast(`Repeats — next one ${next.date ? `on ${next.date}` : `shows from ${next.deferUntil}`}`)
        },
        newGoal: (title, p = {}) => {
          const g: Goal = { id: uid(), title, createdAt: now(), ...p }
          set((s) => ({ goals: [...s.goals, g] }))
          return g
        },
        setHorizons: (p) => set((s) => ({ horizons: { ...s.horizons, ...p } })),
        newProject: (p) => {
          const project: Project = {
            id: uid(), status: 'active', createdAt: now(), components: [], resourcePersonIds: [], ...p,
          }
          set((s) => ({ projects: [...s.projects, project] }))
          return project
        },
        newWaiting: (w) => {
          const item: WaitingFor = { id: uid(), delegatedAt: now(), ...w }
          set((s) => ({ waiting: [...s.waiting, item] }))
          return item
        },
        newSomeday: (x) => {
          const item: SomedayItem = { id: uid(), review: 'weekly', createdAt: now(), ...x }
          if (item.review === 'every' && item.everyDays && !item.reviewDate) item.reviewDate = addDays(today(), item.everyDays)
          set((s) => ({ someday: [...s.someday, item] }))
          return item
        },
        newPerson: (name) => {
          const p: Person = { id: uid(), name, agenda: [], specialDates: [], createdAt: now() }
          set((s) => ({ people: [...s.people, p] }))
          return p
        },
        newMeeting: (m) => {
          const meeting: Meeting = {
            id: uid(), type: 'other', status: 'upcoming', participantIds: [], agenda: [], topics: [],
            createdAt: now(), ...m,
          }
          set((s) => ({ meetings: [...s.meetings, meeting] }))
          return meeting
        },
        newComm: (c) => {
          const comm: Communication = { id: uid(), method: 'email', expectReply: true, createdAt: now(), ...c }
          set((s) => ({ comms: [...s.comms, comm] }))
          return comm
        },
        newTickler: (t) => {
          const item: Tickler = { id: uid(), personIds: [], createdAt: now(), ...t }
          set((s) => ({ ticklers: [...s.ticklers, item] }))
          return item
        },
        newArea: (title) => {
          const n = get().areas.length
          const a: Area = { id: uid(), title, routines: [], color: AREA_COLORS[n % AREA_COLORS.length], createdAt: now() }
          set((s) => ({ areas: [...s.areas, a] }))
          return a
        },
        newList: (title, kind) => {
          const l: RefList = { id: uid(), title, kind, items: [], createdAt: now() }
          set((s) => ({ lists: [...s.lists, l] }))
          return l
        },
        newRule: (r) => {
          const rule: Rule = { id: uid(), enabled: true, ...r }
          set((s) => ({ rules: [...s.rules, rule] }))
          return rule
        },
        setDayNote: (d, text) =>
          set((s) => {
            const dayNotes = { ...s.dayNotes }
            if (text.trim()) dayNotes[d] = text
            else delete dayNotes[d]
            return { dayNotes }
          }),
        setDayTheme: (d, text) =>
          set((s) => {
            const dayThemes = { ...s.dayThemes }
            if (text.trim()) dayThemes[d] = text.trim()
            else delete dayThemes[d]
            return { dayThemes }
          }),
        setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
        setReviewStep: (key, done) =>
          set((s) => ({
            review: { startedAt: s.review.startedAt ?? now(), done: { ...s.review.done, [key]: done } },
          })),
        finishReview: () =>
          set((s) => ({ review: { done: {} }, settings: { ...s.settings, lastReviewAt: now() }, habits: { ...s.habits, weekly: [...new Set([...s.habits.weekly, today()])] } })),
        setHabits: (p) => set((s) => ({ habits: { ...s.habits, ...p } })),

        runTicklers: () => {
          const ref = today()
          const surfaced: InItem[] = []
          const ticklers = get().ticklers.map((t) => {
            const { date, surface } = evaluateTickler(t, ref)
            if (!surface) return date === t.date ? t : { ...t, date }
            surfaced.push({ id: uid(), text: `Tickler: ${t.title} (${date})`, createdAt: now(), source: 'tickler' })
            return { ...t, date, surfacedFor: date }
          })
          set((s) => ({ ticklers, inbox: [...s.inbox, ...surfaced] }))
          return surfaced.length
        },

        importData: (d) => {
          snap()
          const base = emptyData()
          set({ ...base, ...d, settings: { ...base.settings, ...d.settings, sample: false } })
        },
        resetAll: () => {
          snap()
          set({ ...emptyData(), settings: { ...DEFAULT_SETTINGS, onboarded: true, sample: false, theme: get().settings.theme } })
          get().toast('All data cleared', true)
        },
        loadSample: () => {
          snap()
          const sample = sampleData()
          set({ ...sample, settings: { ...sample.settings, theme: get().settings.theme, onboarded: true, sample: true } })
        },

        toast: (message, undo = false) => {
          const id = uid()
          set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, undo }] }))
          setTimeout(() => get().dismissToast(id), 5000)
        },
        dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
        undo: () => {
          const s = get()._snapshot
          if (!s) return
          set({ ...s, _snapshot: undefined, toasts: [] })
        },
      }
    },
    {
      name: 'clearhead:v1',
      version: 1,
      partialize: (s) => pickData(s),
    },
  ),
)

/** Non-hook accessor for event handlers. */
export const store = () => useStore.getState()

// ---------------------------------------------------------------------------
// Sample data — a believable week, so the system can be explored immediately.
// ---------------------------------------------------------------------------
export function sampleData(): Data {
  const d = emptyData()
  const t = today()
  const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

  const work: Area = { id: uid(), title: 'Work — Product', goals: 'Ship a calmer v2 by Q2.\nGrow the team by two.', routines: [{ id: uid(), text: 'Monday metrics check' }, { id: uid(), text: '1:1s every other week' }], color: AREA_COLORS[0], createdAt: ago(40) }
  const health: Area = { id: uid(), title: 'Health & Energy', goals: 'Run a half marathon this year.', routines: [{ id: uid(), text: 'Three runs a week' }], color: AREA_COLORS[2], createdAt: ago(40) }
  const home: Area = { id: uid(), title: 'Home & Family', routines: [{ id: uid(), text: 'Sunday meal plan' }], color: AREA_COLORS[3], createdAt: ago(40) }
  d.areas = [work, health, home]

  const maya: Person = { id: uid(), name: 'Maya Chen', email: 'maya@example.com', agenda: [{ id: uid(), text: 'Hiring plan for Q1' }, { id: uid(), text: 'Feedback on onboarding draft' }], interests: 'Climbing, typography', specialDates: [{ id: uid(), label: 'Birthday', date: t.slice(5) }], createdAt: ago(30) }
  const sam: Person = { id: uid(), name: 'Sam Okafor', phone: '+1 555 0100', agenda: [{ id: uid(), text: 'Budget sign-off' }], specialDates: [], createdAt: ago(30) }
  const lee: Person = { id: uid(), name: 'Lee (contractor)', email: 'lee@example.com', agenda: [], specialDates: [], createdAt: ago(20) }
  d.people = [maya, sam, lee]

  const launch: Project = { id: uid(), title: 'Launch onboarding redesign', outcome: 'New users reach their first “aha” in under 3 minutes; launched to 100% of signups.', purpose: 'Fewer drop-offs, calmer first week.', areaId: work.id, dueDate: addDays(t, 18), status: 'active', createdAt: ago(12), components: [{ id: uid(), text: 'Research synthesis', done: true }, { id: uid(), text: 'Prototype' }, { id: uid(), text: 'Beta to 10%' }, { id: uid(), text: 'Full rollout' }], resourcePersonIds: [maya.id, lee.id] }
  const kitchen: Project = { id: uid(), title: 'Kitchen shelves installed', outcome: 'Two oak shelves up, level, holding the cookbooks.', areaId: home.id, status: 'active', createdAt: ago(8), components: [], resourcePersonIds: [] }
  const race: Project = { id: uid(), title: 'Half marathon registered & training plan set', areaId: health.id, dueDate: addDays(t, 9), status: 'active', createdAt: ago(5), components: [], resourcePersonIds: [] }
  const offsite: Project = { id: uid(), title: 'Team offsite planned', outcome: 'Venue booked, agenda shared.', areaId: work.id, status: 'active', createdAt: ago(3), components: [], resourcePersonIds: [sam.id] }
  kitchen.sequential = true
  launch.reviewEveryDays = 7
  race.lastReviewedAt = ago(2)
  offsite.reviewEveryDays = 14
  d.goals = [
    { id: uid(), title: 'Ship a calmer v2 of the product', areaId: work.id, targetDate: addDays(t, 120), createdAt: ago(40) },
    { id: uid(), title: 'Run a half marathon', areaId: health.id, targetDate: addDays(t, 90), createdAt: ago(40) },
    { id: uid(), title: 'Make the flat feel finished', areaId: home.id, createdAt: ago(30) },
  ]
  launch.goalId = d.goals[0].id
  race.goalId = d.goals[1].id
  kitchen.goalId = d.goals[2].id
  d.horizons = {
    purpose: 'Build things that make people’s days calmer, and be fully present for the people I love.',
    principles: 'Tell the truth kindly. Finish what I start or renegotiate it. Leave room to think.',
    vision: 'In three years: a small, healthy product team; work that ships steadily without heroics; mornings for running and writing; a home that feels settled.',
  }
  d.projects = [launch, kitchen, race, offsite]

  const A = (p: Partial<Action> & { title: string }): Action => ({ id: uid(), dateKind: 'asap', personIds: [], createdAt: ago(2), ...p })
  d.actions = [
    A({ title: 'Call Sam re: offsite budget range', contextId: 'ctx-calls', projectId: offsite.id, areaId: work.id, personIds: [sam.id], minutes: 10, energy: 'low' }),
    A({ title: 'Draft beta announcement email', contextId: 'ctx-computer', projectId: launch.id, areaId: work.id, minutes: 30, energy: 'med', priority: 1, dateKind: 'by', date: addDays(t, 2) }),
    A({ title: 'Buy wall anchors + spirit level', contextId: 'ctx-errands', projectId: kitchen.id, areaId: home.id, minutes: 20, scope: 'personal', createdAt: ago(3) }),
    A({ title: 'Mark stud positions and drill pilot holes', contextId: 'ctx-home', projectId: kitchen.id, areaId: home.id, minutes: 30, scope: 'personal', energy: 'high' }),
    A({ title: 'Water the plants', contextId: 'ctx-home', areaId: home.id, scope: 'personal', minutes: 5, energy: 'low', repeat: { n: 3, unit: 'day', from: 'completion' } }),
    A({ title: 'Ask Maya about the conference budget', contextId: 'ctx-agendas', areaId: work.id, personIds: [maya.id], deferUntil: addDays(t, 3), minutes: 5 }),
    A({ title: 'Review prototype recording from Lee', contextId: 'ctx-read', projectId: launch.id, areaId: work.id, minutes: 15 }),
    A({ title: 'Book dentist check-up', contextId: 'ctx-calls', areaId: health.id, scope: 'personal', minutes: 5, energy: 'low' }),
    A({ title: 'Design review with Maya', contextId: 'ctx-office', dateKind: 'on', date: t, time: '14:00', minutes: 45, projectId: launch.id, areaId: work.id, personIds: [maya.id] }),
    A({ title: 'Submit expense report', contextId: 'ctx-computer', dateKind: 'on', date: addDays(t, -1), areaId: work.id }),
    A({ title: 'Renew passport application', contextId: 'ctx-computer', dateKind: 'startBy', date: t, scope: 'personal', areaId: home.id, minutes: 40 }),
    A({ title: 'Long run — 14 km', contextId: 'ctx-anywhere', dateKind: 'on', date: addDays(t, 2), time: '07:00', areaId: health.id, scope: 'personal', energy: 'high', projectId: race.id, repeat: { n: 1, unit: 'week', from: 'schedule' } }),
    A({ title: 'Outline quarterly goals doc', contextId: 'ctx-computer', areaId: work.id, minutes: 45, energy: 'high', priority: 2, doneAt: ago(1) }),
  ]

  d.waiting = [
    { id: uid(), title: 'Venue quotes for offsite', personId: sam.id, projectId: offsite.id, areaId: work.id, method: 'email', delegatedAt: ago(6), expectedBy: addDays(t, -1) },
    { id: uid(), title: 'Prototype v2 build', personId: lee.id, projectId: launch.id, areaId: work.id, method: 'email', delegatedAt: ago(3), expectedBy: addDays(t, 3) },
  ]

  d.someday = [
    { id: uid(), title: 'Learn to make sourdough', areaId: home.id, review: 'weekly', createdAt: ago(20) },
    { id: uid(), title: 'Write a short book on calm product design', areaId: work.id, inVision: true, review: 'date', reviewDate: addDays(t, 30), createdAt: ago(25) },
    { id: uid(), title: 'Cycle the coast road', areaId: health.id, review: 'every', everyDays: 30, reviewDate: addDays(t, -2), createdAt: ago(40) },
  ]

  d.inbox = [
    { id: uid(), text: 'Idea: dark-mode illustrations for the empty states', createdAt: ago(0.2), source: 'capture' },
    { id: uid(), text: 'Dad’s birthday gift?', createdAt: ago(0.5), source: 'capture' },
    { id: uid(), text: 'Receipt from hardware store', createdAt: ago(1), source: 'capture' },
    { id: uid(), text: 'Ask Maya about conference talk slots', createdAt: ago(1), source: 'capture' },
  ]

  d.meetings = [
    { id: uid(), title: 'Onboarding redesign sync', type: 'project', date: addDays(t, 1), time: '10:00', status: 'upcoming', projectId: launch.id, participantIds: [maya.id, lee.id], agenda: [{ id: uid(), kind: 'give', text: 'Research findings recap' }, { id: uid(), kind: 'get', text: 'Prototype timeline from Lee' }, { id: uid(), kind: 'decide', text: 'Beta cohort size' }], topics: [], createdAt: ago(4) },
  ]

  d.ticklers = [
    { id: uid(), title: 'Renew domain names', date: addDays(t, 12), recur: { n: 1, unit: 'year' }, notifyAhead: { n: 2, unit: 'week' }, personIds: [], createdAt: ago(60) },
    { id: uid(), title: 'Quarterly backup check', date: addDays(t, 4), recur: { n: 3, unit: 'month' }, personIds: [], createdAt: ago(60) },
  ]

  d.lists = [
    { id: uid(), title: 'Packing — business trip', kind: 'checklist', items: ['Laptop + charger', 'Passport', 'Adapters', 'Running shoes', 'Notebook'].map((text) => ({ id: uid(), text })), createdAt: ago(50) },
    { id: uid(), title: 'Books to read', kind: 'reference', items: ['The Design of Everyday Things', 'Deep Work', 'Thinking in Systems'].map((text) => ({ id: uid(), text })), createdAt: ago(50) },
    { id: uid(), title: 'Wi-Fi & door codes', kind: 'reference', items: [{ id: uid(), text: 'Studio guest Wi-Fi: see fridge note' }], createdAt: ago(50) },
  ]

  d.rules = [
    { id: uid(), enabled: true, match: 'flight', createTitle: 'Request seat upgrade', offsetDays: -3, dateKind: 'on', contextId: 'ctx-computer' },
  ]

  d.dayNotes = { [t]: 'Office closes early — leave by 5.' }
  d.dayThemes = { [t]: 'Office', [addDays(t, 1)]: 'Office', [addDays(t, 2)]: '→ PHL', [addDays(t, 3)]: 'PHL', [addDays(t, 4)]: '→ Home' }
  d.settings.lastReviewAt = ago(9)
  d.habits.weekly = [addDays(t, -9), addDays(t, -16), addDays(t, -30)]
  return d
}

export { toDateStr }
