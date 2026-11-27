import { useState } from 'react'
import { ArrowLeft, Download, Inbox, Plus, Presentation, Printer, Trash2, X } from 'lucide-react'
import { store, uid, useStore } from '../lib/store'
import { go, useRoute } from '../lib/router'
import { fmtDate, fmtTime, relDate, today } from '../lib/dates'
import type { AgendaKind, Meeting, MeetingTopic, MeetingType } from '../lib/types'
import { PeoplePicker, ProjectSelect } from '../components/ActionForm'
import { Avatar } from './People'
import { Button, Card, Chip, Empty, Hand, IconButton, InlineEdit, Input, PageHeader, Segmented, Select, Textarea, cx } from '../components/ui'

const TYPES: MeetingType[] = ['staff', 'project', 'committee', 'sales', 'one-on-one', 'other']
const AGENDA: { kind: AgendaKind; label: string; tone: string }[] = [
  { kind: 'give', label: 'Info to give', tone: 'text-ink' },
  { kind: 'get', label: 'Info to get', tone: 'text-green' },
  { kind: 'explore', label: 'Options to explore', tone: 'text-amber' },
  { kind: 'decide', label: 'Choices to make', tone: 'text-red' },
]

export function Meetings() {
  const [, id] = useRoute()
  return id ? <MeetingDetail id={id} /> : <MeetingList />
}

