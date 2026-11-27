import type { Data, DateStr, ID } from './types'
import { toDateStr } from './dates'

// ---------------------------------------------------------------------------
// Alarms — time-specific calendar actions and meetings, N minutes ahead.
// ---------------------------------------------------------------------------
export interface Alarm { key: string; title: string; time: string; href: string }

export function dueAlarms(d: Pick<Data, 'actions' | 'meetings'>, now: Date, leadMin: number, fired: Set<string>): Alarm[] {
  const date = toDateStr(now)
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
  // Fire inside [start - lead, start + 15min] so a reopened tab still warns about something just starting.
  const inWindow = (t: string) => nowMin >= toMin(t) - leadMin && nowMin <= toMin(t) + 15
  const out: Alarm[] = []
  for (const a of d.actions) {
    if (a.doneAt || a.dateKind !== 'on' || a.date !== date || !a.time) continue
    const key = `a:${a.id}:${date}:${a.time}`
    if (!fired.has(key) && inWindow(a.time)) out.push({ key, title: a.title, time: a.time, href: '#/' })
  }
  for (const m of d.meetings) {
    if (m.status !== 'upcoming' || m.date !== date || !m.time) continue
    const key = `m:${m.id}:${date}:${m.time}`
    if (!fired.has(key) && inWindow(m.time)) out.push({ key, title: m.title, time: m.time, href: `#/meetings/${m.id}` })
  }
  return out
}

// ---------------------------------------------------------------------------
// "Tag anything → in-basket": Web Share Target (?title&text&url) and bookmarklet (#/capture?text=)
// ---------------------------------------------------------------------------
export function sharedText(query: string): string | null {
  const p = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query)
  const title = p.get('title')?.trim()
  const text = p.get('text')?.trim()
  const url = p.get('url')?.trim()
  // Some platforms put the URL inside `text`; avoid repeating it.
  const parts = [title, text, url && !text?.includes(url) ? url : undefined].filter(Boolean) as string[]
  return parts.length ? parts.join(' — ') : null
}

// ---------------------------------------------------------------------------
// Table view (grid sketch): entry date · outcome/activity · project · focus area ·
// expected by (whom) · due · must be started by · done
// ---------------------------------------------------------------------------
export interface TableRow {
  kind: 'action' | 'waiting'
  id: ID
  entered: DateStr
  title: string
  projectId?: ID
  areaId?: ID
  /** Person name when delegated; undefined = me. */
  who?: string
  delegatedOn?: DateStr
  due?: DateStr
  dueKind?: 'on' | 'by' | 'expected'
  time?: string
  startBy?: DateStr
  done?: DateStr
}

export function tableRows(d: Pick<Data, 'actions' | 'waiting' | 'people'>, includeDone: boolean): TableRow[] {
  const name = (id?: ID) => d.people.find((p) => p.id === id)?.name
  const rows: TableRow[] = []
  for (const a of d.actions) {
    if (a.doneAt && !includeDone) continue
    rows.push({
      kind: 'action', id: a.id, entered: toDateStr(new Date(a.createdAt)), title: a.title, projectId: a.projectId, areaId: a.areaId,
      due: a.dateKind === 'on' || a.dateKind === 'by' ? a.date : undefined, dueKind: a.dateKind === 'on' ? 'on' : a.dateKind === 'by' ? 'by' : undefined,
      time: a.time, startBy: a.dateKind === 'startBy' ? a.date : undefined, done: a.doneAt ? toDateStr(new Date(a.doneAt)) : undefined,
    })
  }
  for (const w of d.waiting) {
    if (w.receivedAt && !includeDone) continue
    rows.push({
      kind: 'waiting', id: w.id, entered: toDateStr(new Date(w.delegatedAt)), title: w.title, projectId: w.projectId, areaId: w.areaId,
      who: name(w.personId) ?? 'someone', delegatedOn: toDateStr(new Date(w.delegatedAt)), due: w.expectedBy, dueKind: w.expectedBy ? 'expected' : undefined,
      done: w.receivedAt ? toDateStr(new Date(w.receivedAt)) : undefined,
    })
  }
  return rows
}

export type TableSort = 'entered' | 'title' | 'project' | 'area' | 'who' | 'due' | 'startBy' | 'done'

export function sortRows(rows: TableRow[], key: TableSort, dir: 1 | -1, label: (r: TableRow, k: TableSort) => string): TableRow[] {
  return [...rows].sort((a, b) => {
    const x = label(a, key), y = label(b, key)
    if (!x && y) return 1 // empties last regardless of direction
    if (x && !y) return -1
    return dir * x.localeCompare(y) || a.title.localeCompare(b.title)
  })
}
