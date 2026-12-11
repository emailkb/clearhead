import type { Action, Data, DateStr, ID, SortKey } from './types'
import { addDays, diffDays, today, toDateStr } from './dates'

export const isOpen = (a: Action) => !a.doneAt

export function projectHasNext(d: Pick<Data, 'actions'>, projectId: ID): boolean {
  return d.actions.some((a) => a.projectId === projectId && isOpen(a))
}

export function projectsWithoutNext(d: Pick<Data, 'projects' | 'actions'>) {
  return d.projects.filter((p) => p.status === 'active' && !projectHasNext(d, p.id))
}

/** Calendar items ("on" date) that slipped by without being marked done. */
export function missedCalendar(d: Pick<Data, 'actions'>, ref: DateStr = today()) {
  return d.actions.filter((a) => isOpen(a) && a.dateKind === 'on' && a.date && a.date < ref)
}

export function overdueWaiting(d: Pick<Data, 'waiting'>, ref: DateStr = today()) {
  return d.waiting.filter((w) => !w.receivedAt && w.expectedBy && w.expectedBy < ref)
}

export function somedayDue(d: Pick<Data, 'someday'>, ref: DateStr = today()) {
  return d.someday.filter((s) => s.review !== 'weekly' && s.reviewDate && s.reviewDate <= ref)
}

/** Days since the last export (or, if never exported, since the oldest action / project); null when there is nothing to back up. */
export function daysSinceBackup(d: Pick<Data, 'actions' | 'projects' | 'settings'>, now: Date = new Date()): number | null {
  if (d.settings.sample) return null
  const since = d.settings.lastExportAt ?? [...d.actions, ...d.projects].map((x) => x.createdAt).sort()[0]
  return since ? diffDays(toDateStr(now), toDateStr(new Date(since))) : null
}

export function daysSinceReview(d: Pick<Data, 'settings'>): number | null {
  if (!d.settings.lastReviewAt) return null
  return diffDays(today(), toDateStr(new Date(d.settings.lastReviewAt)))
}

/** Is an action "available now" for the Next Actions list (not hidden by a future start/on date)? */
export function isAvailable(a: Action, ref: DateStr = today()): boolean {
  if (!isOpen(a)) return false
  if (a.dateKind === 'on') return false // lives on the calendar
  if (a.deferUntil && a.deferUntil > ref) return false // deferred ("show from")
  if (a.dateKind === 'startBy' && a.date && diffDays(a.date, ref) > 3) return true // still visible, shows start date
  return true
}

/**
 * Actions you can act on now: open, not calendar-bound, not deferred, not in a someday / done /
 * dropped project, and — for sequential projects — only the first open action (by creation order).
 */
export function available(d: Pick<Data, 'actions' | 'projects'>, ref: DateStr = today()): Action[] {
  const blocked = new Set<ID>()
  for (const p of d.projects) {
    if (p.status !== 'active') {
      d.actions.forEach((a) => a.projectId === p.id && blocked.add(a.id))
      continue
    }
    if (!p.sequential) continue
    const open = d.actions.filter((a) => a.projectId === p.id && isOpen(a) && a.dateKind !== 'on').sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    open.slice(1).forEach((a) => blocked.add(a.id))
  }
  return d.actions.filter((a) => isAvailable(a, ref) && !blocked.has(a.id))
}

/** Active projects whose review interval has elapsed (OmniFocus-style project review). */
export function projectsDueReview(d: Pick<Data, 'projects'>, now: Date = new Date()): Data['projects'] {
  return d.projects.filter((p) => {
    if (p.status !== 'active') return false
    const every = p.reviewEveryDays ?? 7
    const last = new Date(p.lastReviewedAt ?? p.createdAt).getTime()
    return now.getTime() - last >= every * 86_400_000
  })
}

