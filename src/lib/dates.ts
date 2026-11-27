import type { DateStr, Unit } from './types'

const pad = (n: number) => String(n).padStart(2, '0')

/** Local-date string (not UTC) so "today" matches the user's wall clock. */
export function toDateStr(d: Date): DateStr {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseDate(s: DateStr): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const today = (): DateStr => toDateStr(new Date())

export function addDays(s: DateStr, n: number): DateStr {
  const d = parseDate(s)
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

export function addUnit(s: DateStr, u: Unit, sign = 1): DateStr {
  const d = parseDate(s)
  const n = u.n * sign
  if (u.unit === 'day') d.setDate(d.getDate() + n)
  else if (u.unit === 'week') d.setDate(d.getDate() + n * 7)
  else if (u.unit === 'month') d.setMonth(d.getMonth() + n)
  else d.setFullYear(d.getFullYear() + n)
  return toDateStr(d)
}

export function diffDays(a: DateStr, b: DateStr): number {
  return Math.round((parseDate(a).getTime() - parseDate(b).getTime()) / 86_400_000)
}

export function startOfWeek(s: DateStr, weekStartsOn = 1): DateStr {
  const d = parseDate(s)
  const delta = (d.getDay() - weekStartsOn + 7) % 7
  return addDays(s, -delta)
}

export function weekDays(s: DateStr, weekStartsOn = 1): DateStr[] {
  const start = startOfWeek(s, weekStartsOn)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const dow = (s: DateStr) => DOW[parseDate(s).getDay()]
export const dayNum = (s: DateStr) => parseDate(s).getDate()

export function fmtDate(s: DateStr, opts: { weekday?: boolean; year?: boolean } = {}): string {
  const d = parseDate(s)
  const base = `${MON[d.getMonth()]} ${d.getDate()}`
  const y = opts.year || d.getFullYear() !== new Date().getFullYear() ? `, ${d.getFullYear()}` : ''
  return (opts.weekday ? `${DOW[d.getDay()]}, ` : '') + base + y
}

/** Human relative label: Today / Tomorrow / Yesterday / in 3d / 2d ago / Mar 4. */
export function relDate(s: DateStr, ref: DateStr = today()): string {
  const n = diffDays(s, ref)
  if (n === 0) return 'Today'
  if (n === 1) return 'Tomorrow'
  if (n === -1) return 'Yesterday'
  if (n > 1 && n < 7) return dow(s)
  if (n < 0 && n > -14) return `${-n}d ago`
  return fmtDate(s)
}

export function fmtTime(t?: string): string {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  const ampm = h >= 12 ? 'pm' : 'am'
  const hh = h % 12 || 12
  return m ? `${hh}:${pad(m)}${ampm}` : `${hh}${ampm}`
}

export function ageLabel(iso: string): string {
  const days = diffDays(today(), toDateStr(new Date(iso)))
  if (days <= 0) return 'today'
  if (days < 7) return `${days}d`
  if (days < 60) return `${Math.floor(days / 7)}w`
  return `${Math.floor(days / 30)}mo`
}

export const unitLabel = (u: Unit) => `${u.n} ${u.unit}${u.n === 1 ? '' : 's'}`
