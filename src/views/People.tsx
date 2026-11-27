import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Cake, FolderKanban, Inbox, Mail, MessageSquare, Phone, Plus, Printer, Trash2, Users, X } from 'lucide-react'
import { store, uid, useStore } from '../lib/store'
import { go, useRoute } from '../lib/router'
import { fmtDate, relDate, today } from '../lib/dates'
import { ui } from '../lib/ui'
import type { Person } from '../lib/types'
import { ActionList } from '../components/ActionRow'
import { Button, Card, CheckCircle, Chip, Empty, Hand, IconButton, InlineEdit, Input, PageHeader, Textarea, cx } from '../components/ui'

export function People() {
  const [, id] = useRoute()
  return id ? <PersonDetail id={id} /> : <PeopleList />
}

const initials = (n: string) => n.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase()
const hue = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span className="grid place-items-center shrink-0 rounded-2xl font-semibold text-white" style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, hsl(${hue(name)} 65% 55%), hsl(${(hue(name) + 40) % 360} 65% 45%))` }}>
      {initials(name)}
    </span>
  )
}

function PeopleList() {
  const data = useStore()
  const [name, setName] = useState('')
  const add = () => { if (!name.trim()) return; const p = store().newPerson(name.trim()); setName(''); go(`/people/${p.id}`) }
  const people = [...data.people].sort((a, b) => a.name.localeCompare(b.name))
  return (
    <>
      <PageHeader kicker="connect" title="People" icon={<Users size={26} />} subtitle="Running agendas, what you’re waiting on, what you owe — ready before you talk." />
      <Card className="mb-5 flex items-center gap-2 px-3 no-print">
        <Plus size={18} className="text-ink" />
        <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Add a person…" className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted/70" />
        {name && <Button size="sm" variant="primary" onClick={add}>Add</Button>}
      </Card>
      {people.length === 0 ? <Empty note="no one yet" title="Add the people you work and live with." /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p) => {
            const agenda = p.agenda.filter((a) => !a.done).length
            const them = data.waiting.filter((w) => w.personId === p.id && !w.receivedAt).length
            const me = data.actions.filter((a) => !a.doneAt && a.personIds.includes(p.id)).length
            const special = p.specialDates.find((s) => s.date === today().slice(5))
            return (
              <a key={p.id} href={`#/people/${p.id}`} className="card flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg">
                <Avatar name={p.name} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{p.name}{special && <Cake size={14} className="ml-1.5 inline text-red" />}</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {agenda > 0 && <Chip tone="ink">{agenda} agenda</Chip>}
                    {them > 0 && <Chip tone="amber">→ them {them}</Chip>}
                    {me > 0 && <Chip tone="green">→ me {me}</Chip>}
                    {!agenda && !them && !me && <span className="text-xs text-muted">Nothing open</span>}
                  </div>
                </div>
                <ArrowRight size={16} className="text-muted" />
              </a>
            )
          })}
        </div>
      )}
    </>
  )
}