/** The day view from the "Initial / Current View" sketch. */
export function dayView(d: Data, date: DateStr) {
  const t = today()
  const isToday = date === t
  const open = d.actions.filter(isOpen)
  const timeSpecific = open
    .filter((a) => a.dateKind === 'on' && a.date === date && a.time)
    .sort((a, b) => (a.time! < b.time! ? -1 : 1))
  const daySpecific = open.filter((a) => a.dateKind === 'on' && a.date === date && !a.time)
  const dueBy = open.filter((a) => a.dateKind === 'by' && a.date && (isToday ? a.date <= date : a.date === date))
  const startBy = open.filter((a) => a.dateKind === 'startBy' && a.date && (isToday ? a.date <= date : a.date === date))
  const doneToday = d.actions.filter((a) => a.doneAt && toDateStr(new Date(a.doneAt)) === date)
  const meetings = d.meetings.filter((m) => m.date === date).sort((a, b) => ((a.time ?? '') < (b.time ?? '') ? -1 : 1))
  const ticklers = d.ticklers.filter((x) => x.date === date)
  const specials = d.people.flatMap((p) =>
    p.specialDates.filter((s) => s.date === date.slice(5)).map((s) => ({ ...s, person: p })),
  )
  const waitingDue = d.waiting.filter((w) => !w.receivedAt && w.expectedBy === date)
  const projectsDue = d.projects.filter((p) => p.status === 'active' && p.dueDate === date)
  return { timeSpecific, daySpecific, dueBy, startBy, doneToday, meetings, ticklers, specials, waitingDue, projectsDue, note: d.dayNotes[date] ?? '' }
}

export function dayLoad(d: Data, date: DateStr): number {
  const v = dayView(d, date)
  return v.timeSpecific.length + v.daySpecific.length + v.meetings.length + v.ticklers.length + v.dueBy.filter((a) => a.date === date).length
}

const energyRank = { low: 0, med: 1, high: 2 } as const

export function sortActions(list: Action[], key: SortKey, d: Pick<Data, 'projects' | 'contexts'>): Action[] {
  const byTitle = (a: Action, b: Action) => a.title.localeCompare(b.title)
  const far = '9999-12-31'
  const pTitle = (id?: ID) => d.projects.find((p) => p.id === id)?.title ?? '￿'
  const arr = [...list]
  switch (key) {
    case 'due':
      return arr.sort((a, b) => (a.date ?? far).localeCompare(b.date ?? far) || byTitle(a, b))
    case 'priority':
      return arr.sort((a, b) => (a.priority ?? 9) - (b.priority ?? 9) || byTitle(a, b))
    case 'project':
      return arr.sort((a, b) => pTitle(a.projectId).localeCompare(pTitle(b.projectId)) || byTitle(a, b))
    case 'age':
      return arr.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    case 'energy':
      return arr.sort((a, b) => (energyRank[a.energy ?? 'med'] - energyRank[b.energy ?? 'med']) || byTitle(a, b))
    case 'time':
      return arr.sort((a, b) => (a.minutes ?? 999) - (b.minutes ?? 999) || byTitle(a, b))
    default: {
      const order = new Map(d.contexts.map((c, i) => [c.id, i]))
      return arr.sort((a, b) => (order.get(a.contextId ?? '') ?? 99) - (order.get(b.contextId ?? '') ?? 99) || byTitle(a, b))
    }
  }
}

// ---------------------------------------------------------------------------
// Global search ("Find": by keyword, person, project, area, date range)
// ---------------------------------------------------------------------------
export type HitKind = 'inbox' | 'action' | 'project' | 'waiting' | 'someday' | 'person' | 'meeting' | 'list' | 'area' | 'tickler' | 'comm' | 'note'
export interface Hit {
  kind: HitKind
  id: ID
  title: string
  sub?: string
  href: string
  date?: DateStr
  done?: boolean
  personIds?: ID[]
  projectId?: ID
  areaId?: ID
}

