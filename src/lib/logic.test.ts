import { describe, expect, it } from 'vitest'
import { addDays, addUnit, diffDays, relDate, weekDays } from './dates'
import { emptyData, evaluateTickler, rulesFor, sampleData } from './store'
import { dayView, find, missedCalendar, projectsWithoutNext, sortActions } from './selectors'
import type { Action, Tickler } from './types'

const REF = '2026-03-15' // a Sunday

describe('dates', () => {
  it('adds days and units across month boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addUnit('2026-01-15', { n: 1, unit: 'month' })).toBe('2026-02-15')
    expect(addUnit('2026-03-15', { n: 2, unit: 'week' }, -1)).toBe('2026-03-01')
    expect(diffDays('2026-03-20', REF)).toBe(5)
  })
  it('weeks start on Monday', () => {
    const w = weekDays(REF)
    expect(w[0]).toBe('2026-03-09')
    expect(w[6]).toBe(REF)
  })
  it('relative labels', () => {
    expect(relDate(REF, REF)).toBe('Today')
    expect(relDate(addDays(REF, 1), REF)).toBe('Tomorrow')
    expect(relDate(addDays(REF, -3), REF)).toBe('3d ago')
  })
})

describe('tickler', () => {
  const base: Tickler = { id: 't', title: 'Renew', date: REF, personIds: [], createdAt: '' }
  it('surfaces on the date, once', () => {
    expect(evaluateTickler(base, REF)).toEqual({ date: REF, surface: true })
    expect(evaluateTickler({ ...base, surfacedFor: REF }, REF).surface).toBe(false)
  })
  it('surfaces early with notify-ahead', () => {
    const t = { ...base, date: addDays(REF, 10), notifyAhead: { n: 2, unit: 'week' as const } }
    expect(evaluateTickler(t, REF).surface).toBe(true)
    expect(evaluateTickler({ ...t, notifyAhead: { n: 3, unit: 'day' as const } }, REF).surface).toBe(false)
  })
  it('rolls a recurring tickler forward after it was surfaced', () => {
    const t = { ...base, date: '2026-02-15', recur: { n: 1, unit: 'month' as const }, surfacedFor: '2026-02-15' }
    // latest occurrence on/before REF is 2026-03-15 (not yet surfaced) → surface it
    expect(evaluateTickler(t, REF)).toEqual({ date: REF, surface: true })
    // once surfaced and in the past, move to the next one
    expect(evaluateTickler({ ...t, date: REF, surfacedFor: REF }, addDays(REF, 1))).toEqual({ date: '2026-04-15', surface: false })
  })
  it('collapses many missed occurrences into a single notice', () => {
    const t = { ...base, date: '2025-01-01', recur: { n: 1, unit: 'day' as const } }
    expect(evaluateTickler(t, REF)).toEqual({ date: REF, surface: true })
  })
})

describe('rules', () => {
  const a: Action = { id: 'a', title: 'AA flight to PHL', dateKind: 'on', date: REF, personIds: [], createdAt: '' }
  const rule = { id: 'r', enabled: true, match: 'flight', createTitle: 'Request upgrade', offsetDays: -3, dateKind: 'on' as const }
  it('creates follow-up actions for matching dated actions', () => {
    const out = rulesFor(a, [rule])
    expect(out).toHaveLength(1)
    expect(out[0].date).toBe(addDays(REF, -3))
    expect(out[0].ruleId).toBe('r')
  })
  it('ignores undated, disabled, non-matching, and rule-generated actions', () => {
    expect(rulesFor({ ...a, dateKind: 'asap', date: undefined }, [rule])).toHaveLength(0)
    expect(rulesFor(a, [{ ...rule, enabled: false }])).toHaveLength(0)
    expect(rulesFor({ ...a, title: 'Train to PHL' }, [rule])).toHaveLength(0)
    expect(rulesFor({ ...a, ruleId: 'r' }, [rule])).toHaveLength(0) // no infinite chains
  })
})

