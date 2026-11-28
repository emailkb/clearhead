import type { Context, DateKind, DateStr, ID, Project, Repeat, Unit } from './types'
import { addDays, addUnit, parseDate, toDateStr } from './dates'

/**
 * Natural-language quick add, in the spirit of Todoist's Quick Add:
 *
 *   Call Sam re budget tomorrow 3pm @calls #offsite p1 15m every week
 *
 * - `@ctx`      context whose name starts with ctx (`@calls`, `@read`)
 * - `#proj`     active project whose title contains proj (`#offsite`, `#kitchen`)
 * - `p1`–`p3`   priority (also `!1`–`!3`)
 * - `15m` `1h`  minutes needed
 * - dates       today · tonight · tomorrow · mon…sun · next fri · in 3 days · next week · 2026-12-01 · 12/1
 * - `due …`     deadline (Due by) · `start …` start date · `on …` calendar (Only on)
 *               A bare date with a time goes on the calendar; a bare date without a time means "start by".
 * - times       3pm · 3:30pm · 15:00 (optionally after "at")
 * - repeats     daily · weekly · monthly · yearly · every day|week|month|year · every 2 weeks · every monday
 *
 * Anything not recognised stays in the title. Unknown `@`/`#` words also stay in the title.
 */
export interface Parsed {
  title: string
  contextId?: ID
  projectId?: ID
  priority?: 1 | 2 | 3
  minutes?: number
  dateKind: DateKind
  date?: DateStr
  time?: string
  repeat?: Repeat
  /** Human-readable chips for what was recognised. */
  chips: { kind: 'context' | 'project' | 'priority' | 'time' | 'date' | 'repeat' | 'minutes'; label: string }[]
}

const DOW = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const dowIndex = (w: string) => DOW.findIndex((d) => w.length >= 3 && d.startsWith(w))
const UNITS: Record<string, Unit['unit']> = { day: 'day', days: 'day', week: 'week', weeks: 'week', month: 'month', months: 'month', year: 'year', years: 'year' }

/** The coming weekday `idx` (never today). "next fri" uses the same rule: the coming Friday. */
function nextDow(ref: DateStr, idx: number): DateStr {
  const cur = parseDate(ref).getDay()
  const delta = (idx - cur + 7) % 7 || 7
  return addDays(ref, delta)
}

