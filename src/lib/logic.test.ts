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
