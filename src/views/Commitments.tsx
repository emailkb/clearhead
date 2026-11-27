import { useState } from 'react'
import { Printer, ScrollText } from 'lucide-react'
import { useStore } from '../lib/store'
import { isAvailable, upcomingRange, dayView, sortActions } from '../lib/selectors'
import { fmtDate, fmtTime, relDate, today } from '../lib/dates'
import type { Action, ID } from '../lib/types'
import { Button, Card, Field, Hand, Input, PageHeader, Select, cx } from '../components/ui'

const SECTIONS = [
  { key: 'next', label: 'Next actions by context' },
  { key: 'calendar', label: 'Calendar' },
  { key: 'projects', label: 'Projects' },
  { key: 'waiting', label: 'Waiting for' },
  { key: 'agendas', label: 'Agendas by person' },
  { key: 'someday', label: 'Someday / maybe' },
  { key: 'areas', label: 'Areas & goals' },
] as const
type Key = (typeof SECTIONS)[number]['key']

/** Features sketch: "Generates complete hard-copy systems with up-to-the-second lists & data" +
 *  "Prints any views in any hard-copy format (by meeting, person, dates, project)". Also the "Current commitments" view set. */
export function Commitments() {
  const data = useStore()
  const [on, setOn] = useState<Record<Key, boolean>>({ next: true, calendar: true, projects: true, waiting: true, agendas: true, someday: false, areas: false })
  const [personId, setPersonId] = useState<ID>('')
  const [projectId, setProjectId] = useState<ID>('')
  const [areaId, setAreaId] = useState<ID>('')
  const [days, setDays] = useState(14)
  const [from, setFrom] = useState(today())

  const match = (x: { projectId?: ID; areaId?: ID; personIds?: ID[]; personId?: ID }) =>
    (!projectId || x.projectId === projectId) && (!areaId || x.areaId === areaId) &&
    (!personId || x.personIds?.includes(personId) || x.personId === personId)

  const actions = sortActions(data.actions.filter((a) => isAvailable(a) && match(a)), 'context', data)
  const byCtx = [...data.contexts, { id: '', name: 'No context', emoji: '·' }].map((c) => ({ c, items: actions.filter((a) => (a.contextId ?? '') === c.id || (!c.id && a.contextId && !data.contexts.some((x) => x.id === a.contextId))) })).filter((g) => g.items.length)
  const projects = data.projects.filter((p) => p.status === 'active' && (!projectId || p.id === projectId) && (!areaId || p.areaId === areaId) && (!personId || p.resourcePersonIds.includes(personId)))
  const waiting = data.waiting.filter((w) => !w.receivedAt && match(w))
  const people = data.people.filter((p) => (!personId || p.id === personId) && (p.agenda.some((a) => !a.done) || waiting.some((w) => w.personId === p.id)))
  const someday = data.someday.filter((s) => !areaId || s.areaId === areaId)
  const areas = data.areas.filter((a) => !areaId || a.id === areaId)
  const name = (id?: ID) => data.people.find((p) => p.id === id)?.name
  const pTitle = (id?: ID) => data.projects.find((p) => p.id === id)?.title
  const meta = (a: Action) => [pTitle(a.projectId), a.date && `${a.dateKind === 'by' ? 'due' : a.dateKind === 'startBy' ? 'start' : 'on'} ${fmtDate(a.date)}`, a.minutes && `${a.minutes}m`].filter(Boolean).join(' · ')
  const box = <span className="mt-[3px] inline-block size-3 shrink-0 rounded-[3px] border border-current opacity-60" />

  const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-2 border-b-2 border-ink/30 pb-1 text-[13px] font-bold uppercase tracking-[.1em] text-ink">{children}</h2>

  return (
    <>
      <PageHeader kicker="hard-copy system" title="Current Commitments" icon={<ScrollText size={26} />}
        subtitle="Everything you’ve committed to, on paper-ready pages. Cut it by person, project, area or dates — then print or save as PDF."
        actions={<Button variant="primary" aria-label="Print commitments" onClick={() => window.print()}><Printer size={16} />Print</Button>} />

      <Card className="mb-5 p-4 space-y-4 no-print">
        <div className="flex flex-wrap gap-1.5">
          {SECTIONS.map((s) => (
            <button key={s.key} onClick={() => setOn((o) => ({ ...o, [s.key]: !o[s.key] }))} className={cx('rounded-full border px-3 py-1 text-[13px] font-medium transition', on[s.key] ? 'border-ink bg-ink-soft text-ink' : 'border-line text-muted hover:text-fg')}>{on[s.key] ? '✓ ' : ''}{s.label}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Field label="Person"><Select value={personId} onChange={(e) => setPersonId(e.target.value)}><option value="">Everyone</option>{data.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field>
          <Field label="Project"><Select value={projectId} onChange={(e) => setProjectId(e.target.value)}><option value="">All</option>{data.projects.filter((p) => p.status === 'active').map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></Field>
          <Field label="Area"><Select value={areaId} onChange={(e) => setAreaId(e.target.value)}><option value="">All</option>{data.areas.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</Select></Field>
          <Field label="Calendar from"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value || today())} /></Field>
          <Field label="Days"><Select value={days} onChange={(e) => setDays(Number(e.target.value))}>{[1, 7, 14, 30].map((n) => <option key={n} value={n}>{n}</option>)}</Select></Field>
        </div>
      </Card>

      {/* The "paper" */}
      <article className="card mx-auto max-w-3xl rounded-lg border border-line bg-surface px-6 py-7 shadow-card sm:px-10 sm:py-9 print-full">
        <header className="mb-5 flex items-baseline justify-between gap-3 border-b border-line pb-3">
          <div>
            <div className="text-xl font-semibold tracking-tight">Current commitments</div>
            <div className="text-[12px] text-muted">
              {[name(personId), pTitle(projectId), data.areas.find((a) => a.id === areaId)?.title].filter(Boolean).join(' · ') || 'Complete system'}
            </div>
          </div>
          <Hand className="text-lg">as of {fmtDate(today(), { weekday: true, year: true })}, {new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Hand>
        </header>

        <div className="space-y-7 text-[13.5px] leading-relaxed">
          {on.calendar && (
            <section>
              <H>Calendar · {days === 1 ? fmtDate(from) : `${fmtDate(from)} – ${fmtDate(upcomingRange(days, from)[days - 1])}`}</H>
              {upcomingRange(days, from).map((d) => {
                const v = dayView(data, d)
                const items = [
                  ...v.meetings.filter((m) => (!projectId || m.projectId === projectId) && (!personId || m.participantIds.includes(personId))).map((m) => `${m.time ? fmtTime(m.time) + ' ' : ''}Meeting: ${m.title}`),
                  ...v.timeSpecific.filter(match).map((a) => `${fmtTime(a.time)} ${a.title}`),
                  ...v.daySpecific.filter(match).map((a) => a.title),
                  ...v.dueBy.filter((a) => a.date === d && match(a)).map((a) => `Due: ${a.title}`),
                  ...v.ticklers.map((t) => `Tickler: ${t.title}`),
                ]
                if (!items.length && !data.dayThemes[d]) return null
                return (
                  <div key={d} className="grid grid-cols-[7.5rem_1fr] gap-3 py-0.5">
                    <span className="whitespace-nowrap font-medium">{fmtDate(d, { weekday: true })}{data.dayThemes[d] && <span className="block font-hand text-base leading-none text-red">{data.dayThemes[d]}</span>}</span>
                    <span>{items.join(' · ') || '—'}</span>
                  </div>
                )
              })}
            </section>
          )}

          {on.next && (
            <section>
              <H>Next actions · {actions.length}</H>
              <div className="columns-1 gap-8 sm:columns-2">
                {byCtx.map(({ c, items }) => (
                  <div key={c.id || 'none'} className="mb-3 break-inside-avoid">
                    <div className="font-semibold">{c.emoji} {c.name}</div>
                    {items.map((a) => (
                      <div key={a.id} className="flex gap-2 py-0.5">{box}<span>{a.title}{meta(a) && <span className="text-muted"> — {meta(a)}</span>}</span></div>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )}

          {on.projects && (
            <section>
              <H>Projects · {projects.length}</H>
              {projects.map((p) => {
                const next = data.actions.find((a) => a.projectId === p.id && !a.doneAt)
                return (
                  <div key={p.id} className="flex gap-2 py-1 break-inside-avoid">
                    {box}
                    <span>
                      <b>{p.title}</b>{p.dueDate && <span className="text-muted"> — due {fmtDate(p.dueDate)}</span>}
                      <br /><span className={next ? 'text-muted' : 'text-red'}>Next: {next?.title ?? 'none defined'}</span>
                    </span>
                  </div>
                )
              })}
            </section>
          )}

          {on.waiting && (
            <section>
              <H>Waiting for · {waiting.length}</H>
              {waiting.map((w) => (
                <div key={w.id} className="flex gap-2 py-0.5">{box}<span>{w.title} <span className="text-muted">— {name(w.personId) ?? '?'}, since {fmtDate(w.delegatedAt.slice(0, 10))}{w.expectedBy && `, expected ${relDate(w.expectedBy)}`}</span></span></div>
              ))}
            </section>
          )}

          {on.agendas && (
            <section>
              <H>Agendas by person</H>
              <div className="columns-1 gap-8 sm:columns-2">
                {people.map((p) => (
                  <div key={p.id} className="mb-3 break-inside-avoid">
                    <div className="font-semibold">{p.name}</div>
                    {p.agenda.filter((a) => !a.done).map((a) => <div key={a.id} className="flex gap-2 py-0.5">{box}<span>{a.text}</span></div>)}
                    {waiting.filter((w) => w.personId === p.id).map((w) => <div key={w.id} className="flex gap-2 py-0.5 text-muted">{box}<span>Ask about: {w.title}</span></div>)}
                  </div>
                ))}
              </div>
            </section>
          )}

          {on.someday && (
            <section>
              <H>Someday / maybe · {someday.length}</H>
              <div className="columns-1 gap-8 sm:columns-2">{someday.map((s) => <div key={s.id} className="py-0.5">{s.inVision ? '★ ' : '· '}{s.title}</div>)}</div>
            </section>
          )}

          {on.areas && (
            <section>
              <H>Areas of focus & goals</H>
              {areas.map((a) => (
                <div key={a.id} className="py-1 break-inside-avoid">
                  <b style={{ color: a.color }}>{a.title}</b>
                  {a.goals && <div className="whitespace-pre-line text-muted">{a.goals}</div>}
                </div>
              ))}
            </section>
          )}
        </div>
      </article>
    </>
  )
}