function parseTime(w: string): string | undefined {
  const m = w.match(/^(\d{1,2})(?::(\d{2}))?(am|pm)?$/i)
  if (!m) return undefined
  let h = Number(m[1])
  const min = Number(m[2] ?? 0)
  const ap = m[3]?.toLowerCase()
  if (!ap && m[2] === undefined) return undefined // bare number is not a time
  if (ap === 'pm' && h < 12) h += 12
  if (ap === 'am' && h === 12) h = 0
  if (h > 23 || min > 59) return undefined
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

/** Try to read a date starting at words[i]. Returns the date and how many words it used. */
function parseDateAt(words: string[], i: number, ref: DateStr): { date: DateStr; used: number } | null {
  const w = words[i]?.toLowerCase()
  if (!w) return null
  if (w === 'today' || w === 'tonight') return { date: ref, used: 1 }
  if (w === 'tomorrow' || w === 'tmr' || w === 'tmrw') return { date: addDays(ref, 1), used: 1 }
  if (w === 'next' && words[i + 1]) {
    const n = words[i + 1].toLowerCase()
    if (n === 'week') return { date: nextDow(ref, 1), used: 2 }
    if (n === 'month') { const d = parseDate(ref); return { date: toDateStr(new Date(d.getFullYear(), d.getMonth() + 1, 1)), used: 2 } }
    const di = dowIndex(n)
    if (di >= 0) return { date: nextDow(ref, di), used: 2 }
  }
  if (w === 'in' && words[i + 1] && words[i + 2]) {
    const n = Number(words[i + 1])
    const u = UNITS[words[i + 2].toLowerCase()]
    if (n > 0 && u) return { date: addUnit(ref, { n, unit: u }), used: 3 }
  }
  const di = dowIndex(w)
  if (di >= 0 && DOW[di].startsWith(w)) return { date: nextDow(ref, di), used: 1 }
  if (/^\d{4}-\d{2}-\d{2}$/.test(w)) return { date: w, used: 1 }
  const md = w.match(/^(\d{1,2})\/(\d{1,2})$/)
  if (md) {
    const y = parseDate(ref).getFullYear()
    let d = toDateStr(new Date(y, Number(md[1]) - 1, Number(md[2])))
    if (d < ref) d = toDateStr(new Date(y + 1, Number(md[1]) - 1, Number(md[2])))
    return { date: d, used: 1 }
  }
  return null
}

export function parseQuickAdd(input: string, opts: { contexts: Context[]; projects: Pick<Project, 'id' | 'title' | 'status'>[]; ref: DateStr }): Parsed {
  const words = input.trim().split(/\s+/).filter(Boolean)
  const keep: string[] = []
  const out: Parsed = { title: '', dateKind: 'asap', chips: [] }
  let kind: DateKind | undefined

  for (let i = 0; i < words.length; i++) {
    const raw = words[i]
    const w = raw.toLowerCase()

    if (raw.startsWith('@') && raw.length > 1 && !out.contextId) {
      const q = w.slice(1).replace(/[^a-z0-9]/g, '')
      const c = opts.contexts.find((x) => x.name.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(q))
      if (c) { out.contextId = c.id; out.chips.push({ kind: 'context', label: `${c.emoji} ${c.name}` }); continue }
    }
    if (raw.startsWith('#') && raw.length > 1 && !out.projectId) {
      const q = w.slice(1)
      const p = opts.projects.find((x) => x.status === 'active' && x.title.toLowerCase().includes(q))
      if (p) { out.projectId = p.id; out.chips.push({ kind: 'project', label: p.title }); continue }
    }
    const pr = w.match(/^(?:p|!)([123])$/)
    if (pr && !out.priority) { out.priority = Number(pr[1]) as 1 | 2 | 3; out.chips.push({ kind: 'priority', label: `P${pr[1]}` }); continue }
    const mins = w.match(/^(\d+)(m|min|mins|h|hr|hrs)$/)
    if (mins && !out.minutes) {
      out.minutes = Number(mins[1]) * (mins[2].startsWith('h') ? 60 : 1)
      out.chips.push({ kind: 'minutes', label: `${out.minutes} min` }); continue
    }
    // repeats
    const simple: Record<string, Unit['unit']> = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year', annually: 'year' }
    if (simple[w] && !out.repeat) { out.repeat = { n: 1, unit: simple[w], from: 'completion' }; out.chips.push({ kind: 'repeat', label: `every ${simple[w]}` }); continue }
    if (w === 'every' && words[i + 1] && !out.repeat) {
      const a = words[i + 1].toLowerCase()
      const n = Number(a)
      if (n > 0 && words[i + 2] && UNITS[words[i + 2].toLowerCase()]) {
        out.repeat = { n, unit: UNITS[words[i + 2].toLowerCase()], from: 'completion' }
        out.chips.push({ kind: 'repeat', label: `every ${n} ${out.repeat.unit}s` }); i += 2; continue
      }
      if (UNITS[a]) { out.repeat = { n: 1, unit: UNITS[a], from: 'completion' }; out.chips.push({ kind: 'repeat', label: `every ${UNITS[a]}` }); i += 1; continue }
      const di = dowIndex(a)
      if (di >= 0) {
        out.repeat = { n: 1, unit: 'week', from: 'schedule' }
        if (!out.date) out.date = nextDow(opts.ref, di)
        out.chips.push({ kind: 'repeat', label: `every ${DOW[di][0].toUpperCase() + DOW[di].slice(1)}` }); i += 1; continue
      }
    }
    // keyworded dates: due / by / start / on
    if ((w === 'due' || w === 'by' || w === 'start' || w === 'on') && !out.date) {
      const d = parseDateAt(words, i + 1, opts.ref)
      if (d) { out.date = d.date; kind = w === 'start' ? 'startBy' : w === 'on' ? 'on' : 'by'; i += d.used; continue }
    }
    if (w === 'at' && words[i + 1] && !out.time) {
      const t = parseTime(words[i + 1])
      if (t) { out.time = t; i += 1; continue }
    }
    const t = parseTime(w)
    if (t && !out.time) { out.time = t; continue }
    if (!out.date) {
      const d = parseDateAt(words, i, opts.ref)
      if (d) { out.date = d.date; i += d.used - 1; continue }
    }
    keep.push(raw)
  }

  if (out.time && !out.date) out.date = opts.ref
  if (out.date) out.dateKind = kind ?? (out.time ? 'on' : 'startBy')
  if (out.dateKind !== 'on') delete out.time
  if (out.date) {
    const label = { on: 'On', by: 'Due', startBy: 'Start', asap: '' }[out.dateKind]
    out.chips.push({ kind: 'date', label: `${label} ${out.date}${out.time ? ' ' + out.time : ''}` })
  }
  out.title = keep.join(' ').replace(/\s+/g, ' ').trim()
  return out
}