function MeetingList() {
  const meetings = useStore((s) => s.meetings)
  const people = useStore((s) => s.people)
  const [tab, setTab] = useState<'upcoming' | 'occurred'>('upcoming')
  const list = meetings.filter((m) => m.status === tab).sort((a, b) => (tab === 'upcoming' ? 1 : -1) * (a.date ?? '9999').localeCompare(b.date ?? '9999'))
  const create = () => { const m = store().newMeeting({ title: 'New meeting', date: today() }); go(`/meetings/${m.id}`) }
  return (
    <>
      <PageHeader kicker="connect" title="Meetings" icon={<Presentation size={26} />} subtitle="Prepare agendas before, capture decisions and actions after — and send them straight to your in-basket."
        actions={<Button variant="primary" onClick={create}><Plus size={16} />New meeting</Button>} />
      <Segmented className="mb-5" value={tab} onChange={setTab} options={[{ value: 'upcoming', label: 'Upcoming' }, { value: 'occurred', label: 'Occurred' }]} />
      {list.length === 0 ? <Empty note="calendar’s clear" title={`No ${tab} meetings.`}><Button variant="primary" onClick={create}><Plus size={16} />New meeting</Button></Empty> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((m) => (
            <a key={m.id} href={`#/meetings/${m.id}`} className="card rounded-2xl border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{m.title}</div>
                  <div className="mt-0.5 text-[13px] text-muted">{m.date ? `${fmtDate(m.date, { weekday: true })} · ${relDate(m.date)}` : 'No date'}{m.time && ` · ${fmtTime(m.time)}`}</div>
                </div>
                <Chip tone="ink">{m.type}</Chip>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex -space-x-2">{m.participantIds.slice(0, 5).map((id) => { const p = people.find((x) => x.id === id); return p ? <span key={id} className="rounded-2xl ring-2 ring-surface"><Avatar name={p.name} size={28} /></span> : null })}</div>
                <span className="text-xs text-muted">{m.agenda.length} agenda · {m.topics.length} topics</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </>
  )
}

function MeetingDetail({ id }: { id: string }) {
  const data = useStore()
  const m = data.meetings.find((x) => x.id === id)
  const [drafts, setDrafts] = useState<Record<AgendaKind, string>>({ give: '', get: '', explore: '', decide: '' })
  if (!m) return <Empty title="Meeting not found."><Button onClick={() => go('/meetings')}>Back</Button></Empty>
  const s = store()
  const set = (patch: Partial<Meeting>) => s.patch('meetings', m.id, patch)
  const setTopic = (tid: string, patch: Partial<MeetingTopic>) => set({ topics: m.topics.map((t) => (t.id === tid ? { ...t, ...patch } : t)) })
  const participants = data.people.filter((p) => m.participantIds.includes(p.id))
  const pullable = participants.flatMap((p) => p.agenda.filter((a) => !a.done && !m.agenda.some((x) => x.text === `${a.text} (${p.name})`)).map((a) => ({ p, a })))
  const pending = m.topics.flatMap((t) => t.actions.filter((a) => !a.exported && a.what.trim()))

  const sendToInbox = () => {
    const lines = pending.map((a) => `${a.what}${a.who ? ` — ${a.who}` : ''}${a.due ? ` (due ${a.due})` : ''}`)
    s.capture(lines.join('\n'), 'meeting')
    set({ topics: m.topics.map((t) => ({ ...t, actions: t.actions.map((a) => (a.what.trim() ? { ...a, exported: true } : a)) })) })
    s.toast(`${lines.length} item${lines.length > 1 ? 's' : ''} sent to In-basket`)
  }

  return (
    <>
      <button onClick={() => go('/meetings')} className="mb-3 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-fg no-print"><ArrowLeft size={15} />Meetings</button>
      <div className="mb-5 anim-rise">
        <Segmented size="sm" className="mb-3 no-print" value={m.status} onChange={(status) => set({ status })} options={[{ value: 'upcoming', label: '☐ Upcoming' }, { value: 'occurred', label: '☐ Occurred' }]} />
        <InlineEdit value={m.title} onSave={(title) => set({ title })} className="text-[26px] sm:text-[30px] font-semibold tracking-tight" />
        <div className="mt-3 grid gap-2 sm:grid-cols-4 no-print">
          <Select value={m.type} onChange={(e) => set({ type: e.target.value as MeetingType })}>{TYPES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}</Select>
          <Input type="date" value={m.date ?? ''} onChange={(e) => set({ date: e.target.value || undefined })} aria-label="Date" />
          <Input type="time" value={m.time ?? ''} onChange={(e) => set({ time: e.target.value || undefined })} aria-label="Time" />
          <ProjectSelect value={m.projectId} onChange={(projectId) => set({ projectId })} />
        </div>
        <div className="mt-2 flex gap-1 no-print">
          <IconButton label="Print to fill in notes" onClick={() => window.print()}><Printer size={17} /></IconButton>
          <IconButton label="Delete meeting" onClick={() => { s.remove('meetings', m.id, m.title); go('/meetings') }}><Trash2 size={17} /></IconButton>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <Card className="p-4">
            <Hand className="text-xl">Possible / proposed agenda</Hand>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              {AGENDA.map((g) => (
                <div key={g.kind}>
                  <div className={cx('text-[11px] font-semibold uppercase tracking-wider', g.tone)}>{g.label}</div>
                  <ul className="mt-1 space-y-0.5">
                    {m.agenda.filter((a) => a.kind === g.kind).map((a) => (
                      <li key={a.id} className="group flex items-center gap-2 text-sm"><span className="text-muted">•</span><span className="flex-1">{a.text}</span>
                        <button className="opacity-0 group-hover:opacity-100 text-muted hover:text-red" aria-label="Remove" onClick={() => set({ agenda: m.agenda.filter((x) => x.id !== a.id) })}><X size={13} /></button></li>
                    ))}
                  </ul>
                  <input value={drafts[g.kind]} onChange={(e) => setDrafts((d) => ({ ...d, [g.kind]: e.target.value }))} onKeyDown={(e) => { if (e.key === 'Enter' && drafts[g.kind].trim()) { set({ agenda: [...m.agenda, { id: uid(), kind: g.kind, text: drafts[g.kind].trim() }] }); setDrafts((d) => ({ ...d, [g.kind]: '' })) } }} placeholder="+ add" className="h-8 w-full bg-transparent text-sm outline-none placeholder:text-muted/60 no-print" />
                </div>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!m.setNext} onChange={(e) => set({ setNext: e.target.checked })} className="size-4 accent-[var(--ink)]" />Set next meeting?</label>
          </Card>

          {m.status === 'occurred' && (
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <Hand tone="green" className="text-xl">Each topic → decisions → next actions</Hand>
                <Button size="sm" variant="soft" onClick={() => set({ topics: [...m.topics, { id: uid(), topic: '', actions: [{ id: uid(), what: '' }] }] })}><Plus size={14} />Topic</Button>
              </div>
              {m.topics.length === 0 && <p className="mt-2 text-sm text-muted">Add a topic for each thing discussed.</p>}
              <div className="mt-3 space-y-4">
                {m.topics.map((t) => (
                  <div key={t.id} className="rounded-xl border border-line p-3">
                    <div className="flex gap-2">
                      <Input value={t.topic} onChange={(e) => setTopic(t.id, { topic: e.target.value })} placeholder="Topic" className="font-medium" />
                      <IconButton label="Remove topic" onClick={() => set({ topics: m.topics.filter((x) => x.id !== t.id) })}><X size={15} /></IconButton>
                    </div>
                    <Textarea value={t.decisions ?? ''} onChange={(e) => setTopic(t.id, { decisions: e.target.value })} placeholder="Decisions…" className="mt-2 min-h-16" />
                    <div className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Next actions — who? what? due?</div>
                    {t.actions.map((a) => (
                      <div key={a.id} className={cx('mt-1.5 grid grid-cols-[1fr_7rem] gap-1.5 sm:grid-cols-[1fr_8rem_9rem_auto]', a.exported && 'opacity-50')}>
                        <Input value={a.what} onChange={(e) => setTopic(t.id, { actions: t.actions.map((x) => (x.id === a.id ? { ...x, what: e.target.value } : x)) })} placeholder="What?" className="h-9" />
                        <Input value={a.who ?? ''} onChange={(e) => setTopic(t.id, { actions: t.actions.map((x) => (x.id === a.id ? { ...x, who: e.target.value } : x)) })} placeholder="Who?" className="h-9" list="people-names" />
                        <Input type="date" value={a.due ?? ''} onChange={(e) => setTopic(t.id, { actions: t.actions.map((x) => (x.id === a.id ? { ...x, due: e.target.value } : x)) })} className="h-9" aria-label="Due" />
                        <IconButton label="Remove" onClick={() => setTopic(t.id, { actions: t.actions.filter((x) => x.id !== a.id) })}><X size={14} /></IconButton>
                      </div>
                    ))}
                    <button className="mt-1.5 text-[13px] font-medium text-ink" onClick={() => setTopic(t.id, { actions: [...t.actions, { id: uid(), what: '' }] })}>+ action</button>
                  </div>
                ))}
              </div>
              <datalist id="people-names">{data.people.map((p) => <option key={p.id} value={p.name} />)}<option value="Me" /></datalist>
              {pending.length > 0 && <Button variant="green" className="mt-4 w-full" onClick={sendToInbox}><Inbox size={16} />Send {pending.length} to In-basket</Button>}
            </Card>
          )}

          <Card className="p-4">
            <Hand className="text-xl">Notes</Hand>
            <Textarea key={m.notes} defaultValue={m.notes ?? ''} onBlur={(e) => e.target.value !== (m.notes ?? '') && set({ notes: e.target.value })} className="mt-2 min-h-32 border-dashed bg-transparent" />
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-4">
            <Hand className="text-xl">Expected participants</Hand>
            <div className="mt-2"><PeoplePicker value={m.participantIds} onChange={(participantIds) => set({ participantIds })} /></div>
          </Card>
          {pullable.length > 0 && (
            <Card className="p-4">
              <Hand tone="green" className="text-xl">From their running agendas</Hand>
              <ul className="mt-2 space-y-1.5">
                {pullable.map(({ p, a }) => (
                  <li key={a.id} className="flex items-center gap-2 text-sm">
                    <span className="flex-1">{a.text} <span className="text-muted">· {p.name}</span></span>
                    <IconButton label="Add to agenda" onClick={() => set({ agenda: [...m.agenda, { id: uid(), kind: 'give', text: `${a.text} (${p.name})` }] })}><Download size={15} /></IconButton>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