export function allHits(d: Data): Hit[] {
  const pName = (id?: ID) => d.projects.find((p) => p.id === id)?.title
  const hits: Hit[] = []
  d.inbox.forEach((i) => hits.push({ kind: 'inbox', id: i.id, title: i.text, sub: 'In-basket', href: '#/process', date: toDateStr(new Date(i.createdAt)) }))
  d.actions.forEach((a) => hits.push({ kind: 'action', id: a.id, title: a.title, sub: [pName(a.projectId), a.notes].filter(Boolean).join(' · ') || 'Next action', href: `#/action/${a.id}`, date: a.date, done: !!a.doneAt, personIds: a.personIds, projectId: a.projectId, areaId: a.areaId }))
  d.projects.forEach((p) => hits.push({ kind: 'project', id: p.id, title: p.title, sub: p.outcome || `Project · ${p.status}`, href: `#/projects/${p.id}`, date: p.dueDate, done: p.status === 'done', projectId: p.id, areaId: p.areaId, personIds: p.resourcePersonIds }))
  d.waiting.forEach((w) => hits.push({ kind: 'waiting', id: w.id, title: w.title, sub: `Waiting for ${d.people.find((p) => p.id === w.personId)?.name ?? ''}`, href: '#/waiting', date: w.expectedBy, done: !!w.receivedAt, personIds: w.personId ? [w.personId] : [], projectId: w.projectId, areaId: w.areaId }))
  d.someday.forEach((s) => hits.push({ kind: 'someday', id: s.id, title: s.title, sub: 'Someday / maybe', href: '#/someday', date: s.reviewDate, areaId: s.areaId }))
  d.people.forEach((p) => hits.push({ kind: 'person', id: p.id, title: p.name, sub: [p.email, p.interests].filter(Boolean).join(' · ') || 'Person', href: `#/people/${p.id}`, personIds: [p.id] }))
  d.meetings.forEach((m) => hits.push({ kind: 'meeting', id: m.id, title: m.title, sub: `Meeting · ${m.status}`, href: `#/meetings/${m.id}`, date: m.date, personIds: m.participantIds, projectId: m.projectId }))
  d.lists.forEach((l) => hits.push({ kind: 'list', id: l.id, title: l.title, sub: l.items.map((i) => i.text).join(' · '), href: `#/reference/${l.id}`, areaId: l.areaId }))
  d.areas.forEach((a) => hits.push({ kind: 'area', id: a.id, title: a.title, sub: a.goals || 'Area of focus', href: `#/areas/${a.id}`, areaId: a.id }))
  d.ticklers.forEach((t) => hits.push({ kind: 'tickler', id: t.id, title: t.title, sub: 'Tickler', href: '#/calendar', date: t.date, personIds: t.personIds }))
  d.comms.forEach((c) => hits.push({ kind: 'comm', id: c.id, title: c.subject, sub: c.body, href: '#/communicate', date: toDateStr(new Date(c.createdAt)), personIds: c.personId ? [c.personId] : [], projectId: c.projectId }))
  Object.entries(d.dayNotes).forEach(([date, text]) => hits.push({ kind: 'note', id: date, title: text, sub: `Day note`, href: `#/calendar/${date}`, date }))
  return hits
}

export interface FindFilter {
  q: string
  personId?: ID
  projectId?: ID
  areaId?: ID
  from?: DateStr
  to?: DateStr
  includeDone?: boolean
}

export function find(d: Data, f: FindFilter): Hit[] {
  const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean)
  return allHits(d).filter((h) => {
    if (!f.includeDone && h.done) return false
    if (f.personId && !h.personIds?.includes(f.personId)) return false
    if (f.projectId && h.projectId !== f.projectId) return false
    if (f.areaId && h.areaId !== f.areaId) return false
    if ((f.from || f.to) && !h.date) return false
    if (f.from && h.date! < f.from) return false
    if (f.to && h.date! > f.to) return false
    if (!terms.length) return true
    const hay = `${h.title} ${h.sub ?? ''}`.toLowerCase()
    return terms.every((t) => hay.includes(t))
  })
}

export const upcomingRange = (days: number, from: DateStr = today()) =>
  Array.from({ length: days }, (_, i) => addDays(from, i))
