import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, Hourglass, Inbox, Mail, MessageSquare, Phone, StickyNote, Trash2, Undo2, Users } from 'lucide-react'
import { store, uid, useStore } from '../lib/store'
import { useUI, ui } from '../lib/ui'
import type { CommMethod, ID } from '../lib/types'
import { ActionForm, blankDraft, ProjectSelect, type ActionDraft } from './ActionForm'
import { Button, Field, Hand, Input, Segmented, Select, Sheet, Textarea, cx } from './ui'
import { QUICK_TRIGGERS } from '../lib/triggers'

export function ActionEditorSheet() {
  const id = useUI((s) => s.editActionId)
  const action = useStore((s) => s.actions.find((a) => a.id === id))
  const [draft, setDraft] = useState<ActionDraft>(blankDraft())
  useEffect(() => { if (action) setDraft({ ...action }) }, [action?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => ui().set({ editActionId: null })
  if (!action) return null
  const save = () => { store().patch('actions', action.id, draft); close() }
  return (
    <Sheet
      open
      onClose={close}
      title="Next action"
      wide
      footer={
        <>
          <Button variant="ghost" className="mr-auto text-red" onClick={() => { store().remove('actions', action.id, action.title); close() }}><Trash2 size={16} />Delete</Button>
          <Button variant="secondary" onClick={() => { ui().set({ editActionId: null, compose: { subject: action.title, personId: action.personIds[0], projectId: action.projectId, fromActionId: action.id } }) }}><Users size={16} />Delegate</Button>
          <Button variant="primary" onClick={save} disabled={!draft.title.trim()}>Save</Button>
        </>
      }
    >
      <ActionForm draft={draft} set={(p) => setDraft((d) => ({ ...d, ...p }))} />
    </Sheet>
  )
}

/** Sketch: Done → "Project complete ☐ — or what's the next action? ____" */
export function FollowUpSheet() {
  const id = useUI((s) => s.followUpProjectId)
  const project = useStore((s) => s.projects.find((p) => p.id === id))
  const [title, setTitle] = useState('')
  useEffect(() => setTitle(''), [id])
  if (!project) return null
  const close = () => ui().set({ followUpProjectId: null })
  const addNext = () => {
    store().newAction({ title: title.trim(), projectId: project.id, areaId: project.areaId })
    store().toast('Next action added')
    close()
  }
  return (
    <Sheet open onClose={close} title={<span className="flex items-center gap-2"><CheckCircle2 className="text-green" size={20} />Nice — that was the last action</span>}>
      <p className="text-sm text-muted mb-4">Project <b className="text-fg">{project.title}</b> has no next action now.</p>
      <div className="space-y-3">
        <Field label="What’s the next action?">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && title.trim() && addNext()} placeholder="Next physical, visible step…" />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={!title.trim()} onClick={addNext}><ArrowRight size={16} />Add next action</Button>
          <Button variant="green" onClick={() => { store().patch('projects', project.id, { status: 'done', completedAt: new Date().toISOString() }); store().toast(`Project complete: ${project.title}`); close() }}><CheckCircle2 size={16} />Project complete</Button>
          <Button variant="ghost" onClick={close}>Decide later</Button>
        </div>
      </div>
    </Sheet>
  )
}

export function CaptureSheet() {
  const open = useUI((s) => s.captureOpen)
  const [text, setText] = useState('')
  const count = useStore((s) => s.inbox.length)
  const close = () => ui().set({ captureOpen: false })
  const save = () => {
    if (!text.trim()) return
    const n = text.split('\n').filter((l) => l.trim()).length
    store().capture(text)
    store().toast(`${n} item${n > 1 ? 's' : ''} into In`)
    setText('')
  }
  return (
    <Sheet
      open={open}
      onClose={close}
      title={<span className="flex items-center gap-2"><Inbox size={20} className="text-ink" />What’s on your mind?</span>}
      footer={
        <>
          <span className="mr-auto self-center text-xs text-muted">{count} in the basket · one item per line</span>
          <Button variant="ghost" onClick={close}>Close</Button>
          <Button variant="primary" onClick={() => { save(); close() }} disabled={!text.trim()}>Add to In</Button>
        </>
      }
    >
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save(); close() } }}
        placeholder={'Anything with your attention…\nOne thought per line.'}
        className="min-h-36 text-base"
      />
      <div className="mt-3 flex flex-wrap gap-1.5">
        {QUICK_TRIGGERS.map((t) => (
          <span key={t.label} title={t.hint} className="rounded-full border border-dashed border-line px-2.5 py-0.5 font-display text-[13px] font-semibold uppercase tracking-[.06em] text-green">{t.label}</span>
        ))}
      </div>
    </Sheet>
  )
}