describe('selectors', () => {
  it('flags projects with no next action', () => {
    const d = emptyData()
    d.projects = [{ id: 'p', title: 'P', status: 'active', createdAt: '', components: [], resourcePersonIds: [] }]
    expect(projectsWithoutNext(d)).toHaveLength(1)
    d.actions = [{ id: 'x', title: 'Do', projectId: 'p', dateKind: 'asap', personIds: [], createdAt: '' }]
    expect(projectsWithoutNext(d)).toHaveLength(0)
  })
  it('detects missed calendar items', () => {
    const d = emptyData()
    d.actions = [
      { id: '1', title: 'old', dateKind: 'on', date: addDays(REF, -1), personIds: [], createdAt: '' },
      { id: '2', title: 'done', dateKind: 'on', date: addDays(REF, -1), personIds: [], createdAt: '', doneAt: 'x' },
      { id: '3', title: 'deadline', dateKind: 'by', date: addDays(REF, -1), personIds: [], createdAt: '' },
    ]
    expect(missedCalendar(d, REF).map((a) => a.id)).toEqual(['1'])
  })
  it('builds the day view buckets', () => {
    const d = sampleData()
    const today = new Date()
    const t = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    const v = dayView(d, t)
    expect(v.timeSpecific.map((a) => a.title)).toContain('Design review with Maya')
    expect(v.startBy.map((a) => a.title)).toContain('Renew passport application')
    expect(v.note).toMatch(/Office closes early/)
  })
  it('finds by keyword and person', () => {
    const d = sampleData()
    const maya = d.people.find((p) => p.name.startsWith('Maya'))!
    expect(find(d, { q: 'onboarding' }).some((h) => h.kind === 'project')).toBe(true)
    expect(find(d, { q: '', personId: maya.id }).every((h) => h.personIds?.includes(maya.id))).toBe(true)
  })
  it('sorts by priority then title', () => {
    const d = emptyData()
    const mk = (title: string, priority?: 1 | 2 | 3): Action => ({ id: title, title, priority, dateKind: 'asap', personIds: [], createdAt: '' })
    expect(sortActions([mk('b'), mk('a', 2), mk('c', 1)], 'priority', d).map((a) => a.title)).toEqual(['c', 'a', 'b'])
  })
})

import { dueAlarms, sharedText, sortRows, tableRows } from './extras'

describe('alarms', () => {
  const d = emptyData()
  d.actions = [
    { id: 'a', title: 'Call', dateKind: 'on', date: '2026-03-15', time: '14:00', personIds: [], createdAt: '' },
    { id: 'b', title: 'Done one', dateKind: 'on', date: '2026-03-15', time: '14:00', personIds: [], createdAt: '', doneAt: 'x' },
  ]
  const at = (h: number, m: number) => new Date(2026, 2, 15, h, m)
  it('fires within the lead window, once', () => {
    expect(dueAlarms(d, at(13, 40), 10, new Set())).toHaveLength(0)
    const fired = dueAlarms(d, at(13, 52), 10, new Set())
    expect(fired.map((x) => x.title)).toEqual(['Call'])
    expect(dueAlarms(d, at(13, 55), 10, new Set([fired[0].key]))).toHaveLength(0)
  })
  it('stops after the item is well past', () => {
    expect(dueAlarms(d, at(14, 30), 10, new Set())).toHaveLength(0)
  })
})

describe('share target', () => {
  it('joins title, text and url without repeating', () => {
    expect(sharedText('?title=Article&url=https%3A%2F%2Fx.io')).toBe('Article — https://x.io')
    expect(sharedText('text=Read%20https%3A%2F%2Fx.io&url=https%3A%2F%2Fx.io')).toBe('Read https://x.io')
    expect(sharedText('?foo=1')).toBeNull()
  })
})