function PersonDetail({ id }: { id: string }) {
  const data = useStore()
  const p = data.people.find((x) => x.id === id)
  const [item, setItem] = useState('')
  const [sd, setSd] = useState({ label: '', date: '' })
  const notesRef = useRef<HTMLTextAreaElement>(null)
  if (!p) return <Empty title="Person not found."><Button onClick={() => go('/people')}>Back</Button></Empty>
  const s = store()
  const set = (patch: Partial<Person>) => s.patch('people', p.id, patch)
  const them = data.waiting.filter((w) => w.personId === p.id && !w.receivedAt)
  const me = data.actions.filter((a) => !a.doneAt && a.personIds.includes(p.id))
  const projects = data.projects.filter((x) => x.resourcePersonIds.includes(p.id) && x.status === 'active')
  const ticklers = data.ticklers.filter((t) => t.personIds.includes(p.id))
  const lastMeeting = data.meetings.filter((m) => m.participantIds.includes(p.id) && m.status === 'occurred').sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))[0]
  const doneAgenda = p.agenda.filter((a) => a.done)

  const dropToNotes = () => {
    const stamp = `— ${fmtDate(today())} —\n` + doneAgenda.map((a) => `• ${a.text}`).join('\n')
    set({ notes: [stamp, p.notes].filter(Boolean).join('\n\n'), agenda: p.agenda.filter((a) => !a.done) })
    s.toast('Discussed items dropped to notes')
  }

  return (
    <>
      <button onClick={() => go('/people')} className="mb-3 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-fg no-print"><ArrowLeft size={15} />People</button>
      <div className="mb-6 flex flex-wrap items-center gap-4 anim-rise">
        <Avatar name={p.name} size={60} />
        <div className="min-w-0 flex-1">
          <InlineEdit value={p.name} onSave={(name) => set({ name })} className="text-[26px] font-semibold tracking-tight" />
          <div className="mt-1 flex flex-wrap gap-2 text-sm">
            <InlineEdit value={p.email ?? ''} placeholder="email" onSave={(email) => set({ email })} className="max-w-56 text-muted" />
            <InlineEdit value={p.phone ?? ''} placeholder="phone" onSave={(phone) => set({ phone })} className="max-w-40 text-muted" />
          </div>
        </div>
        <div className="flex gap-1.5 no-print">
          {p.phone && <a href={`tel:${p.phone}`}><Button variant="secondary" size="sm"><Phone size={15} />Call</Button></a>}
          {p.email && <a href={`mailto:${p.email}`}><Button variant="secondary" size="sm"><Mail size={15} />Email</Button></a>}
          <Button variant="secondary" size="sm" onClick={() => ui().set({ compose: { personId: p.id } })}><MessageSquare size={15} />Delegate</Button>
          <IconButton label="Print prior to meeting" onClick={() => window.print()}><Printer size={17} /></IconButton>
          <IconButton label="Delete person" onClick={() => { s.remove('people', p.id, p.name); go('/people') }}><Trash2 size={17} /></IconButton>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4 xl:col-span-1">
          <div className="flex items-center justify-between">
            <Hand className="text-xl">Discussion agenda</Hand>
            {doneAgenda.length > 0 && <Button size="sm" variant="soft" onClick={dropToNotes}>Drop to notes</Button>}
          </div>
          <ul className="mt-2 space-y-1">
            {p.agenda.map((a) => (
              <li key={a.id} className="group flex items-center gap-2.5 rounded-lg px-1 py-1">
                <CheckCircle checked={!!a.done} label={a.text} onChange={() => set({ agenda: p.agenda.map((x) => (x.id === a.id ? { ...x, done: !x.done } : x)) })} />
                <span className={cx('flex-1 text-sm', a.done && 'line-through text-muted')}>{a.text}</span>
                <button className="opacity-0 group-hover:opacity-100 text-muted hover:text-red" aria-label="Remove" onClick={() => set({ agenda: p.agenda.filter((x) => x.id !== a.id) })}><X size={14} /></button>
              </li>
            ))}
          </ul>
          <input value={item} onChange={(e) => setItem(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && item.trim()) { set({ agenda: [...p.agenda, { id: uid(), text: item.trim() }] }); setItem('') } }} placeholder="+ Next time we talk…" className="mt-1 h-9 w-full bg-transparent px-1 text-sm outline-none placeholder:text-muted/70 no-print" />
        </Card>

        <Card className="p-4">
          <Hand className="text-xl">Waiting for’s outstanding</Hand>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-green">→ me</div>
              <ul className="mt-1 space-y-1">{me.length ? me.map((a) => <li key={a.id}><button onClick={() => ui().set({ editActionId: a.id })} className="text-left text-[13px] hover:text-ink">{a.title}</button></li>) : <li className="text-xs text-muted">Nothing you owe</li>}</ul>
            </div>
            <div className="border-l border-line pl-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber">→ them</div>
              <ul className="mt-1 space-y-1">{them.length ? them.map((w) => <li key={w.id} className="text-[13px]">{w.title}{w.expectedBy && <span className="text-muted"> · {relDate(w.expectedBy)}</span>}</li>) : <li className="text-xs text-muted">Nothing pending</li>}</ul>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <Hand className="text-xl">Resource for…</Hand>
          <ul className="mt-2 space-y-1">
            {projects.length ? projects.map((x) => <li key={x.id}><a href={`#/projects/${x.id}`} className="flex items-center gap-2 text-[13px] hover:text-ink"><FolderKanban size={13} className="text-ink" />{x.title}</a></li>) : <li className="text-xs text-muted">Tie them to projects from a project page.</li>}
          </ul>
          <Hand tone="green" className="mt-4 block text-xl">Special dates</Hand>
          <ul className="mt-1 space-y-1">
            {p.specialDates.map((d) => (
              <li key={d.id} className="group flex items-center gap-2 text-[13px]"><Cake size={13} className="text-red" />{d.label} · {d.date}
                <button className="opacity-0 group-hover:opacity-100 text-muted hover:text-red" aria-label="Remove" onClick={() => set({ specialDates: p.specialDates.filter((x) => x.id !== d.id) })}><X size={12} /></button>
              </li>
            ))}
            {ticklers.map((t) => <li key={t.id} className="text-[13px] text-muted">⏰ {t.title} · {fmtDate(t.date)} <span className="text-[11px]">(tickler)</span></li>)}
          </ul>
          <div className="mt-2 flex gap-1.5 no-print">
            <Input value={sd.label} onChange={(e) => setSd((x) => ({ ...x, label: e.target.value }))} placeholder="Birthday" className="h-8 text-xs" />
            <Input type="date" value={sd.date} onChange={(e) => setSd((x) => ({ ...x, date: e.target.value }))} className="h-8 w-36 text-xs" aria-label="Date" />
            <IconButton label="Add date" onClick={() => { if (sd.label && sd.date) { set({ specialDates: [...p.specialDates, { id: uid(), label: sd.label, date: sd.date.slice(5) }] }); setSd({ label: '', date: '' }) } }}><Plus size={15} /></IconButton>
          </div>
        </Card>

        <Card className="p-4">
          <Hand className="text-xl">Ongoing interest points</Hand>
          <InlineEdit multiline value={p.interests ?? ''} placeholder="Kids’ names, hobbies, what they care about…" onSave={(interests) => set({ interests })} className="mt-1 text-sm" />
          {lastMeeting && <p className="mt-4 text-xs text-muted">Last meeting: <a className="text-ink" href={`#/meetings/${lastMeeting.id}`}>{lastMeeting.title}</a>{lastMeeting.date && ` · ${fmtDate(lastMeeting.date)}`}</p>}
        </Card>
      </div>

      <Card className="mt-4 p-4">
        <div className="flex items-center justify-between">
          <Hand className="text-xl">Notes</Hand>
          <Button size="sm" variant="soft" className="no-print" onMouseDown={(e) => e.preventDefault()} onClick={() => { const ta = notesRef.current; const sel = ta ? ta.value.slice(ta.selectionStart, ta.selectionEnd).trim() : ''; s.capture(sel || `Follow up from notes on ${p.name}`, 'person'); s.toast('Sent to In-basket for processing') }}><Inbox size={14} />Send to In-basket</Button>
        </div>
        <Textarea ref={notesRef} key={p.notes} defaultValue={p.notes ?? ''} onBlur={(e) => e.target.value !== (p.notes ?? '') && set({ notes: e.target.value })} placeholder="Meeting notes, context, history…" className="mt-2 min-h-40 border-dashed bg-transparent" />
        <p className="mt-1 text-xs text-muted">Tip: select text in your notes, then “Send to In-basket” to process it.</p>
      </Card>

      {me.length > 0 && <div className="mt-6"><Hand className="text-xl">Actions involving {p.name.split(' ')[0]}</Hand><div className="mt-2"><ActionList items={me} /></div></div>}
    </>
  )
}