const METHODS: { value: CommMethod; label: string; icon: typeof Mail }[] = [
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'phone', label: 'Call', icon: Phone },
  { value: 'text', label: 'Text', icon: MessageSquare },
  { value: 'note', label: 'Note / memo', icon: StickyNote },
  { value: 'agenda', label: 'Their agenda', icon: Users },
]

export function openComm(method: CommMethod, to: string | undefined, subject: string, body?: string) {
  const enc = encodeURIComponent
  if (method === 'email') window.location.href = `mailto:${to ?? ''}?subject=${enc(subject)}${body ? `&body=${enc(body)}` : ''}`
  else if (method === 'phone' && to) window.location.href = `tel:${to}`
  else if (method === 'text' && to) window.location.href = `sms:${to}${body ? `?&body=${enc(body)}` : ''}`
  else if (method === 'note') window.print()
}

/** Communication view sketch: To / method / notes / project tie / waiting for? / complete? */
export function ComposeSheet() {
  const preset = useUI((s) => s.compose)
  const people = useStore((s) => s.people)
  const [personId, setPersonId] = useState<ID | undefined>()
  const [to, setTo] = useState('')
  const [method, setMethod] = useState<CommMethod>('email')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [projectId, setProjectId] = useState<ID | undefined>()
  const [expectReply, setExpectReply] = useState(true)
  const [expectedBy, setExpectedBy] = useState('')

  useEffect(() => {
    if (!preset) return
    setPersonId(preset.personId); setSubject(preset.subject ?? ''); setProjectId(preset.projectId)
    setBody(''); setExpectReply(true); setExpectedBy(''); setMethod('email')
    const p = store().people.find((x) => x.id === preset.personId)
    setTo(p?.email ?? '')
  }, [preset])

  if (!preset) return null
  const person = people.find((p) => p.id === personId)
  const close = () => ui().set({ compose: null })
  const recipient = method === 'email' ? to || person?.email : person?.phone || to

  const finish = (sent: boolean) => {
    const s = store()
    const comm = s.newComm({ personId, to: recipient, method, subject: subject.trim(), body, projectId, expectReply })
    if (sent) {
      s.patch('comms', comm.id, { sentAt: new Date().toISOString() })
      if (method === 'agenda' && person) {
        s.patch('people', person.id, { agenda: [...person.agenda, { id: uid(), text: subject.trim() }] })
      }
      if (expectReply) {
        s.newWaiting({ title: subject.trim(), personId, projectId, method, expectedBy: expectedBy || undefined, areaId: s.projects.find((p) => p.id === projectId)?.areaId })
      }
      if (preset.fromActionId) s.patch('actions', preset.fromActionId, { doneAt: new Date().toISOString() })
      s.toast(expectReply ? 'Sent — tracking on Waiting For' : 'Sent')
      if (method !== 'agenda') openComm(method, recipient, subject.trim(), body)
    } else {
      s.toast('Saved to Communicate outbox')
    }
    close()
  }

  const finishLater = () => {
    const s = store()
    const verb = method === 'phone' ? 'Call' : method === 'text' ? 'Text' : method === 'note' ? 'Write note to' : method === 'agenda' ? 'Discuss with' : 'Finish email to'
    s.newAction({ title: `${verb} ${person?.name ?? to ?? ''}: ${subject.trim()}`.replace(/\s+:/, ':'), contextId: method === 'phone' ? 'ctx-calls' : method === 'agenda' ? 'ctx-agendas' : 'ctx-computer', projectId, personIds: personId ? [personId] : [] })
    if (preset.fromActionId) s.patch('actions', preset.fromActionId, { doneAt: new Date().toISOString() })
    s.toast('Not finished — added to Next Actions')
    close()
  }

  return (
    <Sheet
      open
      onClose={close}
      wide
      title={<span className="flex items-center gap-2"><MessageSquare size={20} className="text-ink" />Communicate / delegate</span>}
      footer={
        <>
          <Button variant="ghost" className="mr-auto" onClick={finishLater} disabled={!subject.trim()}>Not finished → next action</Button>
          <Button variant="secondary" onClick={() => finish(false)} disabled={!subject.trim()}>Save draft</Button>
          <Button variant="primary" onClick={() => finish(true)} disabled={!subject.trim()}>{method === 'agenda' ? 'Add to agenda' : method === 'phone' ? 'Call now' : 'Send'}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="To">
            <Select value={personId ?? ''} onChange={(e) => { const id = e.target.value || undefined; setPersonId(id); setTo(people.find((p) => p.id === id)?.email ?? '') }}>
              <option value="">— someone else —</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </Field>
          <Field label={method === 'email' ? 'Email address' : 'Phone'}>
            <Input value={method === 'email' ? to : person?.phone ?? to} onChange={(e) => setTo(e.target.value)} placeholder={method === 'email' ? 'name@example.com' : '+1 555…'} />
          </Field>
        </div>
        <Field label="How">
          <div className="flex flex-wrap gap-1.5">
            {METHODS.map((m) => (
              <button key={m.value} type="button" onClick={() => setMethod(m.value)} className={cx('inline-flex items-center gap-1.5 rounded-xl border px-3 h-9 text-[13px] font-medium transition', method === m.value ? 'border-ink bg-ink-soft text-ink' : 'border-line hover:border-muted')}>
                <m.icon size={15} />{m.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Subject / request"><Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What are you asking for?" /></Field>
        <Field label="Notes / message"><Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="• Key points…" /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Project tie"><ProjectSelect value={projectId} onChange={setProjectId} /></Field>
          <Field label="Expect a response?">
            <div className="flex items-center gap-2">
              <Segmented value={expectReply ? 'yes' : 'no'} onChange={(v) => setExpectReply(v === 'yes')} options={[{ value: 'yes', label: <span className="inline-flex items-center gap-1"><Hourglass size={13} />Waiting for</span> }, { value: 'no', label: 'No' }]} />
              {expectReply && <Input type="date" value={expectedBy} onChange={(e) => setExpectedBy(e.target.value)} className="h-9" aria-label="Expected by" />}
            </div>
          </Field>
        </div>
        <p className="text-xs text-muted"><Hand tone="green" className="text-base mr-1">tip</Hand>“Send” opens your mail / phone app. If you’re interrupted before it’s done, choose “Not finished” so it doesn’t fall through the cracks.</p>
      </div>
    </Sheet>
  )
}

export function Toasts() {
  const toasts = useStore((s) => s.toasts)
  return (
    <div className="fixed inset-x-0 bottom-[84px] lg:bottom-6 z-[60] flex flex-col items-center gap-2 px-4 pointer-events-none no-print">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-fg text-bg pl-4 pr-2 py-2 text-sm shadow-xl anim-rise max-w-md">
          <span className="truncate">{t.message}</span>
          {t.undo && (
            <button className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium text-ink-soft hover:bg-white/10" onClick={() => store().undo()}>
              <Undo2 size={14} />Undo
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