describe('table rows', () => {
  it('merges actions and delegated items, empties sort last', () => {
    const d = emptyData()
    d.people = [{ id: 'p', name: 'Sam', agenda: [], specialDates: [], createdAt: '' }]
    d.actions = [{ id: 'a', title: 'Mine', dateKind: 'asap', personIds: [], createdAt: '2026-03-01T10:00:00Z' }]
    d.waiting = [{ id: 'w', title: 'Theirs', personId: 'p', delegatedAt: '2026-03-02T10:00:00Z', expectedBy: '2026-03-09' }]
    const rows = tableRows(d, false)
    expect(rows.find((r) => r.kind === 'waiting')?.who).toBe('Sam')
    const sorted = sortRows(rows, 'due', -1, (r, k) => (k === 'due' ? r.due ?? '' : ''))
    expect(sorted.map((r) => r.id)).toEqual(['w', 'a'])
  })
})

import { parseHash, toHash } from './router'

describe('router', () => {
  it('uses plain #name hashes and still reads legacy #/paths', () => {
    expect(toHash('/')).toBe('#today')
    expect(toHash('/projects/ab-12')).toBe('#projects-ab-12')
    expect(toHash('#/find?q=x')).toBe('#find')
    expect(parseHash('#projects-ab-12')).toEqual(['projects', 'ab-12'])
    expect(parseHash('#calendar-2026-03-15')).toEqual(['calendar', '2026-03-15'])
    expect(parseHash('#/people/x?y=1')).toEqual(['people', 'x'])
    expect(parseHash('')).toEqual([])
    expect(parseHash('#today')).toEqual([])
  })
})

import { parseQuickAdd } from './nlp'
import { nextRepeat, DEFAULT_CONTEXTS } from './store'
import { available, daysSinceBackup, projectsDueReview } from './selectors'

describe('quick add parser', () => {
  const projects = [{ id: 'p1', title: 'Team offsite planned', status: 'active' as const }]
  const parse = (s: string) => parseQuickAdd(s, { contexts: DEFAULT_CONTEXTS, projects, ref: REF })
  it('reads context, project, priority, minutes, date and time', () => {
    const r = parse('Call Sam re budget tomorrow 3pm @calls #offsite p1 15m')
    expect(r.title).toBe('Call Sam re budget')
    expect(r.contextId).toBe('ctx-calls')
    expect(r.projectId).toBe('p1')
    expect(r.priority).toBe(1)
    expect(r.minutes).toBe(15)
    expect(r).toMatchObject({ dateKind: 'on', date: addDays(REF, 1), time: '15:00' })
  })
  it('uses due / start keywords and treats a bare date as "start by"', () => {
    expect(parse('File taxes due fri')).toMatchObject({ title: 'File taxes', dateKind: 'by', date: '2026-03-20' })
    expect(parse('Draft deck start mon')).toMatchObject({ dateKind: 'startBy', date: '2026-03-16' })
    expect(parse('Water plants in 3 days')).toMatchObject({ title: 'Water plants', dateKind: 'startBy', date: '2026-03-18' })
  })
  it('reads repeats', () => {
    expect(parse('Weekly report every week').repeat).toEqual({ n: 1, unit: 'week', from: 'completion' })
    expect(parse('Pay rent every 1 months').repeat).toEqual({ n: 1, unit: 'month', from: 'completion' })
    expect(parse('Team sync every tuesday')).toMatchObject({ repeat: { n: 1, unit: 'week', from: 'schedule' }, date: '2026-03-17' })
  })
  it('leaves unknown tags and plain words alone', () => {
    const r = parse('Email @nobody about #nothing on the 3 options')
    expect(r.title).toBe('Email @nobody about #nothing on the 3 options')
    expect(r.dateKind).toBe('asap')
  })
})

describe('repeating actions', () => {
  const base = { id: 'a', title: 'Run', personIds: [], createdAt: '' }
  it('counts from completion by default', () => {
    const n = nextRepeat({ ...base, dateKind: 'on', date: '2026-03-01', repeat: { n: 1, unit: 'week', from: 'completion' } }, REF)
    expect(n?.date).toBe('2026-03-22')
    expect(n?.id).not.toBe('a')
  })
  it('schedule-based repeats skip past cycles', () => {
    const n = nextRepeat({ ...base, dateKind: 'on', date: '2026-03-01', repeat: { n: 1, unit: 'week', from: 'schedule' } }, REF)
    expect(n?.date).toBe('2026-03-22') // 03-08, 03-15 are not after REF; 03-22 is
  })
  it('undated repeats get a defer date', () => {
    const n = nextRepeat({ ...base, dateKind: 'asap', repeat: { n: 3, unit: 'day', from: 'completion' } }, REF)
    expect(n).toMatchObject({ deferUntil: '2026-03-18', dateKind: 'asap' })
  })
})

describe('availability', () => {
  it('hides deferred actions and all but the first in sequential projects', () => {
    const d = emptyData()
    d.projects = [{ id: 'p', title: 'P', status: 'active', createdAt: '2026-01-01T00:00:00Z', components: [], resourcePersonIds: [], sequential: true }]
    const mk = (id: string, createdAt: string, extra = {}) => ({ id, title: id, dateKind: 'asap' as const, personIds: [], createdAt, ...extra })
    d.actions = [mk('second', '2026-01-02'), mk('first', '2026-01-01', { projectId: 'p' }), mk('later', '2026-01-03', { projectId: 'p' }), mk('deferred', '2026-01-01', { deferUntil: addDays(REF, 2) })]
    d.actions[0].projectId = 'p'
    expect(available(d, REF).map((a) => a.id)).toEqual(['first'])
  })
  it('hides actions of someday, done and dropped projects', () => {
    const d = emptyData()
    const proj = (id: string, status: 'active' | 'someday' | 'done' | 'dropped') => ({ id, title: id, status, createdAt: '2026-01-01T00:00:00Z', components: [], resourcePersonIds: [] })
    d.projects = [proj('act', 'active'), proj('some', 'someday'), proj('done', 'done'), proj('drop', 'dropped')]
    const mk = (id: string, projectId?: string) => ({ id, title: id, dateKind: 'asap' as const, personIds: [], createdAt: '2026-01-01', projectId })
    d.actions = [mk('a', 'act'), mk('s', 'some'), mk('d', 'done'), mk('x', 'drop'), mk('loose'), mk('orphan', 'deleted-project')]
    expect(available(d, REF).map((a) => a.id)).toEqual(['a', 'loose', 'orphan'])
  })
  it('flags projects due for review', () => {
    const d = emptyData()
    d.projects = [
      { id: 'old', title: 'Old', status: 'active', createdAt: '2026-01-01T00:00:00Z', components: [], resourcePersonIds: [] },
      { id: 'fresh', title: 'Fresh', status: 'active', createdAt: '2026-01-01T00:00:00Z', components: [], resourcePersonIds: [], lastReviewedAt: '2026-03-14T00:00:00Z' },
    ]
    expect(projectsDueReview(d, new Date('2026-03-15T12:00:00Z')).map((p) => p.id)).toEqual(['old'])
  })
})

describe('backup reminder', () => {
  const now = new Date('2026-03-20T12:00:00')
  it('counts from the last export, else from the oldest record, and ignores sample or empty data', () => {
    const d = emptyData()
    expect(daysSinceBackup(d, now)).toBeNull()
    d.actions = [{ id: 'a', title: 'a', dateKind: 'asap', personIds: [], createdAt: '2026-03-10T09:00:00' }]
    expect(daysSinceBackup(d, now)).toBe(10)
    d.settings.lastExportAt = '2026-03-18T09:00:00'
    expect(daysSinceBackup(d, now)).toBe(2)
    d.settings.sample = true
    expect(daysSinceBackup(d, now)).toBeNull()
  })
})
